// The MP3s contain a circular half-second guard at each end. Loop the
// interior musical phrase, independent of codec padding or decoder delay.
export const tracks = {
  title: { file: "title.mp3", start: .5, length: 1645122 / 48000, gain: .24 },
  lab: { file: "lab.mp3", start: .5, length: 2607886 / 48000, gain: .21 },
  arithmetic: { file: "arithmetic.mp3", start: .5, length: 5865008 / 48000, gain: 0.214 },
  logic: { file: "logic.mp3", start: .5, length: 6202272 / 48000, gain: 0.349 },
  sorting: { file: "sorting.mp3", start: .5, length: 6247728 / 48000, gain: 0.204 },
  memory: { file: "memory.mp3", start: .5, length: 6112288 / 48000, gain: 0.206 },
  advanced: { file: "advanced.mp3", start: .5, length: 6520992 / 48000, gain: 0.205 },
};

// Each branch has a signature theme; long sessions rotate compatible
// tracks. Keep the current music when moving between missions in a group.
export const branchThemes = {
  "Orientation": "lab",
  "Data handling": "lab",
  "Arithmetic": "arithmetic",
  "Sequences": "arithmetic",
  "Number theory": "arithmetic",
  "Logic": "logic",
  "Stacks": "logic",
  "Procedures": "logic",
  "Sorting": "sorting",
  "Array sorting": "sorting",
  "Indexed memory": "memory",
  "Search": "memory",
  "Linked structures": "memory",
  "Strings": "memory",
  "Finite automata": "logic",
  "Permutations": "advanced",
  "Dynamic programming": "advanced",
  "Master lab": "advanced",
};
export const playlists = {
  title: ["title"],
  lab: ["lab", "arithmetic", "logic"],
  arithmetic: ["arithmetic", "advanced", "lab"],
  logic: ["logic", "sorting", "lab"],
  sorting: ["sorting", "logic", "arithmetic"],
  memory: ["memory", "advanced", "logic"],
  advanced: ["advanced", "memory", "arithmetic"],
};
export const themeFor = wing => branchThemes[wing] || "lab";
const fade = 1.2;
const minimumSession = 210;


// MP3 decoders can differ slightly at the two copies of a guard region.
// Repair the very end with the actual decoded samples preceding loopStart.
// This preserves the phrase duration and makes the wrap a natural adjacent
// sample transition at every device's native AudioContext sample rate.
export function sealLoop(buffer, track) {
  const rate = buffer.sampleRate;
  const start = Math.round(track.start * rate);
  const length = Math.round(track.length * rate);
  const end = start + length;
  if (end > buffer.length) throw Error("Incomplete soundtrack");
  const width = Math.min(start, Math.round(.018 * rate), length);
  if (width > 1) {
    for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
      const samples = buffer.getChannelData(channel);
      for (let i = 0; i < width; i++) {
        const weight = .5 - .5 * Math.cos(Math.PI * i / (width - 1));
        samples[end-width+i] = (1-weight)*samples[end-width+i] +
          weight*samples[start-width+i];
      }
    }
  }
  return {start:start/rate,length:length/rate};
}

// Keep at most two decoded music buffers alive: current + next OR
// current + fading-out. Serializing decodes also prevents bursts of
// allocated PCM when the player quickly switches between branches.
export class Soundtrack {
  constructor(context, decode) {
    this.context = context;
    this.decode = decode;
    this.group = null;
    this.active = null;
    this.retiring = null;
    this.candidate = null;
    this.pending = null;
    this.token = 0;
    this.decodeTail = Promise.resolve();
  }

  discardPreparation() {
    this.token++;
    this.pending = null;
    this.cancelCandidate();
  }

  cancelCandidate() {
    this.candidate?.controller.abort();
    this.candidate = null;
  }

