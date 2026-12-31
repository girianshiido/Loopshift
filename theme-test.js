import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {wings} from "./levels.js";
import {branchStyles,neutralStyle,titleStyle,roomTheme,themeProperties,styleText,emblem,drawMonitor,applyRoomTheme} from "./themes.js";
const keys=Object.keys(branchStyles);
assert.deepEqual(keys,wings,"Every campaign wing has one theme in the same order.");
assert.equal(new Set(keys.map(k=>branchStyles[k].id)).size,18);
assert.equal(new Set(keys.map(k=>branchStyles[k].accent)).size,18);
assert.equal(new Set(keys.map(k=>branchStyles[k].monitor)).size,18);
assert.equal(new Set(keys.map(k=>branchStyles[k].path)).size,18);
assert.deepEqual(keys.slice(1,-1).map(k=>branchStyles[k].sprite),Array.from({length:16},(_,i)=>i));
assert.equal(roomTheme("title"),titleStyle);
assert.equal(roomTheme("free"),neutralStyle);
assert.equal(roomTheme("unknown"),neutralStyle);
const webp=readFileSync(new URL("wing-apparatus.webp",import.meta.url));
assert.equal(webp.subarray(0,4).toString(),"RIFF");
assert.equal(webp.subarray(8,12).toString(),"WEBP");
assert(webp.length<550000,"Sprite atlas is small enough to precache.");
assert.equal(webp.subarray(12,16).toString(),"VP8X");
assert(webp[20]&0x10,"Sprite atlas preserves transparency.");
assert.equal(1+webp.readUIntLE(24,3),1024);assert.equal(1+webp.readUIntLE(27,3),1024);
function mockCanvas(){
  const calls=[];
  const ctx=new Proxy({},{
    get(target,key){
      if(key==="createLinearGradient")return (...args)=>{calls.push([key,...args]);return {addColorStop:(...args)=>calls.push(["colorStop",...args])};};
      return (...args)=>{assert(args.every(v=>typeof v!=="number"||Number.isFinite(v)),String(key));calls.push([key,...args]);};
    },
    set(target,key,value){calls.push([key,value]);return true;}
  });
  return {ctx,calls};
}
for(const name of wings){
  const theme=roomTheme(name);
  for(const key of ["accent","metal","light"])assert.match(theme[key],/^#[0-9a-f]{6}$/i);
  const props=themeProperties(theme);
  assert.match(props["--wing-sprite-x"],/%$/);
  assert.match(props["--wing-sprite-y"],/%$/);
  assert(emblem(theme).includes('aria-hidden="true"'));
  assert(styleText(theme).includes(theme.accent));
  assert(["left","right"].includes(theme.side));
  const a=mockCanvas(),b=mockCanvas();
  drawMonitor(a.ctx,theme,0);drawMonitor(b.ctx,theme,1.1);
  assert(a.calls.length>20);
  assert.notDeepEqual(a.calls,b.calls,name+" animation varies.");
}
// Simulate switching all rooms, returning to title, and going to the free lab.
// Reduced motion draws once. No DOM state, game rules or scores are changed.
const elements=new Map(), rendered=mockCanvas();
for(const id of ["stage","game","wingInstrument","wingPlaque","wingMonitor","wingMark"]){
  const props=new Map();
  elements.set(id,{dataset:{},hidden:true,style:{setProperty:(k,v)=>props.set(k,v)},props,getContext:()=>rendered.ctx});
}
const doc={hidden:false,getElementById:id=>elements.get(id)};
globalThis.matchMedia=()=>({matches:true});
for(const name of [...wings,"free","title",...wings.slice().reverse(),"title"]){
  applyRoomTheme(name,doc);
  const theme=roomTheme(name),get=id=>elements.get(id);
  assert.equal(get("stage").dataset.wingTheme,theme.id);
  assert.equal(get("game").dataset.wingTheme,theme.id);
  assert.equal(get("stage").props.get("--wing-accent"),theme.accent);
  assert.equal(get("wingInstrument").hidden,theme.sprite<0);
  assert.equal(get("wingMonitor").hidden,theme.id==="title");
  assert.equal(get("wingMark").hidden,["title","free"].includes(theme.id));
  assert.equal(get("wingPlaque").innerHTML,emblem(theme));
}
delete globalThis.matchMedia;
console.log("18 independent room themes, 16 sprite cells, animation drawing, reduced motion and title/free-lab reset passed.");
