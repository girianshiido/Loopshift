import { decodeProgram, parseProgram, listing, shareLink, MAX_FILE } from "./exchange.js?v=1.11.0";
import { size } from "./slots.js?v=1.11.0";
import { icon } from "./icons.js?v=1.11.0";
const button=(id,label,picture="")=>'<button type="button" id="'+id+'">'+(picture?icon(picture):"")+label+'</button>';
const $=(article,id)=>article.querySelector("#"+id);
function error(article,message){article.querySelector(".exchangeStatus").textContent=message;}
function copyText(article,text,field,label){
  const done=()=>error(article,label+" copied.");
  const manual=()=>{
    if(!field.isConnected)return;
    field.hidden=false;field.value=text;field.focus();field.select();
    error(article,"Text selected. Copy it using your browser or keyboard.");
  };
  if(navigator.clipboard?.writeText)navigator.clipboard.writeText(text).then(()=>{if(field.isConnected)done();},manual);
  else manual();
}
const filename=p=>"Loopshift-"+(p.kind==="mission"?"mission-"+p.mission+"-":"experiment-")+p.name.replace(/[^\p{L}\p{N}_-]+/gu,"-")+".loopshift.json";
function describe(d){
  return (d.config?"Free lab · "+d.config.cases.length+" case"+(d.config.cases.length===1?"":"s"):"Mission "+String(d.level.number).padStart(2,"0")+" · "+d.level.name)+" · "+size(d.program)+" blocks";
}
function preview(article,d){
  article.querySelector(".exchangeContext").textContent=describe(d);
  article.querySelector(".exchangeListing").value=listing(d)||"(Empty program)";
  article.querySelector(".exchangeIssue").textContent=d.issue?"Draft · "+d.issue.message:"Ready to test";
  article.querySelector(".exchangeIssue").classList.toggle("warn",!!d.issue);
}
const previewMarkup='<p class="exchangeContext"></p><textarea class="exchangeListing" readonly aria-label="Program preview" rows="8" spellcheck="false"></textarea><p class="exchangeIssue"></p>';
export function setupExport(article,candidates,{base,download,onImport}){
  article.innerHTML='<h2>Share program</h2><div class="exchangeTabs"><button aria-pressed="true" disabled>Export</button>'+button("exchangeImport","Import","file")+'</div>'+
    (candidates.length>1?'<label class="exchangeField">Program<select id="exchangeChoice" aria-label="Program to share"></select></label>':"")+
    previewMarkup+'<div class="exchangeActions">'+button("exchangeCopy","Copy link","link")+button("exchangeNative","Share…","share")+button("exchangeDownload","Download file","install")+button("exchangeCode","Copy code","duplicate")+'</div>'+
    '<textarea id="exchangeCopyField" aria-label="Text to copy" rows="3" readonly hidden></textarea><p class="exchangeHelp">Links contain the program and annotations'+(candidates.some(p=>p.kind==="lab")?" plus experiment cases":"")+' — not saves or scores.</p><p class="exchangeStatus" role="status"></p>';
  const choice=$(article,"exchangeChoice");
  if(choice)candidates.forEach((p,i)=>choice.add(new Option(p.name,String(i))));
  const field=$(article,"exchangeCopyField");
  function draw(){
    const payload=candidates[Number(choice?.value??0)], d=decodeProgram(payload), link=shareLink(payload,base);
    preview(article,d);field.hidden=true;field.value="";
    const copy=$(article,"exchangeCopy"), native=$(article,"exchangeNative");
    copy.disabled=!link;
    native.hidden=!link||typeof navigator.share!=="function";
    error(article,link?"":"Too large for a reliable link. Use Download file.");
    copy.onclick=()=>copyText(article,link,field,"Link");
    native.onclick=async()=>{
      try{await navigator.share({title:"Loopshift · "+payload.name,url:link});}
      catch(e){if(e.name!=="AbortError"&&field.isConnected)copyText(article,link,field,"Link");}
    };
    $(article,"exchangeDownload").onclick=()=>download(filename(payload),JSON.stringify(payload,null,2));
    $(article,"exchangeCode").onclick=()=>copyText(article,describe(d)+"\n"+payload.name+"\n\n"+listing(d),field,"Code");
  }
  if(choice)choice.onchange=draw;
  $(article,"exchangeImport").onclick=onImport;
  draw();
}
export function setupImport(article,{onPreview,onExport}){
  article.innerHTML='<h2>Import program</h2>'+(onExport?'<div class="exchangeTabs">'+button("exchangeExport","Export","share")+'<button aria-pressed="true" disabled>Import</button></div>':"")+
    '<form id="exchangeForm"><label for="exchangeInput">Share link or program JSON</label><textarea id="exchangeInput" rows="4" maxlength="'+MAX_FILE+'" spellcheck="false" autocapitalize="off" placeholder="Paste here"></textarea><div class="exchangeActions">'+button("exchangeFile","Choose file","file")+'<button type="submit" class="primary">Preview</button></div><input id="exchangeFileInput" type="file" accept=".json,application/json" hidden></form><p class="exchangeStatus" role="status"></p>';
  const form=$(article,"exchangeForm"), upload=$(article,"exchangeFileInput");
  const open=()=>form.isConnected&&form.closest("dialog")?.open;
  function read(text){try{onPreview(parseProgram(text));}catch(e){if(open())error(article,e.message);}}
  form.onsubmit=e=>{e.preventDefault();read($(article,"exchangeInput").value);};
  $(article,"exchangeFile").onclick=()=>upload.click();
  upload.onchange=async()=>{
    const file=upload.files[0];if(!file)return;
    try{
      if(file.size>MAX_FILE)throw Error("Program file is too large.");
      const text=await file.text();if(open())read(text);
    }catch(e){if(open())error(article,e.message);}
    upload.value="";
  };
  if(onExport)$(article,"exchangeExport").onclick=onExport;
}
export function setupPreview(article,d,{destinations=[],onMission,onTemporary,onSaveLab,onBack,shareError=""}){
  article.innerHTML='<small>Import program</small><h2 class="exchangeName"></h2>'+previewMarkup+
    (d.config?'<p class="exchangeHelp">Includes the original experiment settings. Open a temporary copy, or replace your saved free lab.</p><div class="exchangeActions">'+button("temporaryExperiment","Open temporary lab","play")+button("saveExperiment","Import to free lab","install")+'</div>':
    '<label class="exchangeField">Destination<select id="exchangeDestination" aria-label="Destination game"></select></label><p class="exchangeHelp">Creates a separate solution. Progress and scores are not imported.</p><button id="importMission" class="primary" type="button">Import solution</button>')+
    '<div class="exchangeActions">'+button("importBack","Back")+'</div><p class="exchangeStatus" role="status"></p>';
  article.querySelector(".exchangeName").textContent=d.name;
  preview(article,d);error(article,shareError);
  if(d.config){
    $(article,"temporaryExperiment").onclick=onTemporary;
    $(article,"saveExperiment").onclick=()=>{try{onSaveLab();}catch(e){error(article,e.message);}};
  }else{
    const select=$(article,"exchangeDestination"), apply=$(article,"importMission");
    destinations.forEach(dest=>{
      const option=new Option(dest.label+(dest.reason?" · "+dest.reason:""),String(dest.id));
      option.disabled=!!dest.reason;select.add(option);
    });
    if(!destinations.some(dest=>!dest.reason)){
      select.disabled=true;apply.disabled=true;
      error(article,destinations.length?"No eligible game. Unlock the mission or free a solution slot first.":"Start a campaign first.");
    }else{
      select.value=String(destinations.find(dest=>!dest.reason).id);
      apply.onclick=()=>{try{onMission(select.value);}catch(e){error(article,e.message);}};
    }
  }
  $(article,"importBack").onclick=onBack;
}
