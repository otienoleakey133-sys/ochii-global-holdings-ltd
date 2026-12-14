/* OGH UNIVERSAL SEARCH — CURATED PUBLIC DISCLOSURE ONLY
 * This module deliberately does not query Supabase or internal OGH tables.
 * Only content explicitly included in this public-safe catalogue is searchable.
 */
(function(){
 "use strict";
 const form=document.getElementById("oghUniversalSearch");
 const input=document.getElementById("oghUniversalSearchInput");
 const panel=document.getElementById("oghUniversalSearchResults");
 if(!form||!input||!panel)return;
 const catalogue=[
  {title:"Ochii Global Holdings Ltd.",type:"Company profile",text:"Ochii Global Holdings Ltd. is a multi-sector holding company developing a group of businesses through strategic capital and innovation. The public information centre is the channel for approved corporate disclosures.",terms:"OGH company group profile holding company strategic capital innovation overview"},
  {title:"OGH performance reporting",type:"Performance disclosure",text:"No approved group performance report or public performance figures have been published in this information centre yet. Performance information will appear here only after formal review and authorisation for public release.",terms:"performance results financial performance revenue profit growth returns KPI metrics results"},
  {title:"Subsidiaries and business portfolio",type:"Corporate structure",text:"OGH's portfolio is organised through subsidiary businesses. Public descriptions and portfolio updates will be searchable here when they have been approved for release. Internal registers and unapproved operating information are not included.",terms:"subsidiary subsidiaries portfolio business sectors companies investments"},
  {title:"Stakeholder information",type:"Stakeholder access",text:"People interested in engaging with OGH may use the Stakeholder Portal to review the available participation process. An application or expression of interest does not guarantee acceptance, investment allocation or a commercial relationship.",terms:"stakeholder investor participation application investment partner"},
  {title:"Public announcements and releases",type:"Public information",text:"Only corporate announcements and documents deliberately approved for public release belong in this search catalogue. No unpublished announcement is disclosed through search.",terms:"announcements news releases public documents disclosure"},
  {title:"Privacy and information security",type:"Information protection",text:"This search is limited to approved public information. It does not search employee records, member identities, email addresses, account identifiers, administrator details, private applications, internal financial records or restricted governance material.",terms:"privacy security confidentiality personal data restricted private information"}
 ];
 const blocked=/\b(member\s*id|user\s*id|account\s*id|email\s*address|administrator details|admin details|password|api key|secret key|private key|employee record|salary|payroll|shareholder register|internal risk|control assessment|private application|confidential|auth token)\b/i;
 const norm=s=>String(s||"").normalize("NFKD").toLowerCase().replace(/[^a-z0-9\s]/g," ").replace(/\s+/g," ").trim();
 const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 function close(){panel.hidden=true;input.setAttribute("aria-expanded","false");}
 function show(items,query){
  if(!items.length){panel.innerHTML='<div class="ogh-search-empty">No approved public information matches “'+esc(query)+'”. Search covers approved public disclosures only.</div>';panel.hidden=false;input.setAttribute("aria-expanded","true");return;}
  panel.innerHTML='<div class="ogh-search-heading">Approved public information · '+items.length+' result(s)</div>'+items.map(x=>'<article class="ogh-search-result"><span>'+esc(x.type)+'</span><h4>'+esc(x.title)+'</h4><p>'+esc(x.text)+'</p></article>').join("")+'<div class="ogh-search-foot">Private and internal OGH records are excluded from this search.</div>';
  panel.hidden=false;input.setAttribute("aria-expanded","true");
 }
 function search(q){
  const query=norm(q);if(!query){close();return;}
  if(blocked.test(q)){panel.innerHTML='<div class="ogh-search-empty">This search is limited to approved public information. Private and internal records are not searchable here.</div>';panel.hidden=false;input.setAttribute("aria-expanded","true");return;}
  const terms=query.split(" ").filter(x=>x.length>1);
  const ranked=catalogue.map(item=>{
   const hay=norm(item.title+" "+item.type+" "+item.text+" "+item.terms);
   const score=terms.reduce((n,t)=>n+(hay.includes(t)?1:0),0);
   return {item,score};
  }).filter(x=>x.score>0).sort((a,b)=>b.score-a.score).slice(0,6).map(x=>x.item);
  show(ranked,q);
 }
 form.addEventListener("submit",e=>{e.preventDefault();search(input.value);});
 input.addEventListener("input",()=>{if(input.value.trim().length>=2)search(input.value);else close();});
 input.addEventListener("keydown",e=>{if(e.key==="Escape"){input.value="";close();}});
 document.addEventListener("click",e=>{if(!form.contains(e.target))close();});
 const style=document.createElement("style");
 style.textContent='.sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}.top-actions{display:flex;align-items:center;gap:9px;flex-wrap:nowrap}.ogh-universal-search{position:relative;display:flex;align-items:center;gap:5px;min-width:210px;max-width:310px}.ogh-universal-search input{width:100%;min-width:0;height:36px;padding:8px 10px;border:1px solid rgba(216,180,106,.38);border-radius:8px;background:#091625;color:#f2f5fa;font-size:11px;outline:none}.ogh-universal-search input:focus{border-color:#d8b46a;box-shadow:0 0 0 2px rgba(216,180,106,.13)}.ogh-universal-search button{height:36px;padding:0 10px;border:1px solid rgba(216,180,106,.4);border-radius:8px;background:#14243a;color:#f0d79e;font-size:10px;font-weight:700}.ogh-search-results{position:absolute;right:0;top:calc(100% + 8px);z-index:1000;width:min(430px,calc(100vw - 24px));max-height:min(65vh,520px);overflow:auto;padding:10px;border:1px solid rgba(216,180,106,.38);border-radius:11px;background:#0b192a;box-shadow:0 16px 45px rgba(0,0,0,.5)}.ogh-search-results[hidden]{display:none}.ogh-search-heading,.ogh-search-foot{padding:7px 8px;color:#d8b46a;font-size:9px;line-height:1.5}.ogh-search-foot{color:#8fa1b8;border-top:1px solid rgba(255,255,255,.08);margin-top:6px}.ogh-search-result{padding:10px 8px;border-bottom:1px solid rgba(255,255,255,.08)}.ogh-search-result:last-of-type{border-bottom:0}.ogh-search-result>span{color:#d8b46a;font-size:9px}.ogh-search-result h4{margin:4px 0;color:#f2f5fa;font-size:12px}.ogh-search-result p,.ogh-search-empty{margin:4px 0;color:#c3cfdd;font-size:10px;line-height:1.65}.ogh-search-empty{padding:12px}@media(max-width:760px){.topbar{padding:9px 12px;gap:8px}.top-actions{gap:5px}.ogh-universal-search{min-width:0;width:min(36vw,190px)}.ogh-universal-search input{font-size:10px;padding:7px 8px}.ogh-universal-search button{padding:0 7px;font-size:9px}.top-actions .connection{display:none}}@media(max-width:430px){.topbar{align-items:flex-start}.top-brand{gap:7px}.top-brand strong{font-size:10px}.top-brand small{font-size:8px}.top-actions{flex-wrap:wrap;justify-content:flex-end}.ogh-universal-search{order:0;width:100%;max-width:100%;min-width:130px}.top-actions .ochii-ai-launch,.top-actions #logoutButton{font-size:9px;padding:7px 8px}}';
 document.head.appendChild(style);
})();