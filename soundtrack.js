// The two MP3s contain a circular half-second guard at each end. Loop the
// interior musical phrase, independent of codec padding or decoder delay.
export const tracks = {
  title: { file: "title.mp3", start: .5, length: 1645122 / 48000, gain: .24 },
  lab: { file: "lab.mp3", start: .5, length: 2607886 / 48000, gain: .21 },
};
const fade = .85;

export class Soundtrack {
  constructor(context, decode) {
    this.context = context;
    this.decode = decode;
    this.buffers = new Map();
    this.scene = null;
    this.active = null;
  }

  load(scene) {
    if (!this.buffers.has(scene)) {
      const promise = Promise.resolve().then(() => this.decode(tracks[scene].file))
        .catch(error => {
          this.buffers.delete(scene);
          throw error;
        });
      this.buffers.set(scene, promise);
    }
    return this.buffers.get(scene);
  }

  preload() {
    for (const scene of Object.keys(tracks)) this.load(scene).catch(() => {});
  }

  async select(scene) {
    this.scene = scene;
    if (this.active?.scene === scene) return;
    const buffer = await this.load(scene);
    if (this.scene !== scene || this.active?.scene === scene) return;
    const track = tracks[scene];
    const sampleRate = buffer.sampleRate;
    const start = Math.round(track.start * sampleRate) / sampleRate;
    const length = Math.round(track.length * sampleRate) / sampleRate;
    if (start + length > buffer.duration) throw Error("Incomplete soundtrack");
    const context = this.context, now = context.currentTime;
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
    this.active = {scene, source, gain, since:now};
    if (previous) {
      const old = previous.gain.gain;
      const level = tracks[previous.scene].gain *
        Math.max(0, Math.min(1, (now - previous.since) / fade));
      old.cancelScheduledValues(now);
      old.setValueAtTime(level, now);
      old.linearRampToValueAtTime(0, now + fade);
      previous.source.stop(now + fade + .01);
    }
  }
}
