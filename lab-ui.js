import { configFields, configFromFields, CASE_LIMIT, RACK_LIMIT, cleanLab, parseValues, formatValues } from "./sandbox.js?v=1.12.0";
import { icon } from "./icons.js?v=1.12.0";

// All fields are staged locally; cancel, escape and backdrop never mutate the draft.
export function setupLab(article,draft,{apply,backup,restore,damaged}) {
  const fields=configFields(draft.config);
  let selected=draft.selected;
  if (selected>=fields.cases.length) selected=0;
  let form;
  function capture() {
    const f=form.elements, c=fields.cases[selected];
    for (const k of ["A","B","C","D"]) fields.ram[k]=f[k].value;
    fields.readOnly=f.readOnly.checked;
    for (const k of ["input","cells","expected","final","maxReads","maxWrites"]) c[k]=f[k].value;
    for (const k of ["checkOut","checkRack"]) c[k]=f[k].checked;
  }
  function draw(error="") {
    const c=fields.cases[selected];
    article.innerHTML=`<div class="reportHeading"><small>Free lab</small><h2>Experiment setup</h2></div>
      <form class="labSetup" novalidate>
        <div class="labCaseBar" aria-label="Experiment cases">${fields.cases.map((_,i)=>`<button type="button" class="labCase" data-case="${i}" aria-pressed="${selected===i}" aria-label="Case ${i+1}">${i+1}</button>`).join("")}
          <button type="button" id="caseAdd" title="Duplicate case" aria-label="Duplicate case" ${fields.cases.length>=CASE_LIMIT?"disabled":""}>${icon("plus")}</button>
          <div class="grow"></div><button type="button" id="caseDelete" title="Remove case" aria-label="Remove case" ${fields.cases.length===1?"disabled":""}>${icon("trash")}</button></div>
        <div class="labFields">
          <label class="labData"><span>IN <small>0–128 values</small></span><textarea rows="2" name="input" placeholder="7 -3 4 A" autocomplete="off" spellcheck="false" maxlength="3000"></textarea></label>
          <label class="labData"><span>Rack <small>1–${RACK_LIMIT} cells</small></span><textarea rows="2" name="cells" placeholder="4 1 3 ." autocomplete="off" spellcheck="false" maxlength="340"></textarea></label>
        </div>
        <div class="labPresets"><label><input name="readOnly" type="checkbox"> Read-only rack</label>
          <button id="randomRack" type="button" title="Replace the rack with random integers">Random rack</button><button id="shuffleRack" type="button" title="Shuffle the current rack">Shuffle</button></div>
        <div class="labRegisters"><span>Registers</span>${["A","B","C","D"].map(k=>`<label><b>${k}</b><input name="${k}" aria-label="Register ${k}" type="text" autocomplete="off" spellcheck="false" maxlength="18" placeholder="·"></label>`).join("")}</div>
        <div class="labFields labTargets">
          <div><label class="labCheck"><input name="checkOut" type="checkbox"> Expected OUT</label><textarea rows="2" name="expected" placeholder="Empty = no output" aria-label="Expected output" autocomplete="off" spellcheck="false" maxlength="3000"></textarea></div>
          <div><label class="labCheck"><input name="checkRack" type="checkbox"> Expected rack</label><textarea rows="2" name="final" placeholder="1 2 3 4" aria-label="Expected rack" autocomplete="off" spellcheck="false" maxlength="340"></textarea></div>
        </div>
        <div class="labBudgets"><label>Max reads <input name="maxReads" type="number" min="0" max="4000" step="1" inputmode="numeric" placeholder="None"></label><label>Max writes <input name="maxWrites" type="number" min="0" max="4000" step="1" inputmode="numeric" placeholder="None"></label></div>
        <small class="labSyntax">Integers or A–Z, separated by spaces. "MILO" expands to M I L O. Use . for empty cells. Registers and read-only mode apply to all cases.</small>
        <div class="labError" role="alert"></div>
        <div class="labActions"><button type="button" id="labBackup" title="Download the current lab backup">${icon("install")} Backup</button><button type="button" id="labRestore">${icon("file")} Restore</button><input type="file" id="labUpload" accept=".json,application/json" hidden><div class="grow"></div><button type="submit" class="labApply">Apply</button></div>
        ${damaged?'<button type="button" id="labDamaged">Export unreadable draft</button>':""}
      </form>`;
    form=article.querySelector("form");
    const displayedForm=form, stillOpen=()=>article.contains(displayedForm)&&displayedForm.closest("dialog")?.open;
    const f=form.elements;
    for(const k of ["A","B","C","D"]) f[k].value=fields.ram[k];
    f.readOnly.checked=fields.readOnly;
    for(const k of ["input","cells","expected","final","maxReads","maxWrites"]) f[k].value=c[k];
    for(const k of ["checkOut","checkRack"]) f[k].checked=c[k];
    function toggle() {
      f.expected.disabled=!f.checkOut.checked; f.final.disabled=!f.checkRack.checked;
    }
    toggle(); f.checkOut.onchange=f.checkRack.onchange=toggle;
    const err=article.querySelector(".labError");
    err.textContent=error;
    article.querySelectorAll("[data-case]").forEach(b=>b.onclick=()=>{
      capture();selected=Number(b.dataset.case);draw();
    });
    article.querySelector("#caseAdd").onclick=()=>{
      capture();
      if(fields.cases.length<CASE_LIMIT){fields.cases.splice(selected+1,0,{...fields.cases[selected]});selected++;draw();}
    };
    article.querySelector("#caseDelete").onclick=()=>{
      capture();if(fields.cases.length>1){fields.cases.splice(selected,1);selected=Math.min(selected,fields.cases.length-1);draw();}
    };
    article.querySelector("#randomRack").onclick=()=>{
      try {
        const count=Math.max(1,parseValues(f.cells.value,{empty:true,max:RACK_LIMIT,field:"Rack"}).length||8);
        f.cells.value=Array.from({length:count},()=>Math.floor(Math.random()*19)-9).join(" ");
        err.textContent="";
      } catch(e){err.textContent=e.message;}
    };
    article.querySelector("#shuffleRack").onclick=()=>{
      try {
        const a=parseValues(f.cells.value,{empty:true,max:RACK_LIMIT,field:"Rack"});
        for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}
        f.cells.value=formatValues(a); err.textContent="";
      } catch(e){err.textContent=e.message;}
    };
    form.onsubmit=e=>{
      e.preventDefault();capture();
      try { apply(configFromFields(fields),selected); }
      catch(e) {
        const match=/^Case (\d+)/.exec(e.message);
        if(match && Number(match[1])-1!==selected){selected=Number(match[1])-1;draw(e.message);}
        else err.textContent=e.message;
      }
    };
    article.querySelector("#labBackup").onclick=()=>backup();
    const upload=article.querySelector("#labUpload");
    article.querySelector("#labRestore").onclick=()=>upload.click();
    upload.onchange=async()=>{
      const file=upload.files[0]; if(!file)return;
      try{
        if(file.size>250000)throw Error("Backup is too large.");
        const parsed=cleanLab(JSON.parse(await file.text()));
        if(!stillOpen())return;
        if(confirm("Replace the current free lab with this backup?"))restore(parsed);
      }catch(e){if(stillOpen())err.textContent="Choose a valid free lab backup.";}
      upload.value="";
    };
    if(damaged)article.querySelector("#labDamaged").onclick=()=>damaged();
  }
  draw();
}
