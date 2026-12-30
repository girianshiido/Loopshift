import assert from "node:assert/strict";
import { Soundtrack, tracks, playlists, themeFor, branchThemes, sealLoop } from "./soundtrack.js";
import { wings } from "./levels.js";
assert.equal(Object.keys(tracks).length,7);
assert.equal(Object.keys(branchThemes).length,15);
assert.deepEqual(new Set(wings.map(themeFor)), new Set(Object.keys(tracks).filter(k=>k!=="title")));
for (const name of wings) assert.ok(Object.hasOwn(branchThemes,name));
for (const [group, list] of Object.entries(playlists)) {
  assert.equal(list[0],group);
  assert.equal(new Set(list).size,list.length);
  for (const scene of list) assert.ok(Object.hasOwn(tracks,scene));
}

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
function makeBuffer(seconds, sampleRate=1000) {
  const samples = new Float32Array(Math.ceil(seconds*sampleRate));
  return {duration:samples.length/sampleRate,length:samples.length,sampleRate,
    numberOfChannels:1,getChannelData:()=>samples};
}
const example = makeBuffer(2,1000), samples = example.getChannelData(0);
for (let i=0;i<samples.length;i++) samples[i] = Math.sin(i*.07);
const before = samples.slice();
sealLoop(example,{start:.5,length:1,gain:1});
assert.equal(samples[1499],samples[499]);
assert.equal(samples[500],before[500]);
assert.equal(samples[1482],before[1482]);
assert.throws(()=>sealLoop(example,{start:.5,length:2,gain:1}));

const soundtrack = new Soundtrack(context, file => {
  requests.push(file);
  return new Promise(resolve => pending.set(file,resolve));
});
const tick = () => Promise.resolve();
const buffer = scene => makeBuffer(tracks[scene].length+1);
const release = scene => pending.get(tracks[scene].file)(buffer(scene));
soundtrack.preload();
const wantedTitle = soundtrack.select("title");
const wantedLab = soundtrack.select("lab");
await tick();
release("title");
await wantedTitle;
assert.equal(sources.length,0,"obsolete title request should not play");
release("lab");
await wantedLab;
assert.equal(sources.length,1);
assert.equal(sources[0].loop,true);
assert.equal(sources[0].loopStart,.5);
assert.ok(Math.abs((sources[0].loopEnd-sources[0].loopStart)-tracks.lab.length)<.001);
assert.ok(sources[0].loopEnd<buffer("lab").duration);
assert.deepEqual(sources[0].started,[0,.5]);
await soundtrack.select(themeFor("Data handling"));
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

context.currentTime = soundtrack.active.rotationAt - .5;
const rotating = soundtrack.tick();
await tick();
release("arithmetic");
await rotating;
assert.equal(soundtrack.active.scene,"arithmetic");
assert.equal(soundtrack.active.group,"lab");
await soundtrack.select("lab");
assert.equal(sources.length,4,"a pointer gesture must not interrupt rotation");
const old = soundtrack.select("memory");
const latest = soundtrack.select("logic");
await tick();
release("memory");
await old;
assert.equal(soundtrack.active.scene,"arithmetic","obsolete decode did not switch music");
release("logic");
await latest;
assert.equal(soundtrack.active.scene,"logic");
assert.ok(soundtrack.buffers.size<=3);
assert.equal(soundtrack.active.group,"logic");
await soundtrack.select("logic");
assert.equal(sources.length,5,"same group preserves playback");
console.log("15 branch themes, 7 tracks, decoded seam repair, race, rotation, crossfades and bounded audio cache passed.");
