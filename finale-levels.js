// Final synthesis: no new VM instructions or save IDs for earlier missions.
export const coreMissionCount = 102;
export const finalWing = "Master lab";
const ops = "TAKE SEND JUMP IF LOAD STORE";
function suite(seed, build, examples, count = 180) {
  const cases = [...examples];
  const pick = n => (seed = seed * 16807 % 2147483647) % n;
  for (let k=0;k<count;k++) cases.push(build(pick,k));
  return [...new Map(cases.map(t=>[JSON.stringify(t),t])).values()];
}
const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
const sort=a=>a.slice().sort((x,y)=>x-y);

function merge(left,right) {
  const cells=[...sort(left),...sort(right)];
  return {input:[left.length],cells,expected:sort(cells),maxReads:3*cells.length};
}
const mergeCases=suite(412,(pick,k)=>{
  const n=1+k%16, split=pick(n+1);
  return merge(seq(split,()=>pick(19)-9),seq(n-split,()=>pick(19)-9));
},[merge([-5,0,4,9],[-8,4,6]),merge([],[-2,1,1]),merge([9],[]),
  merge([0,0],[0,0]),merge([5,6,7],[-7,-6,-5]),merge([-9,-8,-7],[5,6,7]),
  merge(seq(8,i=>2*i),seq(8,i=>2*i+1))]);
function census(n,input) {
  const cells=seq(n,()=>0), counts=cells.slice();
  input.forEach(x=>counts[x]++);
  const top=Math.max(...counts);
  return {input,cells,expected:[top?counts.indexOf(top):-1,top],maxReads:n+input.length,maxWrites:input.length};
}
const censusCases=suite(617,(pick,k)=>{
  const n=1+pick(16), len=k%43;
  return census(n,seq(len,()=>pick(n)));
},[census(6,[3,1,3,5,1,3,1]),census(4,[]),census(1,[0,0,0]),census(16,[15,15,2]),
  census(8,[7,6,5,4,3,2,1,0]),census(16,seq(64,i=>i%16)),census(5,[4,4,3,3,2,2,1,1])]);
function network(n,pairs) {
  // Independent oracle: propagate component labels (not parent pointers).
  const cells=seq(n,i=>i), labels=cells.slice(), expected=[];
  let components=n, unions=0;
  for (const [a,b] of pairs) {
    if(labels[a]!==labels[b]){
      const old=labels[b],next=labels[a];
      for(let j=0;j<n;j++)if(labels[j]===old)labels[j]=next;
      components--;unions++;
    }
    expected.push(components);
  }
  return {input:pairs.flat(),cells,expected,maxWrites:unions,...(pairs.length?{calls:"required"}:{})};
}
const networkCases=suite(735,(pick,k)=>{
  const n=1+pick(16);
  return network(n,seq(k%28,()=>[pick(n),pick(n)]));
},[network(6,[[0,1],[2,3],[1,2],[4,5],[0,3],[5,1],[0,0]]),
  network(1,[[0,0],[0,0]]),network(8,[]),network(16,[...seq(15,i=>[i+1,i]),[0,15],[15,0]]),
  network(8,[[0,4],[1,5],[2,6],[3,7],[4,5],[6,7],[5,7],[0,2]])]);
export function editDistance(a,b) {
  // Full matrix oracle. The player has only one mutable row in the rack.
  const matrix=seq(a.length+1,i=>seq(b.length+1,j=>i===0?j:j===0?i:0));
  for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)
    matrix[i][j]=Math.min(matrix[i-1][j]+1,matrix[i][j-1]+1,
      matrix[i-1][j-1]+Number(a[i-1]!==b[j-1]));
  return matrix[a.length][b.length];
}
function edit(a,b) {
  const input=[...a], target=[...b];
  return {input,cells:[0,...target.flatMap((ch,i)=>[ch,i+1])],expected:[editDistance(input,target)]};
}
const alphabet="ABCD";
const edits=suite(839,(pick,k)=>edit(seq(k%13,()=>alphabet[pick(4)]),seq(pick(8),()=>alphabet[pick(4)])),
  [edit("MILO","MILL"),edit("KITTEN","SITTING"),edit("",""),edit("MILO",""),edit("","LOOP"),
   edit("ABCDEFG","BCADEFG"),edit("ABABABA","BABABAB"),edit("AAAAAAA","BBBBBBB"),
   edit("AAAAABBBBBAB","ABABABA"),edit("LOOP","LOOP"),edit("AB","BA")],220);
for(let a=0;a<8;a++)for(let b=0;b<8;b++){
  const binary=n=>n.toString(2).replaceAll("0","A").replaceAll("1","B");
  const t=edit(binary(a),binary(b));
  if(!edits.some(x=>JSON.stringify(x)===JSON.stringify(t)))edits.push(t);
}

export const finalMissions=[
  {name:"Two become one",goal:"IN gives the split index of two sorted runs in the rack. Merge them into one sorted output. Either run may be empty. At most 3N rack reads.",
    limit:36,ops:ops+" SUB INC",ram:{A:0,B:0,C:0,D:null,N:null},conditions:["ZERO","POS"],tests:mergeCases,
    indexed:true,readOnlyRack:true,
    hint:"A and B point to the left and right runs; C holds the split. Compare bounds before loading. Save the left value in D before subtracting the right. Send the smaller and advance only its pointer. Drain the other run when one is exhausted."},
  {name:"The popular choice",goal:"IN gives values 0 to N−1. Send the most frequent value, then its count. Ties: smallest value. Empty IN: −1, 0. Read each rack cell once after counting.",
    limit:29,ops:ops+" SUB INC",ram:{A:0,B:0,C:-1,D:null,N:null},conditions:["END","ZERO","POS"],tests:censusCases,
    indexed:true,
    hint:"For each input STORE A then INC [A]. When IN ends, reset A to 0. B is the best count; C is the best value (initially −1). Scan indices upward; update only on a strictly higher count, saving the loaded frequency in D before comparison. Send C then B."},
  {name:"Link the labs",goal:"N labs start disconnected. IN gives pairs of labs to connect. Send the connected group count after each pair. Use CALL/RET. At most one parent write per merge.",
    limit:28,ops:ops+" DEC CALL RET",ram:{A:0,B:0,C:0,N:null},conditions:["EQ"],tests:networkCases,
    indexed:true,
    hint:"Treat the rack as parent pointers, initially self-loops. A shared FIND routine takes a lab index in Milo’s paws, stores it in A, loads [A], and repeats until the parent equals A. Save the first root in B; find the second. If different, attach one root to the other and decrement C (initialized to N). Send C."},
  {name:"Signal restored",goal:"Send the Levenshtein distance between IN and the rack word: insert, delete or replace one letter for cost 1. Rack: 0, letter, 1, letter, 2, … (a mutable DP row).",
    limit:55,ops:ops+" SUB INC DEC",ram:{A:0,B:null,C:0,D:0,N:null},conditions:["END","ZERO","POS","EQ"],tests:edits,
    indexed:true,
    hint:"Each IN letter updates the DP row left to right. Increase cell 0; keep its old cost as diagonal C. At each letter, add 1 to C only for a mismatch. Save the old upper cost in D. Choose min(diagonal, upper+1, left+1). The left cost is two cells back. Restore old upper as the next diagonal. At END read the last cell."}
];
