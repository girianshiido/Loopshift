// The scene geometry never changes with a theme. Only the original artwork's
// lighting, a background apparatus, cabinet finishes and decorative UI change.
const style=(id,accent,light,metal,hue,sat,brightness,sprite,monitor,path,side="right")=>
  Object.freeze({id,accent,light,metal,hue,sat,brightness,sprite,monitor,path,side});
export const branchStyles=Object.freeze({
  "Orientation":style("orientation","#75e5c4","#f6c982","#365450",0,1,1,-1,"wave","M3 12h17m-5-5 5 5-5 5"),
  "Arithmetic":style("arithmetic","#ffd181","#ffb962","#76512f",-9,1.08,1.025,0,"arithmetic","M5 5v8M1 9h8M15 5l7 7m0-7-7 7M3 19h8m5 0h6","left"),
  "Logic":style("logic","#d3b3ff","#bb9aff","#51446f",8,.79,.96,1,"logic","M2 5h6v5h5m-11 9h6v-5h5M13 8h4a4 4 0 0 1 0 8h-4zM21 12h2"),
  "Data handling":style("data","#9ed0ff","#8bbdff","#38586d",15,.86,.98,2,"data","M4 3h16v18H4zM4 9h16M4 15h16M10 6h4m-4 6h4m-4 6h4","left"),
  "Sorting":style("sorting","#ffd48f","#ffc077","#775937",-15,1.04,1.015,3,"sorting","M3 19h4V9H3zm7 0h4V6h-4zm7 0h4V3h-4z"),
  "Sequences":style("sequences","#93f0e2","#79e0e0","#35656a",22,.83,.97,4,"sequences","M3 19 8 15 13 9 21 3M3 19h.1M8 15h.1M13 9h.1M21 3h.1","left"),
  "Number theory":style("number-theory","#c4e993","#b5de78","#52703d",37,.86,.99,5,"modular","M12 3a9 9 0 1 0 9 9M12 3v5m0-5h5M12 12l6 3M12 12 8 7"),
  "Indexed memory":style("indexed-memory","#79e4f9","#83dfff","#315e73",30,.78,.96,6,"memory","M3 3h18v18H3zM9 3v18m6-18v18M3 9h18M3 15h18","left"),
  "Array sorting":style("array-sorting","#ffae9f","#ff9175","#724a45",-26,1.02,.985,7,"array","M3 3v18h18M6 17v-6h3v6zm6 0V7h3v10zm6 0V4h3v13z"),
  "Stacks":style("stacks","#deb8ed","#daa7df","#64476f",-2,.76,.98,8,"stack","M3 14h18v6H3zm3-5h12v5H6zm2-5h8v5H8z","left"),
  "Procedures":style("procedures","#a9baff","#8d9ef4","#47577d",15,.73,.96,9,"procedures","M3 3h12v7H3zM9 14h12v7H9zM15 10v4m-6 0V10m2 2-2-2-2 2"),
  "Search":style("search","#a5dfff","#78bff2","#355e7e",29,.70,.96,10,"search","M19 11a7 7 0 1 1-14 0 7 7 0 0 1 14 0zM16 16l5 5","left"),
  "Permutations":style("permutations","#a2f5ce","#a0f4be","#3f7057",48,.77,1.015,11,"permutation","M3 11a9 9 0 0 1 15-6l3 3M21 3v5h-5M21 13a9 9 0 0 1-15 6l-3-3m0 5v-5h5"),
  "Dynamic programming":style("dynamic","#bbea9a","#9fd18a","#4d6843",50,.72,.95,12,"dynamic","M3 3h18v18H3zM9 3v18m6-18v18M3 9h18M3 15h18M5 17l5-6 3 2 6-7","left"),
  "Linked structures":style("linked","#ffb8cb","#eaa1bd","#714a60",-13,.67,.98,13,"linked","M5 7a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm14 7a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM5 23a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM8 5l8 5m0 3-8 6"),
  "Strings":style("strings","#ffc2e4","#e8a4d6","#704d70",-8,.69,.985,14,"strings","M2 9h20v7H2zM8 9v7m8-7v7M4 14l1-3 1 3m4-3h4m-4 3h4m4-3v3h2","left"),
  "Finite automata":style("automata","#c7bcff","#a59af4","#554c79",8,.66,.94,15,"automata","M5 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm14 8a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM9 8l7 5m-3 0 3 0-1-3M5 4V2h5v3"),
  "Master lab":style("master","#ffe49a","#ffe0a2","#69513c",-20,.88,1.055,-1,"master","M12 2l9 5v10l-9 5-9-5V7zM7 12l3 3 7-7"),
});
export const neutralStyle=style("free","#86dfd3","#c6e7cb","#365450",0,1,1,-1,"wave","M3 12h18");
export const titleStyle=style("title","#75e5c4","#f6c982","#365450",0,1,1,-1,"wave","M3 12h18");
export const roomTheme=name=>name==="title"?titleStyle:branchStyles[name]??neutralStyle;
export function themeProperties(theme){
  return {
    "--wing-accent":theme.accent,"--wing-light":theme.light,"--wing-metal":theme.metal,
    "--wing-floor-hue":theme.hue+"deg","--wing-saturation":String(theme.sat),"--wing-brightness":String(theme.brightness),
    "--wing-sprite-x":(Math.max(theme.sprite,0)%4)*100/3+"%",
    "--wing-sprite-y":Math.floor(Math.max(theme.sprite,0)/4)*100/3+"%"
  };
}
export const styleText=theme=>Object.entries(themeProperties(theme)).map(([k,v])=>k+":"+v).join(";");
export const emblem=theme=>'<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+theme.path+'"/></svg>';
// Small decorative oscilloscope, never a simulation display. No runtime
// assets or random input are necessary for the monitor animations.
const TAU=Math.PI*2;
export function drawMonitor(ctx,theme,t=0){
  const w=160,h=96,phase=Math.floor(t*2.2);
  ctx.clearRect(0,0,w,h);
  const gradient=ctx.createLinearGradient(0,0,0,h);
  gradient.addColorStop(0,"#102936");
  gradient.addColorStop(1,"#08191e");
  ctx.fillStyle=gradient;ctx.fillRect(0,0,w,h);
  ctx.lineWidth=1;ctx.strokeStyle=theme.accent+"19";
  for(let x=16;x<w;x+=16){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,h);ctx.stroke();}
  for(let y=16;y<h;y+=16){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke();}
  ctx.lineWidth=3;ctx.lineCap="round";ctx.lineJoin="round";
  function curve(points,color=theme.accent,width=3){
    ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();
    points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();
  }
  function dot(x,y,r=5,on=true){
    ctx.fillStyle=on?theme.accent:"#28434a";
    ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill();
    ctx.strokeStyle=theme.accent;ctx.lineWidth=1.5;ctx.stroke();
  }
  function box(x,y,a,b,on=true){
    ctx.fillStyle=on?theme.accent+"77":"#213e48";ctx.fillRect(x,y,a,b);
    ctx.strokeStyle=theme.accent;ctx.lineWidth=2;ctx.strokeRect(x,y,a,b);
  }
  function label(msg,x,y,size=24){
    ctx.fillStyle=theme.accent;ctx.font="bold "+size+"px monospace";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(String(msg),x,y);
  }
  function arrow(x1,y1,x2,y2){
    curve([[x1,y1],[x2,y2]]);
    const a=Math.atan2(y2-y1,x2-x1);
    curve([[x2-8*Math.cos(a-.52),y2-8*Math.sin(a-.52)],[x2,y2],[x2-8*Math.cos(a+.52),y2-8*Math.sin(a+.52)]]);
  }
  switch(theme.monitor){
    case "arithmetic":
      label("+",31,30,31);label("×",80,30,31);label("−",129,30,31);
      curve([[19,53],[141,53]],theme.accent+"6a",2);
      label(String((phase%9+1)*3).padStart(2,"0"),80,73,30);break;
    case "logic":
      curve([[18,25],[50,25],[50,36],[72,36]]);
      curve([[18,69],[50,69],[50,58],[72,58]]);
      ctx.strokeStyle=theme.accent;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(72,18);ctx.lineTo(91,18);ctx.arc(91,47,29,-Math.PI/2,Math.PI/2);ctx.lineTo(72,76);ctx.closePath();ctx.stroke();
      curve([[120,47],[143,47]]);dot(18,25,6,phase%4>=2);dot(18,69,6,phase%2===1);dot(143,47,6,phase%4===3);break;
    case "data":
      for(let i=0;i<3;i++){box(28,12+i*25,104,19,phase%3===i);curve([[68,21+i*25],[92,21+i*25]],theme.accent,2);}break;
    case "sorting":case "array": {
      const heights=theme.monitor==="sorting"?[20,31,43,56,70]:[66,36,49,22,57];
      const n=phase%6;
      if(theme.monitor==="array"){for(let j=0;j<n;j++)for(let k=0;k<4-j;k++)if(heights[k]>heights[k+1])[heights[k],heights[k+1]]=[heights[k+1],heights[k]];}
      for(let i=0;i<5;i++)box(15+i*27,82-heights[i],21,heights[i],i===n%5);
      break;
    }
    case "sequences":
      curve([[12,79],[148,79]],theme.accent+"66",1.5);
      for(let i=0;i<7;i++){const y=65-6*i-13*Math.sin(i*.9+t*.55);dot(16+21*i,y,4.4,i<=phase%8);}
      curve(Array.from({length:7},(_,i)=>[16+21*i,65-6*i-13*Math.sin(i*.9+t*.55)]));break;
    case "modular":case "permutation":{
      const count=theme.monitor==="modular"?8:5, pts=Array.from({length:count},(_,i)=>[80+42*Math.cos(i*TAU/count-Math.PI/2),48+34*Math.sin(i*TAU/count-Math.PI/2)]);
      if(theme.monitor==="permutation"){for(let i=0;i<count;i++){const a=pts[i],b=pts[(i+2)%count];curve([a,b],theme.accent+"88",2);}}
      else {ctx.strokeStyle=theme.accent+"99";ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(80,48,42,34,0,0,TAU);ctx.stroke();}
      pts.forEach(([x,y],i)=>dot(x,y,5,i===phase%count));break;
    }
    case "memory":case "dynamic":
      for(let y=0;y<3;y++)for(let x=0;x<5;x++)box(12+x*28,12+y*25,22,19,theme.monitor==="memory"?x+y*5===phase%15:x+y<=phase%8);
      break;
    case "stack":
      for(let i=0;i<4;i++)box(47,65-i*15,66,12,i<=phase%5);
      arrow(125,15,125,65);break;
    case "procedures":
      box(12,13,56,27,phase%3===0);box(91,56,57,27,phase%3===1);
      curve([[68,26],[119,26],[119,52]]);arrow(119,37,119,52);
      curve([[91,69],[40,69],[40,44]],theme.accent+"aa");arrow(40,56,40,44);break;
    case "search":
      for(let i=0;i<6;i++)box(11+i*23,47,20,20,i===phase%6);
      ctx.strokeStyle=theme.accent;ctx.lineWidth=4;ctx.beginPath();ctx.arc(21+23*(phase%6),30,13,0,TAU);ctx.stroke();
      curve([[30+23*(phase%6),39],[36+23*(phase%6),45]]);break;
    case "linked":{
      const pts=[[18,52],[46,27],[80,57],[111,28],[142,58]];
      for(let i=0;i<4;i++)arrow(...pts[i],...pts[i+1]);
      pts.forEach(([x,y],i)=>dot(x,y,7,i===phase%5));break;
    }
    case "strings":
      ["L","O","O","P"].forEach((letter,i)=>{box(12+i*35,29,30,39,phase%4===i);label(letter,27+i*35,49,23);});
      break;
    case "automata":
      curve([[30,51],[78,22],[128,51],[30,51]],theme.accent+"aa",2.5);
      arrow(42,43,65,29);arrow(90,29,116,43);arrow(100,51,55,51);
      [[30,51],[78,22],[128,51]].forEach(([x,y],i)=>dot(x,y,12,i===phase%3));
      ctx.strokeStyle=theme.accent;ctx.lineWidth=2;ctx.beginPath();ctx.arc(128,51,16,0,TAU);ctx.stroke();break;
    case "master": {
      // Four research stations converge on a single golden core.
      const pts=[[30,24],[130,24],[30,72],[130,72]];
      pts.forEach(([x,y],i)=>{curve([[x,y],[80,48]],theme.accent+"88",2);dot(x,y,8,phase%5>=i);});
      dot(80,48,15,phase%5===4);
      curve([[73,48],[78,53],[88,43]],"#102936",3);break;
    }
    default:
      curve(Array.from({length:65},(_,i)=>[i*2.5,48+23*Math.sin(i*.31+t*1.9)]));break;
  }
}
let active=titleStyle, timer=null;
export function applyRoomTheme(name,root=document){
  const theme=roomTheme(name),stage=root.getElementById("stage"),game=root.getElementById("game");
  active=theme;
  for(const node of [stage,game]){
    node.dataset.wingTheme=theme.id;
    for(const [key,value] of Object.entries(themeProperties(theme)))node.style.setProperty(key,value);
  }
  const station=root.getElementById("wingInstrument"), plaque=root.getElementById("wingPlaque"), monitor=root.getElementById("wingMonitor");
  station.hidden=theme.sprite<0;
  station.dataset.side=theme.side;
  plaque.hidden=theme===titleStyle||theme===neutralStyle;
  plaque.innerHTML=emblem(theme);
  const mark=root.getElementById("wingMark");
  mark.hidden=plaque.hidden;mark.innerHTML=emblem(theme);
  monitor.hidden=theme===titleStyle;
  if(timer!==null){clearInterval(timer);timer=null;}
  const ctx=monitor.getContext("2d");
  if(!ctx||monitor.hidden)return;
  drawMonitor(ctx,theme,0);
  // Respect reduced motion, avoid any timer work while the document is hidden.
  if(!globalThis.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches){
    timer=setInterval(()=>{
      if(root.hidden||monitor.hidden||theme!==active||!monitor.getClientRects().length)return;
      drawMonitor(ctx,theme,performance.now()/1000);
    },125);
  }
}
