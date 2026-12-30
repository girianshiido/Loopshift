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
  "Permutations": "advanced",
  "Dynamic programming": "advanced",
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
const maxDecoded = 3;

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

export class Soundtrack {
  constructor(context, decode) {
    this.context = context;
    this.decode = decode;
    this.buffers = new Map();
    this.group = null;
    this.active = null;
    this.pending = null;
    this.token = 0;
  }

  load(scene) {
    let promise = this.buffers.get(scene);
    if (promise) {
      this.buffers.delete(scene);
      this.buffers.set(scene, promise);
      return promise;
    }
    promise = Promise.resolve().then(() => this.decode(tracks[scene].file))
      .then(buffer => { sealLoop(buffer, tracks[scene]); return buffer; })
      .catch(error => {
        if (this.buffers.get(scene) === promise) this.buffers.delete(scene);
        throw error;
      });
    this.buffers.set(scene, promise);
    this.trim(scene);
    return promise;
  }

  trim(keep) {
    // Compressed assets are in the PWA cache; avoid holding seven
    // uncompressed stereo tracks in memory on a phone.
    for (const scene of this.buffers.keys()) {
      if (this.buffers.size <= maxDecoded) break;
      if (scene !== keep && scene !== this.active?.scene &&
          scene !== this.pending?.scene) this.buffers.delete(scene);
    }
  }

  preload() {
    this.load("title").catch(() => {});
    this.load("lab").catch(() => {});
  }

  select(group) {
    if (!Object.hasOwn(playlists, group)) group = "lab";
    if (this.group !== group) {
      this.token++;
      this.pending = null;
      this.group = group;
    }
    if (this.active?.group === group) return Promise.resolve();
    return this.switchTo(group, 0);
  }

  nextRotation(group, length, now) {
    return playlists[group].length === 1 ? Infinity
      : now + length * Math.max(2, Math.ceil(minimumSession / length));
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
      return this.switchTo(active.group, next).catch(error => {
        if (this.active === active) active.retryAt = this.context.currentTime + 20;
        throw error;
      });
    }
    if (remaining <= 15) this.load(playlists[active.group][next]).catch(() => {
      if (this.active === active) active.retryAt = this.context.currentTime + 20;
    });
  }

  switchTo(group, index) {
    if (this.pending?.group === group && this.pending.index === index)
      return this.pending.promise;
    const scene = playlists[group][index];
    const token = ++this.token;
    const promise = this.load(scene).then(buffer => {
      if (this.token !== token || this.group !== group) return;
      const track = tracks[scene];
      const sampleRate = buffer.sampleRate;
      const start = Math.round(track.start * sampleRate) / sampleRate;
      const length = Math.round(track.length * sampleRate) / sampleRate;
      if (start + length > buffer.duration) throw Error("Incomplete soundtrack");
      const context = this.context, now = context.currentTime;
      const rotationAt = this.nextRotation(group, length, now);
      if (this.active?.scene === scene) {
        Object.assign(this.active, {group,index,rotationAt});
        return;
      }
      const source = context.createBufferSource();
      source.buffer = buffer;
      source.loop = true;
      source.loopStart = start;
      source.loopEnd = start + length;
      const gain = context.createGain();
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(track.gain, now + fade);
      source.connect(gain).connect(context.destination);
      source.onended = () => { source.disconnect(); gain.disconnect(); };
      source.start(now, start);
      const previous = this.active;
      this.active = {group,index,scene,source,gain,since:now,rotationAt};
      if (previous) {
        const old = previous.gain.gain;
        const level = tracks[previous.scene].gain *
          Math.max(0, Math.min(1, (now - previous.since) / fade));
        old.cancelScheduledValues(now);
        old.setValueAtTime(level, now);
        old.linearRampToValueAtTime(0, now + fade);
        previous.source.stop(now + fade + .01);
      }
    }).finally(() => {
      if (this.token === token) this.pending = null;
      this.trim();
    });
    this.pending = {group,index,scene,promise};
    return promise;
  }
}
