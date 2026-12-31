import assert from "node:assert/strict";
import { Soundtrack, tracks, playlists, themeFor, branchThemes, sealLoop } from "./soundtrack.js";
import { wings } from "./levels.js";
assert.equal(Object.keys(tracks).length,7);
assert.equal(Object.keys(branchThemes).length,18);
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
for (const sampleRate of [32000,44100,48000]) {
  const clip = makeBuffer(2,sampleRate);
  const channel = clip.getChannelData(0);
  for (let i=0;i<channel.length;i++) channel[i]=Math.sin(i*.031);
  const loop = sealLoop(clip,{start:.5,length:1,gain:1});
  assert.equal(loop.start,.5);
  assert.equal(loop.length,1);
  assert.equal(channel[Math.round(1.5*sampleRate)-1],channel[Math.round(.5*sampleRate)-1]);
}

let inflight = 0, peak = 0;
const soundtrack = new Soundtrack(context, (file,signal) => {
  requests.push(file);
  peak = Math.max(peak,++inflight);
  return new Promise(resolve => pending.set(file,{resolve,signal})).finally(()=>inflight--);
});
const flush = async () => {for(let i=0;i<16;i++) await Promise.resolve();};
const buffer = scene => makeBuffer(tracks[scene].length+1);
const release = scene => {
  const request = pending.get(tracks[scene].file);
  assert(request,"Missing decode "+scene);
  pending.delete(tracks[scene].file);
  request.resolve(buffer(scene));
};
const end = source => {assert(source.onended);source.onended();};
const title = soundtrack.select("title");
await flush();
assert.deepEqual(requests,["title.mp3"],"no unnecessary startup preload");
const wantedLab = soundtrack.select("lab");
assert(pending.get("title.mp3").signal.aborted);
await flush();
assert.deepEqual(requests,["title.mp3"],"do not overlap native decodes");
release("title");
await title;
await flush();
release("lab");
await wantedLab;
assert.equal(sources.length,1,"obsolete title request should not play");
assert.equal(sources[0].loop,true);
assert.equal(sources[0].loopStart,.5);
assert.ok(Math.abs((sources[0].loopEnd-sources[0].loopStart)-tracks.lab.length)<.001);
assert.ok(sources[0].loopEnd<buffer("lab").duration);
assert.deepEqual(sources[0].started,[0,.5]);
await soundtrack.select(themeFor("Data handling"));
assert.equal(sources.length,1);
context.currentTime = 3;
const wantedTitle = soundtrack.select("title");
await flush();
release("title");
await wantedTitle;
assert.equal(sources.length,2);
assert.equal(sources[0].gain.gain.target,0);
assert.ok(sources[0].stopped>3);
assert.equal(sources[1].gain.gain.target,tracks.title.gain);
assert.equal(soundtrack.candidate,null,"no retained stale decoded cache");
context.currentTime = 3.2;
const unwantedMemory = soundtrack.select("memory");
const latestLab = soundtrack.select("lab");
await flush();
assert(!pending.has("memory.mp3") && !pending.has("lab.mp3"),"retiring buffer blocks new decodes");
end(sources[0]);
await flush();
assert(!pending.has("memory.mp3"),"superseded request skipped before decode");
release("lab");
await unwantedMemory;
await latestLab;
assert.equal(sources.length,3);
assert.ok(sources[1].gain.gain.value<tracks.title.gain,"rapid switch should fade from current level");
end(sources[1]);

context.currentTime = soundtrack.active.rotationAt - 14;
soundtrack.tick();
await flush();
assert(pending.has("arithmetic.mp3"),"prepare the next rotation only near its boundary");
release("arithmetic");
await flush();
assert.equal(soundtrack.candidate.scene,"arithmetic");
context.currentTime = soundtrack.active.rotationAt - .5;
await soundtrack.tick();
assert.equal(soundtrack.active.scene,"arithmetic");
assert.equal(soundtrack.active.group,"lab");
await soundtrack.select("lab");
assert.equal(sources.length,4,"a pointer gesture must not interrupt rotation");
end(sources[2]);
const old = soundtrack.select("memory");
await flush();
const latest = soundtrack.select("logic");
assert(pending.get("memory.mp3").signal.aborted);
release("memory");
await old;
await flush();
release("logic");
await latest;
assert.equal(soundtrack.active.scene,"logic");
assert.equal(soundtrack.candidate,null);
assert.equal(peak,1,"one native decode at a time even with rapid navigation");
assert.equal(soundtrack.active.group,"logic");
await soundtrack.select("logic");
assert.equal(sources.length,5,"same group preserves playback");
end(sources[3]);

context.currentTime = soundtrack.active.rotationAt - 14;
soundtrack.tick(); await flush();
assert(pending.has("sorting.mp3"));
soundtrack.discardPreparation();
assert(pending.get("sorting.mp3").signal.aborted);
release("sorting"); await flush();
assert.equal(soundtrack.candidate,null,"hidden/muted page releases preparation");
assert.equal(soundtrack.active.scene,"logic","keep playing phrase for resume");
console.log("18 branch themes, 7 tracks, decoded seam repair, single-flight decodes, two-buffer crossfades, cancellation and rotation passed.");