  load(scene) {
    if (this.active?.scene === scene) return Promise.resolve(this.active.source.buffer);
    if (this.candidate?.scene === scene) return this.candidate.promise;
    this.cancelCandidate();
    const controller = new AbortController();
    const record = {scene,controller,promise:null};
    const cancelled = () => controller.signal.aborted;
    record.promise = this.decodeTail.then(async () => {
      if (cancelled()) return null;
      // The old source still owns its buffer during the crossfade.
      if (this.retiring) await this.retiring.done;
      if (cancelled()) return null;
      const buffer = await this.decode(tracks[scene].file,controller.signal);
      if (cancelled()) return null;
      sealLoop(buffer,tracks[scene]);
      return buffer;
    }).catch(error => {
      if (cancelled()) return null;
      if (this.candidate === record) this.candidate = null;
      throw error;
    });
    this.decodeTail = record.promise.then(() => undefined, () => undefined);
    this.candidate = record;
    return record.promise;
  }

  select(group) {
    if (!Object.hasOwn(playlists, group)) group = "lab";
    if (this.group !== group) {
      this.discardPreparation();
      this.group = group;
    }
    if (this.active?.group === group) return Promise.resolve();
    return this.switchTo(group,0);
  }

  nextRotation(group,length,now) {
    return playlists[group].length === 1 ? Infinity
      : now + length * Math.max(2,Math.ceil(minimumSession/length));
  }

  tick() {
    const active = this.active;
    if (!active || active.group !== this.group || this.pending ||
        !Number.isFinite(active.rotationAt)) return;
    const now = this.context.currentTime;
    if (now < (active.retryAt ?? 0)) return;
    const remaining = active.rotationAt - now;
    const next = (active.index + 1) % playlists[active.group].length;
    if (remaining <= fade) {
      return this.switchTo(active.group,next).catch(error => {
        if (this.active === active) active.retryAt = this.context.currentTime + 20;
        throw error;
      });
    }
    if (remaining <= 15) this.load(playlists[active.group][next]).catch(() => {
      if (this.active === active) active.retryAt = this.context.currentTime + 20;
    });
  }

  retire(previous,now) {
    let finish;
    const record = {done:new Promise(resolve => {finish=resolve;})};
    this.retiring = record;
    const source = previous.source, gain = previous.gain;
    source.onended = () => {
      source.onended = null;
      source.disconnect();
      gain.disconnect();
      if (this.retiring === record) this.retiring = null;
      finish();
    };
    const level = tracks[previous.scene].gain *
      Math.max(0,Math.min(1,(now-previous.since)/fade));
    gain.gain.cancelScheduledValues(now);
    gain.gain.setValueAtTime(level,now);
    gain.gain.linearRampToValueAtTime(0,now+fade);
    source.stop(now+fade+.01);
  }

  switchTo(group,index) {
    if (this.pending?.group === group && this.pending.index === index)
      return this.pending.promise;
    const scene = playlists[group][index];
    const token = ++this.token;
    const promise = this.load(scene).then(buffer => {
      if (!buffer || this.token !== token || this.group !== group) return;
      const track = tracks[scene], sampleRate = buffer.sampleRate;
      const start = Math.round(track.start*sampleRate)/sampleRate;
      const length = Math.round(track.length*sampleRate)/sampleRate;
      if (start + length > buffer.duration) throw Error("Incomplete soundtrack");
      const context = this.context, now = context.currentTime;
      const rotationAt = this.nextRotation(group,length,now);
      if (this.active?.scene === scene) {
        Object.assign(this.active,{group,index,rotationAt});
        return;
      }
      const source = context.createBufferSource(), gain = context.createGain();
      source.buffer = buffer;
      source.loop = true;
      source.loopStart = start;
      source.loopEnd = start+length;
      gain.gain.setValueAtTime(0,now);
      gain.gain.linearRampToValueAtTime(track.gain,now+fade);
      source.connect(gain).connect(context.destination);
      source.onended = () => {source.onended=null;source.disconnect();gain.disconnect();};
      source.start(now,start);
      const previous = this.active;
      this.active = {group,index,scene,source,gain,since:now,rotationAt};
      // The candidate is now owned solely by the playing source.
      if (this.candidate?.scene === scene) this.candidate = null;
      if (previous) this.retire(previous,now);
    }).finally(() => {
      if (this.token === token) this.pending = null;
    });
    this.pending = {group,index,scene,promise};
    return promise;
  }
}
