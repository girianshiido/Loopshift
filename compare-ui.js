import {benchmarkPair,metrics,metricKeys,axes,groupCosts,largestDifference,relative} from "./compare.js?v=1.12.0";
import {icon} from "./icons.js?v=1.12.0";
const esc=value=>String(value??"").replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
const number=n=>n===null||n===undefined?"—":n.toLocaleString("en",{maximumFractionDigits:2});
const colors=["#69ebbe","#ffbf78"];
const sample=values=>values?.length?values.slice(0,12).map(v=>esc(v??"·")).join(" ")+(values.length>12?" … ("+values.length+")":""):"∅";
function barPair(label,values){
  const max=Math.max(1,...values.map(v=>v??0));
  return '<div class="compareBar"><h3>'+esc(label)+'</h3>'+values.map((v,i)=>
    '<div class="compareBarRow"><span class="seriesKey series'+i+'">'+(i===0?"A":"B")+'</span><span class="compareTrack"><i style="--pct:'+Math.max(0,100*(v??0)/max)+'%;--series:'+colors[i]+'"></i></span><strong>'+number(v)+'</strong></div>').join("")+'</div>';
}
export function chartMarkup(groups,{axisLabel,metric,selectedX,stat}){
  if(!groups.some(g=>g.count))return '<div class="emptyCompare">No comparable cases.</div>';
  const w=440,h=202,left=56,right=16,top=13,bottom=42;
  const max=Math.max(0,...groups.flatMap(g=>g.values.filter(v=>v!==null)));
  // Integer tick marks are sufficient for step counts, while the plotted
  // means retain their fractional values.
  const raw=Math.max(1,max/4),scale=10**Math.floor(Math.log10(raw));
  const unit=Math.max(1,[1,2,2.5,5,10].find(v=>v*scale>=raw)*scale);
  const ceiling=Math.max(unit,Math.ceil(max/unit)*unit);
  const xMin=groups[0].x,xMax=groups.at(-1).x;
  const x=v=>left+(xMax===xMin?(w-left-right)/2:(v-xMin)/(xMax-xMin)*(w-left-right));
  const y=v=>h-bottom-v/ceiling*(h-top-bottom);
  const ticks=Array.from({length:Math.round(ceiling/unit)+1},(_,i)=>i*unit);
  const maxLabels=6,stride=Math.max(1,Math.ceil((groups.length-1)/(maxLabels-1)));
  const xTicks=groups.filter((g,i)=>i===0||i===groups.length-1||i%stride===0);
  const active=groups.find(g=>g.x===selectedX);
  const lines=[0,1].map(i=>{
    let path="",prior=false;
    for(const g of groups){
      if(!g.count){prior=false;continue;}
      path+=(prior?" L":" M")+x(g.x).toFixed(2)+" "+y(g.values[i]).toFixed(2);prior=true;
    }
    const dots=groups.filter(g=>g.count).map(g=>{
      const px=x(g.x),py=y(g.values[i]),title=esc(g.label+" · "+number(g.values[i]));
      return i===0?`<circle cx="${px}" cy="${py}" r="3.1" fill="${colors[i]}" stroke="#102c3c" stroke-width="1"><title>${title}</title></circle>`:
        `<path d="M${px} ${py-4}L${px+4} ${py}L${px} ${py+4}L${px-4} ${py}Z" fill="${colors[i]}" stroke="#102c3c" stroke-width="1"><title>${title}</title></path>`;
    }).join("");
    return `<path d="${path}" fill="none" stroke="${colors[i]}" stroke-width="2.3" ${i?'stroke-dasharray="6 3"':""} stroke-linejoin="round"/>${dots}`;
  }).join("");
  const hits=groups.map((g,i)=>{
    const point=x(g.x), lo=i? (x(groups[i-1].x)+point)/2:left, hi=i+1<groups.length?(x(groups[i+1].x)+point)/2:w-right;
    return `<rect data-group="${g.x}" role="button" tabindex="0" aria-label="${esc(g.label+": "+g.count+"/"+g.total+" comparable; A "+number(g.values[0])+", B "+number(g.values[1]))}" x="${lo}" y="${top}" width="${Math.max(1,hi-lo)}" height="${h-top-bottom}" fill="transparent"><title>${esc(g.label+" · A "+number(g.values[0])+" · B "+number(g.values[1]))}</title></rect>`;
  }).join("");
  return `<svg class="performanceChart" viewBox="0 0 ${w} ${h}" role="group" aria-label="${esc(metrics[metric].label+" by "+axisLabel+", "+stat)}">
    ${ticks.map(v=>`<line x1="${left}" y1="${y(v)}" x2="${w-right}" y2="${y(v)}" class="chartGrid"/><text x="${left-7}" y="${y(v)+4}" text-anchor="end">${number(v)}</text>`).join("")}
    <path d="M${left} ${top}V${h-bottom}H${w-right}" class="chartAxis"/>
    ${active?`<line x1="${x(active.x)}" x2="${x(active.x)}" y1="${top}" y2="${h-bottom}" class="chartCursor"/>`:""}
    ${lines}
    ${xTicks.map(g=>`<text x="${x(g.x)}" y="${h-bottom+16}" text-anchor="${groups.length===1?"middle":g===groups[0]?"start":g===groups.at(-1)?"end":"middle"}">${esc(g.label)}</text>`).join("")}
    <text class="axisCaption" x="${(left+w-right)/2}" y="${h-5}" text-anchor="middle">${esc(axisLabel)}</text>
    ${hits}
  </svg>`;
}
const describe=(a,b)=>{
  const d=relative(a,b);
  if(!d)return "—";
  if(d.direction==="equal")return "Equal cost";
  return d.percent===null?("B "+d.direction+" by "+number(d.delta)):("B "+number(d.percent)+"% "+d.direction);
};
function caseMarkup(level,result,i){
  const t=level.tests[i],c=result.cases[i];
  const rows=c.rows;
  const state=(r,j)=>r?.passed?"✓ "+(level.free?"Finished":"Passed"):r?"× Failed":"Invalid";
  return `<div class="compareCaseData">${t.input.length||!t.cells?`<span><b>IN</b> ${sample(t.input)}</span>`:""}
    ${t.cells?`<span><b>Rack</b> ${sample(t.cells)}</span>`:""}
    ${t.observeOut?"":`<span><b>OUT goal</b> ${sample(t.expected)}</span>`}
    ${t.final?`<span><b>Rack goal</b> ${sample(t.final)}</span>`:""}</div>
    <div class="compareCaseFlags">${rows.map((r,j)=>`<div><span class="seriesKey series${j}">${j?"B":"A"}</span><b class="${r?.passed?"passText":"failText"}">${state(r,j)}</b>${r&&!r.passed?`<em>Line ${r.last+1} · ${esc(r.error)}</em>`:!r?`<em>Line ${(result.reports[j].fault?.line??0)+1} · ${esc(result.reports[j].fault?.message)}</em>`:""}${level.free&&r?`<small>OUT ${sample(r.actual)}</small>${t.observeOut&&!t.final?`<small>Rack ${sample(r.finalRack)} · IN ${r.consumed}/${t.input.length}</small>`:""}`:""}</div>`).join("")}</div>
    ${c.different?'<p class="compareWarning">Different observations — excluded from cost comparisons.</p>':""}
    <table class="compareCaseTable"><thead><tr><th>Cost</th><th>A</th><th>B</th></tr></thead><tbody>${metricKeys(level).map(k=>`<tr><th>${metrics[k].label}</th><td>${number(rows[0]?.[k])}</td><td>${number(rows[1]?.[k])}</td></tr>`).join("")}</tbody></table>`;
}
export function setupComparison(article,{level,candidates,initial,selected=0,onBack,onReplaceBaseline}){
  // Candidate programs are immutable copies provided by the caller. A local
  // cache reuses a complete profile only within this dialog's lifetime.
  const keys=metricKeys(level), axisList=axes(level);
  let picked=initial.map(String), metric="steps", axis=axisList[0].key, stat="mean", activeCase=Math.max(0,Math.min(level.tests.length-1,selected));
  let controller=null, disposed=false, result=null;
  const cache=new Map();
  const byId=id=>candidates.find(c=>String(c.id)===id);
  const $=id=>article.querySelector("#"+id);
  const optionMarkup=j=>candidates.map(c=>`<option value="${esc(c.id)}" ${String(c.id)===picked[j]?"selected":""}>${esc(c.name)}</option>`).join("");
  article.innerHTML=`<div class="comparisonHeading"><small>${level.free?"Free lab":"Mission "+String(level.number).padStart(2,"0")}</small><h2>Compare performance</h2></div>
    <div class="compareSelectors">${[0,1].map(j=>`<label class="compareSelector"><span class="seriesKey series${j}">${j?"B":"A"}</span><select id="compareSolution${j}" aria-label="Program ${j?"B":"A"}" ${level.free?"disabled":""}>${optionMarkup(j)}</select></label>`).join("")}</div>
    <div id="compareProgress" role="status"></div><div id="compareResults"></div>
    <div class="compareFooter"><button id="compareBack">${icon("back")} ${level.free?"Experiment":"Solutions"}</button>${onReplaceBaseline?'<button id="replaceBaseline">Use current as baseline</button>':""}</div>`;
  function drawCase(){
    if(!result||!$("compareCase"))return;
    $("compareNumber").value=activeCase+1;
    $("comparePrev").disabled=activeCase===0;$("compareNext").disabled=activeCase===result.total-1;
    $("compareCase").innerHTML=caseMarkup(level,result,activeCase);
  }
  function drawGraph(keepTable=false){
    if(!result)return;
    const groups=groupCosts(level,result,axis,metric,stat);
    const group=groups.find(g=>axis==="input"?g.x===level.tests[activeCase].input.length:axis==="rack"?g.x===level.tests[activeCase].cells.length:g.first<=activeCase&&activeCase<g.first+g.total);
    const selectedX=group?.x;
    const label=axisList.find(x=>x.key===axis).label;
    $("compareChart").innerHTML=chartMarkup(groups,{axisLabel:label,metric,selectedX,stat});
    $("compareGroup").innerHTML=group?`<span>${esc(label)} <b>${esc(group.label)}</b> · ${group.count}/${group.total} comparable</span><strong><span class="series0">A ${number(group.values[0])}</span> <span class="series1">B ${number(group.values[1])}</span></strong>`:"";
    const m=result.summary[metric], [a,b]=m.values, [wa,tie,wb]=m.wins;
    $("compareDelta").innerHTML=`<strong>${esc(describe(a,b))}</strong><span>B lower ${wb} · Equal ${tie} · A lower ${wa}</span>`;
    const details=$("compareTable");
    const open=keepTable&&details.open;
    details.innerHTML='<summary>Data points</summary><table><thead><tr><th>'+esc(label)+'</th><th>Pairs</th><th>A</th><th>B</th></tr></thead><tbody>'+groups.map(g=>'<tr><th>'+esc(g.label)+'</th><td>'+g.count+'/'+g.total+'</td><td>'+number(g.values[0])+'</td><td>'+number(g.values[1])+'</td></tr>').join("")+'</tbody></table>';
    details.open=open;
    const selectGroup=x=>{
      const g=groups.find(g=>g.x===x);
      if(g){activeCase=g.example??g.first;drawCase();drawGraph(true);}
    };
    $("compareChart").querySelectorAll("[data-group]").forEach(el=>{
      el.onclick=()=>selectGroup(Number(el.dataset.group));
      el.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();selectGroup(Number(el.dataset.group));}};
    });
  }
  function render(){
    const total=result.total;
    const cards=result.reports.map((r,j)=>{
      const label=level.free?"runs":"tests";
      return '<div class="compareCard"><span class="seriesKey series'+j+'">'+(j?"B":"A")+'</span><strong class="'+(r.allPass?"passText":"failText")+'">'+(r.fault?"Invalid":(r.passed+"/"+total+" "+label))+'</strong>'+(r.fault?'<small>Line '+(r.fault.line+1)+' · '+esc(r.fault.message)+'</small>':"")+'</div>';
    }).join("");
    const summary=barPair("Blocks",result.blocks)+keys.map(k=>barPair(metrics[k].label+(metrics[k].cost?" · total":" · peak"),result.summary[k].values)).join("");
    const option=(value,label,current)=>`<option value="${value}" ${value===current?"selected":""}>${esc(label)}</option>`;
    $("compareResults").innerHTML=`<div class="compareCards">${cards}</div>
      <p class="compareCoverage"><strong>${result.comparable}/${total}</strong> comparable ${level.free?"runs":"tests"}${result.different?" · "+result.different+" different observation"+(result.different===1?"":"s"):""}</p>
      <div class="compareBars">${summary}</div>
      <div class="chartPanel">
        <div class="compareChartControls"><label><span>Cost</span><select id="compareMetric" aria-label="Cost metric">${keys.map(k=>option(k,metrics[k].label,metric)).join("")}</select></label><label><span>Group by</span><select id="compareAxis" aria-label="Group by">${axisList.map(x=>option(x.key,x.label,axis)).join("")}</select></label><label><span>Statistic</span><select id="compareStat" aria-label="Statistic">${option("mean","Mean",stat)}${option("worst","Worst",stat)}</select></label></div>
        <div id="compareDelta" class="compareDelta"></div><div id="compareChart"></div><div id="compareGroup" class="compareGroup"></div><details id="compareTable" class="compareData"></details>
      </div>
      <div class="compareCaseHead"><h3>Inspect case</h3><button id="compareGap" ${result.comparable?"":"disabled"}>Largest gap</button></div>
      <form id="compareCaseForm" class="testJump"><button id="comparePrev" type="button" aria-label="Previous compared case">‹</button><input id="compareNumber" type="number" inputmode="numeric" min="1" max="${total}" step="1" value="${activeCase+1}" required aria-label="Compared case number"><button type="submit">Go</button><button id="compareNext" type="button" aria-label="Next compared case">›</button>${result.comparable<total?'<button id="compareMismatch" type="button">Excluded</button>':""}</form>
      <div id="compareCase"></div>
      <p class="compareFootnote">Only shared successful ${level.free?"runs":"tests"} contribute to cost totals and curves. ${level.free?"With no OUT goal, observations must match. ":""}Measured cases, not a proof of asymptotic complexity. No scores are changed.</p>`;
    $("compareMetric").onchange=e=>{metric=e.target.value;drawGraph(true);};
    $("compareAxis").onchange=e=>{axis=e.target.value;drawGraph(true);};
    $("compareStat").onchange=e=>{stat=e.target.value;drawGraph(true);};
    function selectCase(i){if(i<0||i>=total||!Number.isInteger(i))return;activeCase=i;drawCase();drawGraph(true);}
    $("compareCaseForm").onsubmit=e=>{e.preventDefault();selectCase($("compareNumber").valueAsNumber-1);};
    $("comparePrev").onclick=()=>selectCase(activeCase-1);
    $("compareNext").onclick=()=>selectCase(activeCase+1);
    $("compareGap").onclick=()=>selectCase(largestDifference(result,metric));
    if($("compareMismatch"))$("compareMismatch").onclick=()=>selectCase(result.cases.find(c=>!c.comparable&&c.i>activeCase)?.i??result.cases.find(c=>!c.comparable)?.i);
    drawCase();drawGraph();
  }
  async function run(){
    controller?.abort();
    const owner=new AbortController();controller=owner;
    result=null;
    $("compareResults").replaceChildren();
    $("compareProgress").innerHTML='<div class="benchmarkProgress"><span id="benchStatus">Profiling…</span><progress id="benchProgress" value="0" max="'+2*level.tests.length+'" aria-label="Benchmark progress"></progress><button id="cancelBenchmark">Cancel</button></div>';
    $("cancelBenchmark").onclick=()=>{
      owner.abort();
      $("compareProgress").innerHTML='<div class="benchmarkProgress"><span>Benchmark cancelled.</span><button id="retryBenchmark">Retry</button></div>';
      $("retryBenchmark").onclick=run;
    };
    try{
      await new Promise(resolve=>setTimeout(resolve,0));
      const next=await benchmarkPair(level,picked.map(byId),{signal:owner.signal,cache,onProgress(done,total){
        if(disposed||owner.signal.aborted||controller!==owner)return;
        $("benchProgress").value=done;$("benchStatus").textContent="Profiling "+number(done)+" / "+number(total)+"…";
      }});
      if(disposed||owner.signal.aborted||controller!==owner||!next)return;
      result=next;
      $("compareProgress").replaceChildren();
      render();
    }catch(error){
      if(disposed||owner.signal.aborted||controller!==owner)return;
      console.error(error);
      $("compareProgress").innerHTML='<div class="benchmarkProgress"><span>Benchmark failed.</span><button id="retryBenchmark">Retry</button></div>';
      $("retryBenchmark").onclick=run;
    }
  }
  for(const j of [0,1])$("compareSolution"+j).onchange=e=>{
    const old=picked[j], next=e.target.value;
    picked[j]=next;if(picked[1-j]===next)picked[1-j]=old;
    $("compareSolution0").value=picked[0];$("compareSolution1").value=picked[1];run();
  };
  $("compareBack").onclick=()=>onBack();
  if($("replaceBaseline"))$("replaceBaseline").onclick=()=>onReplaceBaseline();
  run();
  return ()=>{disposed=true;controller?.abort();cache.clear();};
}
