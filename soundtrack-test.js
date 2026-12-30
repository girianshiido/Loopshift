import assert from "node:assert/strict";
import { Soundtrack, tracks } from "./soundtrack.js";

const sources = [], requests = [], pending = new Map();
const param = () => ({
  setValueAtTime(value, time) { this.value = value; this.set = time; },
  linearRampToValueAtTime(value, time) { this.target = value; this.end = time; },
  cancelScheduledValues(time) { this.cancel = time; },
});
const context = {
  currentTime: 0, destination: {},
  createGain: () => ({gain:param(), connect(){return this;}, disconnect(){}}),
  createBufferSource() {
    const source = {
      connect(gain) { this.gain = gain; return gain; },
      start(time, offset) { this.started = [time,offset]; },
      stop(time) { this.stopped = time; },
      disconnect() {},
    };
    sources.push(source);
    return source;
  },
};
const soundtrack = new Soundtrack(context, file => {
  requests.push(file);
  return new Promise(resolve => pending.set(file,resolve));
});
const tick = () => Promise.resolve();
soundtrack.preload();
const wantedTitle = soundtrack.select("title");
const wantedLab = soundtrack.select("lab");
await tick();
const buffer = scene => ({duration:tracks[scene].length+1, sampleRate:44100});
pending.get("title.mp3")(buffer("title"));
await wantedTitle;
assert.equal(sources.length,0,"obsolete title request should not play");
pending.get("lab.mp3")(buffer("lab"));
await wantedLab;
assert.equal(sources.length,1);
assert.equal(sources[0].loop,true);
assert.equal(sources[0].loopStart,.5);
assert.ok(Math.abs((sources[0].loopEnd-sources[0].loopStart)-tracks.lab.length)<1/44100);
assert.ok(sources[0].loopEnd<buffer("lab").duration);
assert.deepEqual(sources[0].started,[0,.5]);
await soundtrack.select("lab");
assert.equal(sources.length,1);
context.currentTime = 3;
await soundtrack.select("title");
assert.equal(sources.length,2);
assert.equal(sources[0].gain.gain.target,0);
assert.ok(sources[0].stopped>3);
assert.equal(sources[1].gain.gain.target,tracks.title.gain);
context.currentTime = 3.2;
await soundtrack.select("lab");
assert.equal(sources.length,3);
assert.ok(sources[1].gain.gain.value<tracks.title.gain,"rapid switch should fade from current level");
assert.deepEqual(requests.sort(),["lab.mp3","title.mp3"]);
console.log("Scene music, async race, guard-region loops, crossfades and reuse passed.");
