// Final pedagogical pass: targeted edge cases, with independent oracles.
// Never change the first displayed test or require one particular source
// listing. A task may have several equally valid algorithms.
const seq=n=>Array.from({length:n},(_,i)=>i);
const ascending=a=>[...a].sort((x,y)=>x-y);
const sum=a=>a.reduce((s,x)=>s+x,0);
const groups=(a,k,fn)=>seq(a.length/k).flatMap(i=>fn(a.slice(k*i,k*i+k)));
const stream=(inputs,oracle,meta=()=>({}))=>inputs.map(input=>({input,expected:oracle(input),...meta(input)}));
const rack=(racks,oracle,meta=()=>({}))=>racks.map(cells=>({input:[],cells,expected:oracle(cells),...meta(cells)}));
const final=(racks,oracle,meta=()=>({}))=>rack(racks,()=>[],cells=>({final:oracle(cells),...meta(cells)}));
const mixed=[-31,0,17,-31,17,0,-1,42,1,-42,0,17];
const ordered=[-7,-3,-3,0,2,2,9,10,10,11,15,28];
const descending=[...ordered].reverse();
const jagged=[3,-5,9,9,-2,7,-5,0,6,6,-1,20];
const equal=Array(12).fill(-4);
const arrays=[ordered,descending,jagged,equal,[100,-100,100,0,-1,1]];
const split=(a,k)=>a.flatMap((v,i)=>i%k===0?[a.slice(i,i+k)]:[]);
const gcd=(a,b)=>{for(let d=Math.min(a,b);d>=1;d--)if(a%d===0&&b%d===0)return d;};
const fib=n=>{const a=[];for(let i=0;i<n;i++)a.push(i===0?0:i===1?1:a[i-1]+a[i-2]);return a;};
const factors=n=>{const out=[];for(let d=2;d<=n;d++)while(n%d===0){out.push(d);n/=d;}return out;};
const countRuns=a=>{const out=[];let n=0;for(const x of a)x?n++:(out.push(n),n=0);return out;};
const repeat=(x,n)=>Array(n).fill(x);
const first=(a,p)=>{const i=a.findIndex(p);return i<0?a.length:i;};
const budget=n=>Math.ceil(Math.log2(n+1));
const orbit=(p,i)=>{const a=[];while(!a.includes(i)){a.push(i);i=p[i];}return {a,entry:i,depth:a.indexOf(i)};};
const perm=[seq(12),seq(12).reverse(),seq(12).map(i=>(i+1)%12),[1,2,0,4,3,5,7,8,9,6,11,10]];
const cycles=p=>{const seen=new Set(),out=[];for(const i of seq(p.length))if(!seen.has(i)){out.push(i);orbit(p,i).a.forEach(x=>seen.add(x));}return out;};
const inverse=p=>seq(p.length).map(i=>p.indexOf(i));
const links=[[1,2,3,4,5,6,7,8,9,10,11,11],[1,2,3,4,5,6,7,8,9,10,11,3],[0,2,1,3,5,4,6,7,8,9,10,11],[3,7,2,1,8,9,5,4,6,7,11,10]];
const walkCases=(fn,ps=links)=>ps.flatMap(cells=>[0,Math.floor(cells.length/2),cells.length-1].flatMap(i=>{const t=fn(cells,i,orbit(cells,i));return t?[{cells,input:[i],expected:[],...t}]:[];}));
const words=["ZZAZAZZA","ABABABABABABABABABABABAB","AAAAAAAAAAAAAAAAAAAAAAAA","CCCCCCCCBBBBA","ABCABCABCABC","BBBBBBBAAAAAAACCCCCCC"];
const chars=s=>[...s];
const binary=["0000000000000000000011","1000000000000000000000","1111111111111111111111","1010010000110101100110"];
const textCases=(fn,ws=words)=>stream(ws.map(chars),fn);
const packed=(a,n)=>a.flatMap(x=>repeat(x,n));
const stackRuns=[[7,1,7,2,0,0,-8,3,0],[0,0,0,9,0],[...seq(18).map(i=>i+1),0]];
const sortTriples=[[-9,-9,-9,-9,4,-9,4,-9,-9,4,4,-9,-9,4,4,4,-9,4], [91,-40,0,-40,0,91,0,91,-40,91,0,-40]];
const pairCases=[[0,0,7,7,-8,-8,-8,7,7,-8,0,-8,7,0], [91,-40,-40,91,1,1,-99,0,0,99]];
const cert={
 "First day":stream([[31],[-42]],a=>a),
 "Rush hour":stream([mixed,[],[21,21,21,21,21,21,21]],a=>a),
 "Carbon copy":stream([mixed,[]],a=>packed(a,2)),
 "Trading places":stream(pairCases,a=>groups(a,2,g=>g.reverse())),
 "Pair bonding":stream(pairCases,a=>groups(a,2,g=>[sum(g)])),
 "Quality control":stream([mixed,[-1,-2,-3,-4,-5], [0,0,0,0,0]],a=>a.filter(x=>x>=0)),
 "Triple dose":stream([mixed,[]],a=>a.map(x=>3*x)),
 "Mind the gap":stream(pairCases,a=>groups(a,2,([a,b])=>[a-b])),
 "Running total":stream([mixed,[1,-1,1,-1,0,0,99,-99]],a=>a.map((_,i)=>sum(a.slice(0,i+1)))),
 "Absolute zero":stream([mixed,[-33,-33,0,33,0,-33]],a=>a.map(Math.abs)),
 "Growth culture":stream([[1,17,17,1,12,12,2,19,19,2],[9,9,1,1,13,3,3,13]],a=>groups(a,2,([x,y])=>[x*y])),
 "Remainder":stream([[1,17,17,1,31,7,7,31,24,6,6,6],[41,9,42,7,43,7]],a=>groups(a,2,([x,y])=>[x%y])),
 "Pulse detector":stream([mixed,Array(9).fill(0),[-1,1,-2,2,-3,3]],a=>a.filter(x=>x===0)),
 "Mixed dispatch":stream([[...mixed,"Z","Q","M",-2,0,"Z"],["Q",1,"Z",2,"X",3]],a=>a.filter(x=>typeof x==="string"||x>0)),
 "Sign report":stream([mixed,Array(10).fill(-77)],a=>a.map(Math.sign)),
 "Twins":stream(pairCases,a=>groups(a,2,([a,b])=>a===b?[a]:[])),
 "Exclusive or":stream([[0,0,1,1,0,1,1,0,1,1,0,0],[1,0,1,0,1,0,0,1]],a=>groups(a,2,([a,b])=>[Number(a!==b)])),
 "Odd one out":stream([mixed,[-33,-32,-31,31,32,33,0]],a=>a.map(x=>Math.abs(x)%2)),
 "Choose a parcel":stream([["Z",-3,1,-3,"Z",0,0,"Q",1,"Q",0,0,5,5,0,5,5,1]],a=>groups(a,3,([x,y,b])=>[b?y:x])),
 "Backwards":stream([[0,"Q",-3,"Z",0,7,7,7,"Z",0,-1,0]],a=>groups(a,3,g=>g.reverse())),
 "Interleave":stream([[1,"Q",-1,"Z",0,17,3,3,7,0,"X","Y"]],a=>groups(a,6,([a,b,c,d,e,f])=>[a,d,b,e,c,f])),
 "Triplicate":stream([[0,"Q",-7,"Z",0,"Q",11,11]],a=>packed(a,3)),
 "Batch copies":stream([[0,"Q",-7,"Z",11,11,0,11,"M",7,"Z",-4]],a=>groups(a,4,g=>packed(g.slice(0,3),2))),
 "Run lengths":stream([[...repeat(1,17),0,0,1,1,0,...repeat(1,9),0],[0,0,0,0,0,0]],countRuns),
 "High ground":stream(pairCases,a=>groups(a,2,g=>[Math.max(...g)])),
 "Orderly pairs":stream(pairCases,a=>groups(a,2,ascending)),
 "Record highs":stream([[1,1,3,2,3,5,5,4,10,9,10,11],[12,11,10,9,8,7,6,5]],a=>a.filter((x,i)=>x>Math.max(0,...a.slice(0,i)))),
 "Podium":stream(sortTriples,a=>groups(a,3,g=>[Math.max(...g)])),
 "Middle ground":stream(sortTriples,a=>groups(a,3,g=>[ascending(g)[1]])),
 "Sorting network":stream(sortTriples,a=>groups(a,3,ascending)),
 "Launch sequence":stream([[0,12,1,0,2,11,0]],a=>a.flatMap(n=>seq(n).map(i=>n-i))),
 "Triangular":stream([[0,16,1,0,15,3]],a=>a.map(n=>sum(seq(n).map(i=>i+1)))),
 "Cell culture":stream([[0,12,1,0,8]],a=>a.flatMap(n=>seq(n).map(i=>2**i))),
 "Staircase":stream([[0,0,-12,9,9,-12,-7,-7]],a=>groups(a,2,([x,y])=>seq(Math.abs(x-y)+1).map(i=>x+i*Math.sign(y-x)))),
 "Rabbit colony":stream([[0,15,1,2,0,10]],a=>a.flatMap(fib)),
 "Hailstones":stream([[1,2,3],[27,1]],a=>a.flatMap(n=>{const out=[n];while(n!==1){n=n%2?3*n+1:n/2;out.push(n);}return out;})),
 "Quotient & remainder":stream([[0,13,41,7,7,41,24,6,19,1]],a=>groups(a,2,([x,y])=>[Math.floor(x/y),x%y])),
 "Common ground":stream([[1,31,31,1,21,14,14,21,24,24,35,22]],a=>groups(a,2,([x,y])=>[gcd(x,y)])),
 "Common multiple":stream([[4,6,6,4,1,21,21,1,13,17]],a=>groups(a,2,([x,y])=>[x*y/gcd(x,y)])),
 "Factor hunt":stream([[1,17,28],[36,9]],a=>a.flatMap(n=>seq(n).map(i=>n-i).filter(i=>n%i===0))),
 "Bit by bit":stream([[0,32,63,64,1],[17,0,31]],a=>a.flatMap(n=>chars(n.toString(2)).reverse().map(Number))),
 "Prime factors":stream([[49,2,27],[64,25,11]],a=>a.flatMap(factors)),
 "Look it up":arrays.map(cells=>({cells,input:[3,3,0,cells.length-1,1,0,3],expected:[3,3,0,cells.length-1,1,0,3].map(i=>cells[i])})),
 "Patch panel":arrays.map(cells=>{const input=[cells.length-1,3,1,-8,1,9,0,11],out=[...cells];for(const [i,v] of split(input,2))out[i]=v;return {cells,input,expected:[],final:out};}),
 "Histogram":[{cells:repeat(0,12),input:[11,0,11,5,5,11,5,5,0,0],expected:[],final:seq(12).map(i=>[11,0,11,5,5,11,5,5,0,0].filter(x=>x===i).length)}],
 "Full scan":rack(arrays,a=>a),
 "Rewind":rack(arrays,a=>[...a].reverse()),
 "Mirror":final(arrays,a=>[...a].reverse()),
 "Peak position":rack(arrays,a=>[a.indexOf(Math.max(...a))]),
 "One pass":final(arrays,a=>{const out=[...a];for(let i=1;i<out.length;i++)if(out[i-1]>out[i])[out[i-1],out[i]]=[out[i],out[i-1]];return out;}),
 "Bubble sort":final(arrays,ascending),
 "Selection sort":final(arrays,a=>ascending(a).reverse(),a=>({maxWrites:2*(a.length-1)})),
 "Make room":final([[...ordered, -20],[...ordered,28],[...ordered,0]],ascending,a=>({maxWrites:2*a.slice(0,-1).filter(x=>x>a.at(-1)).length})),
 "Insertion sort":arrays.map(input=>({input,cells:input.map(()=>null),final:ascending(input),expected:[],online:true})),
 "Last in, first out":stream([[...mixed,"X","Y","Z"]],a=>groups(a,3,g=>g.reverse())),
 "Return to sender":stream(stackRuns,a=>{let group=[],out=[];for(const x of a)x?group.push(x):(out.push(...group.reverse()),group=[]);return out;}),
 "Undo log":stream([["X","X",4,7,"X","X","X",9,2,1,"X",0],[...seq(15).map(i=>i+1),...repeat("X",12),0]],a=>{const s=[];for(const x of a)x==="X"?s.pop():x?s.push(x):0;return s.reverse();}),
 "Postfix":stream([[9,9,"D",7,"D",0],[8,2,"D",4,9,"D","D",0]],a=>{const s=[];for(const x of a){if(x==="D"){const y=s.pop();s.push(s.pop()-y);}else if(x)s.push(x);}return s;}),
 "Balanced":stream([[...repeat(2,12),...repeat(-2,12),0,1,2,-1,-2,0,0,-1,0,1,-1,0],[1,2,-2,-1,0,1,2,-2,0,0]],a=>{const out=[];let s=[],ok=true;for(const x of a){if(!x){out.push(Number(ok&&!s.length));ok=true;s=[];}else if(x>0)s.push(x);else if(s.pop()!==-x)ok=false;}return out;}),
 "Skyline":stream([[12,12,8,8,7,9,2,12,1,3,2,15,0]],a=>a.slice(0,-1).map((x,i)=>a.slice(0,i).reverse().find(y=>y>x)??0)),
 "Shared routine":stream(pairCases,a=>groups(a,2,g=>[sum(g.map(Math.abs))]),()=>({calls:"required"})),
 "City blocks":stream([[0,0,0,0,-31,17,17,-31,7,-4,4,7]],a=>groups(a,4,([w,x,y,z])=>[Math.abs(w-x)+Math.abs(y-z)]),()=>({calls:"nested"})),
 "Unwind":stream([[24],[31]],([n])=>seq(n).map(i=>i+1),()=>({calls:"recursive"})),
 "Echo chamber":stream([[...seq(20).map(i=>i+1),0]],a=>[...a.slice(0,-1),...a.slice(0,-1).reverse()],()=>({calls:"recursive"})),
 "Prefix":stream([["D","D",7,7,"D",1,9],["D",3,"D","D",4,5,6]],a=>{const s=[];for(const x of [...a].reverse())x==="D"?s.push(s.pop()-s.pop()):s.push(x);return s;},()=>({calls:"recursive"})),
 "Tree height":stream([[...repeat("Y",12),...repeat(0,13)],["Y",0,"Y","Y",0,0,"Y",0,0]],a=>{const s=[];for(const x of [...a].reverse())x==="Y"?s.push(1+Math.max(s.pop(),s.pop())):s.push(0);return s;},()=>({calls:"recursive"})),
 "First match":arrays.flatMap(cells=>[cells.at(-1),cells[1],999].map(x=>({cells,input:[x],expected:[first(cells,v=>v===x)],maxReads:cells.length}))),
 "Fault line":rack(arrays,a=>[first(a,(_,i)=>i>0&&a[i]<a[i-1])],a=>({maxReads:a.length})),
 "Midpoint":arrays.flatMap(cells=>[[cells.length-1,0],[cells.length-1,cells.length-2],[2,1]].map(input=>({cells,input,expected:[cells[Math.floor(sum(input)/2)]],maxReads:1}))),
 "Zero crossing":[0,1,4,7,15,16].map(k=>({cells:seq(16).map(i=>i<k?-100+i:10+i),input:[],expected:[k],maxReads:budget(16)})),
 "Binary search":[-99,-8,-1,3,45,99,100].map(x=>{const cells=[-88,-33,-17,-8,-4,-1,0,1,3,7,11,45,53,60,78,99];return{cells,input:[x],expected:[first(cells,v=>v===x)],maxReads:budget(cells.length)};}),
 "Summit":rack([0,2,8,14,15].map(k=>seq(16).map(i=>50-(i<k?3:7)*Math.abs(i-k))),a=>[a.indexOf(Math.max(...a))],a=>({maxReads:2*Math.ceil(Math.log2(a.length))})),
 "Double hop":rack(perm,p=>p.map(i=>p[i])),
 "Return addresses":perm.map(input=>({input,cells:input.map(()=>null),final:inverse(input),expected:[],maxWrites:input.length})),
 "Orbit":walkCases((p,i,r)=>({expected:r.a}),perm),
 "Cycle leaders":rack(perm,cycles),
 "Cycle census":rack(perm,p=>[cycles(p).length],p=>({maxReads:2*p.length,maxWrites:p.length})),
 "Turn the tide":final(perm,inverse,p=>({maxWrites:2*p.length})),
 "Hot streak":final([[...repeat(1,9),0,1,1,0,0,1,1]],a=>a.map((x,i)=>{let n=0;while(i>=0&&a[i--])n++;return n;}),a=>({maxWrites:a.length})),
 "Stepping stones":final([[1,0,1,1,0,0,1,1,1,0,1,1],[...repeat(1,15)]],a=>{const paths=i=>i<0||!a[i]?0:i===0?1:paths(i-1)+paths(i-2);return a.map((_,i)=>paths(i));},a=>({maxWrites:a.length})),
 "Night shift":final(arrays,a=>a.map((_,i)=>{let best=0;for(let mask=0;mask<2**(i+1);mask++)if(!(mask&(mask<<1)))best=Math.max(best,sum(a.slice(0,i+1).filter((_,j)=>mask&(1<<j))));return best;}),a=>({maxWrites:a.length})),
 "Best stretch":rack(arrays,a=>[Math.max(...a.flatMap((_,i)=>a.slice(i).map((_,j)=>sum(a.slice(i,i+j+1)))))],a=>({maxReads:a.length})),
 "Cut to size":final([[0,3,7,8,8,12,13,20,20,25,27,29]],a=>{const best=n=>n===0?0:Math.max(...seq(n).map(i=>a[i+1]+best(n-i-1)));return a.map((_,i)=>best(i));},a=>({maxWrites:a.length-1})),
 "Knapsack":[{input:[1,2,4,10,7,17,3,8,2,5],cells:repeat(0,13),expected:[],final:seq(13).map(cap=>{let best=0;const items=[[1,2],[4,10],[7,17],[3,8],[2,5]];for(let m=0;m<32;m++){const a=items.filter((_,i)=>m&(1<<i));if(sum(a.map(x=>x[0]))<=cap)best=Math.max(best,sum(a.map(x=>x[1])));}return best;})}],
 "Relay":walkCases((cells,i,r)=>{const k=29;let j=i;for(let t=0;t<k;t++)j=cells[j];return {input:[i,k],expected:[j],maxReads:k};}),
 "Root depth":walkCases((cells,i,r)=>r.a.length-r.depth===1?{expected:[r.depth],maxReads:cells.length}:null),
 "Shortcut":walkCases((cells,i,r)=>r.a.length-r.depth===1?{final:cells.map((v,j)=>r.a.includes(j)?r.entry:v),maxWrites:cells.length-1}:null),
 "Trail markers":walkCases((cells,i,r)=>({expected:r.a,maxReads:cells.length+1})),
 "Period":walkCases((cells,i,r)=>({expected:[r.a.length-r.depth],maxReads:2*cells.length})),
 "Tortoise and hare":walkCases((cells,i,r)=>({expected:[r.entry],maxReads:5*cells.length})),
 "Letter swap":textCases(a=>a.map(x=>x==="A"?"X":x)),
 "Letter census":textCases(a=>[a.filter(x=>x==="A").length]),
 "Stutter filter":textCases(a=>a.filter((x,i)=>i===0||x!==a[i-1])),
 "Hamming distance":[["",""],["ZZABZZABZZAB","ZZABZXABZZAC"],["ABCDEFGHIJKL","LKJIHGFEDCBA"]].map(([x,y])=>({input:chars(x),cells:chars(y),expected:[chars(x).filter((v,i)=>v!==y[i]).length],maxReads:x.length})),
 "Run-length code":textCases(a=>{let i=0,out=[];while(i<a.length){let j=i+1;while(a[i]===a[j])j++;out.push(a[i],j-i);i=j;}return out;}),
 "Looking glass":rack(["","ZZABCCBAZZ","ZZABCCBAZX","ABCDDCBAABCDDCBA"].map(chars),a=>[Number(a.every((v,i)=>v===a.at(-i-1)))],a=>({maxReads:2*Math.floor(a.length/2)})),
 "Even signal":textCases(a=>[Number(a.filter(x=>x==="A").length%2===0)],words.filter(x=>/^[ABC]+$/.test(x))),
 "Tail code":textCases(a=>[Number(a.slice(-2).join("")==="AB")],["AABABABABABABABABAB","ABABABABABABABABABA","CCCCCCCCCCCCAB"]),
 "Overlapping signals":textCases(a=>[a.map((_,i)=>a.slice(i,i+3).join("")).filter(x=>x==="ABA").length],["ABABABABABABABABABABABABA","ABABBAAABABABABABA"]),
 "Three phases":textCases(a=>[Number(a.every((v,i)=>i===0||v>=a[i-1]))],["AAAAAAAAAABBBBBBBBBBCCCCCC","AAAAAAAAAABBBBBBBBBBCCCCCCA","BBBBBBBBBBCCCCCCCCCCB"]),
 "Divisible by three":textCases(a=>[Number(BigInt("0b"+a.join(""))%3n===0n)],binary).map(t=>({...t,input:t.input.map(Number)})),
 "Universal automaton":[[2,1,0,2,1,0,0,1,0],[1,1,2,0,0,2,1,0,1]].flatMap(cells=>binary.map(s=>{const input=chars(s).map(Number);let q=0;for(const b of input)q=cells[2*q+b];return {cells,input,expected:[cells[6+q]],maxReads:input.length+1};}))
};
export function certificationCases(name){return cert[name]??[];}
export function applyCertification(levels){
  for(const l of levels){
    const cases=certificationCases(l.name);
    if(!cases.length)throw Error("Missing certification cases: "+l.name);
    // Compare initial state only. The same input/rack cannot acquire a second,
    // contradictory target through a new oracle.
    const key=t=>JSON.stringify([t.input,t.cells??null]);
    const seen=new Map(l.tests.map(t=>[key(t),t]));
    l.previousCaseCount=l.tests.length;
    for(const t of cases){
      const existing=seen.get(key(t));
      if(existing){
        if(JSON.stringify([existing.expected,existing.final])!==JSON.stringify([t.expected,t.final]))throw Error("Oracle disagreement: "+l.name);
        continue;
      }
      l.tests.push(t);seen.set(key(t),t);
    }
    l.certificationCases=l.tests.length-l.previousCaseCount;
  }
}
