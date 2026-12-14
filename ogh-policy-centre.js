/* OGH POLICY & EVIDENCE CENTRE — READ-ONLY LIVE INTEGRATION */
(function(){
 "use strict";
 const ID="oghPolicyEvidenceCentre", TABLES=["ogh_corporate_policies","ogh_policy_versions","ogh_policy_approvals","ogh_policy_applicability","ogh_policy_control_links","ogh_policy_documents","ogh_policy_distributions","ogh_policy_acknowledgements"];
 let data={},busy=false,loaded=false;
 const $=id=>document.getElementById(id);
 const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const fmt=v=>v?new Date(v).toLocaleDateString(undefined,{year:"numeric",month:"short",day:"numeric"}):"Not recorded";
 const empty='<div class="oph-empty">No records are currently registered in this area.</div>';
 function mount(){
  const host=$("oghPolicyWorkspace");if(!host||$(ID))return;
  const s=document.createElement("section");s.id=ID;s.className="content-panel";
  s.innerHTML=[
   '<style>',
   '#'+ID+'{margin:18px 0;padding:0;border:0;background:transparent;color:var(--text)}',
   '#'+ID+' .oph-hero{padding:17px;border:1px solid rgba(216,180,106,.35);border-radius:13px;background:linear-gradient(135deg,#10253c,#07111f);margin-bottom:13px}',
   '#'+ID+' .oph-head{display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap}',
   '#'+ID+' .oph-kicker{font-size:10px;letter-spacing:1.5px;color:var(--gold);font-weight:800}',
   '#'+ID+' h2{margin:7px 0;font-size:23px}#'+ID+' p{color:var(--muted);font-size:11px;line-height:1.65}',
   '#'+ID+' .oph-lock{padding:10px 12px;border-left:3px solid var(--gold);background:rgba(216,180,106,.07);color:#dce5ef;font-size:11px;line-height:1.6;margin-top:12px}',
   '#'+ID+' button{border:1px solid rgba(216,180,106,.35);border-radius:8px;padding:9px 12px;background:#14243a;color:#e8eef6;font-size:11px;font-weight:700}',
   '#'+ID+' button.active{background:linear-gradient(100deg,#765a2d,#b18a49);color:#111827}',
   '#'+ID+' .oph-kpis{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:9px;margin:12px 0}',
   '#'+ID+' .oph-kpi,#'+ID+' .oph-card{padding:13px;border:1px solid var(--border);border-radius:10px;background:rgba(16,30,48,.82);min-width:0}',
   '#'+ID+' .oph-kpi strong{display:block;color:#fff;font-size:20px;margin-bottom:4px}#'+ID+' .oph-kpi span{font-size:10px;color:var(--muted)}',
   '#'+ID+' .oph-tabs{display:flex;gap:7px;overflow-x:auto;padding:3px 0 10px;margin:8px 0}',
   '#'+ID+' .oph-panel{display:none}#'+ID+' .oph-panel.active{display:block}',
   '#'+ID+' .oph-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}',
   '#'+ID+' .oph-card h3{margin:0 0 8px;color:var(--gold);font-size:13px}#'+ID+' .oph-card h4{margin:0 0 6px;color:#f2f5fa;font-size:12px}',
   '#'+ID+' .oph-pill{display:inline-block;padding:5px 8px;border:1px solid rgba(216,180,106,.3);border-radius:20px;color:#e7c77f;font-size:9px;text-transform:capitalize}',
   '#'+ID+' .oph-table{overflow-x:auto}#'+ID+' table{width:100%;min-width:580px;border-collapse:collapse;font-size:10px}',
   '#'+ID+' th,#'+ID+' td{padding:9px 8px;border-bottom:1px solid var(--border);text-align:left;vertical-align:top;color:#dce5ef}#'+ID+' th{color:var(--gold);text-transform:uppercase}',
   '#'+ID+' .oph-empty{padding:18px;text-align:center;border:1px dashed rgba(216,180,106,.25);border-radius:10px;color:var(--muted);font-size:11px}',
   '#'+ID+' .oph-status{font-size:11px;color:var(--muted);margin:10px 0}',
   '@media(max-width:650px){#'+ID+' .oph-kpis{grid-template-columns:repeat(2,minmax(0,1fr))}#'+ID+' .oph-grid{grid-template-columns:1fr}}',
   '</style>',
   '<div class="section-heading"><h2>Policy &amp; Evidence Management</h2><span>F1_POLICY · CORPORATE ASSURANCE</span></div>',
   '<div class="oph-hero"><div class="oph-head"><div><div class="oph-kicker">OGH CORPORATE POLICY OFFICE</div><h2>Policy &amp; Evidence Centre</h2><p>Controlled policy records, version history, approvals, evidence, distribution and acknowledgement.</p></div><button id="ophRefresh" type="button">Refresh registers</button></div>',
   '<div class="oph-lock"><strong>Controlled integration mode.</strong> This first interface release reads the live OGH registers. Record creation, approval, publication, distribution and upload actions remain disabled until their workflows are separately tested and authorised. No business records are fabricated.</div></div>',
   '<div class="oph-kpis"><div class="oph-kpi"><strong id="ophKpiPolicies">—</strong><span>Policy records</span></div><div class="oph-kpi"><strong id="ophKpiVersions">—</strong><span>Policy versions</span></div><div class="oph-kpi"><strong id="ophKpiApprovals">—</strong><span>Pending approvals</span></div><div class="oph-kpi"><strong id="ophKpiAcks">—</strong><span>Pending acknowledgements</span></div></div>',
   '<div class="oph-tabs"><button class="active" data-oph-tab="overview">Overview</button><button data-oph-tab="register">Policy register</button><button data-oph-tab="approvals">Approval centre</button><button data-oph-tab="evidence">Evidence vault</button><button data-oph-tab="distribution">Distribution</button><button data-oph-tab="compliance">Compliance monitor</button></div>',
   '<div class="oph-status" id="ophStatus">Waiting for an authenticated CEO session.</div>',
   '<section class="oph-panel active" data-oph-panel="overview"><div class="oph-grid" id="ophOverview"></div></section>',
   '<section class="oph-panel" data-oph-panel="register" id="ophRegister"></section>',
   '<section class="oph-panel" data-oph-panel="approvals" id="ophApprovals"></section>',
   '<section class="oph-panel" data-oph-panel="evidence" id="ophEvidence"></section>',
   '<section class="oph-panel" data-oph-panel="distribution" id="ophDistribution"></section>',
   '<section class="oph-panel" data-oph-panel="compliance" id="ophCompliance"></section>'
  ].join("");
  host.appendChild(s);
  s.addEventListener("click",async e=>{
   const t=e.target.closest("[data-oph-tab]");if(t){s.querySelectorAll("[data-oph-tab]").forEach(b=>b.classList.toggle("active",b===t));s.querySelectorAll("[data-oph-panel]").forEach(p=>p.classList.toggle("active",p.dataset.ophPanel===t.dataset.ophTab));return;}
   const b=e.target.closest("[data-oph-doc]");if(b)await openDocument(b.dataset.ophDoc,b);
  });
  $("ophRefresh").addEventListener("click",load);
 }
 function list(id,arr,fn){$(id).innerHTML=arr.length?arr.map(fn).join(""):empty;}
 function render(){
  const d=data,pol=d.ogh_corporate_policies||[],ver=d.ogh_policy_versions||[],ap=d.ogh_policy_approvals||[],docs=d.ogh_policy_documents||[],dist=d.ogh_policy_distributions||[],ack=d.ogh_policy_acknowledgements||[],app=d.ogh_policy_applicability||[],links=d.ogh_policy_control_links||[];
  const byP=Object.fromEntries(pol.map(x=>[x.id,x])),byV=Object.fromEntries(ver.map(x=>[x.id,x]));
  $("ophKpiPolicies").textContent=pol.length;$("ophKpiVersions").textContent=ver.length;$("ophKpiApprovals").textContent=ap.filter(x=>x.decision==="pending").length;$("ophKpiAcks").textContent=ack.filter(x=>x.acknowledgement_status==="pending").length;
  const card=(h,p)=>'<article class="oph-card"><h3>'+h+'</h3>'+p+'</article>';
  $("ophOverview").innerHTML=[
   card("Policy lifecycle",'<p>'+pol.length+' policies · '+ver.length+' controlled versions.</p><p>Published: '+ver.filter(x=>x.status==="published").length+' · Draft: '+ver.filter(x=>x.status==="draft").length+'.</p>'),
   card("Approval governance",'<p>'+ap.filter(x=>x.decision==="pending").length+' approval decisions pending.</p><p>'+ap.filter(x=>x.decision==="approved").length+' approvals recorded.</p>'),
   card("Evidence integrity",'<p>'+docs.length+' document records in the private policy vault.</p><p>Private storage access is governed by Supabase Storage policies.</p>'),
   card("Distribution assurance",'<p>'+dist.length+' distributions · '+ack.filter(x=>x.acknowledgement_status==="acknowledged").length+' acknowledged · '+ack.filter(x=>x.acknowledgement_status==="pending").length+' pending.</p>'),
   card("Applicability and control links",'<p>'+app.length+' subsidiary applicability records.</p><p>'+links.length+' policy-risk/control links.</p>'),
   card("Data integrity",'<p>Data is read under the authenticated session and current Supabase RLS policies. Empty registers remain empty; compliance is not inferred.</p>')
  ].join("");
  list("ophRegister",pol,p=>{
   const vv=ver.filter(v=>v.policy_id===p.id).sort((a,b)=>String(b.created_at).localeCompare(String(a.created_at)));
   return '<article class="oph-card" style="margin:9px 0"><div class="oph-head"><div><h4>'+esc(p.policy_code)+' · '+esc(p.title)+'</h4><p>'+esc(p.category)+' · Owner: '+esc(p.policy_owner||"Not assigned")+'</p></div><span class="oph-pill">'+esc(p.status)+'</span></div><p>'+esc(p.purpose||"No purpose statement recorded.")+'</p><p>Review due: '+esc(fmt(p.review_due_date))+' · Versions: '+vv.length+'</p>'+(vv.length?'<div class="oph-table"><table><thead><tr><th>Version</th><th>Title</th><th>Status</th><th>Effective</th><th>Review due</th><th>Change summary</th></tr></thead><tbody>'+vv.map(v=>'<tr><td>'+esc(v.version_label)+'</td><td>'+esc(v.document_title)+'</td><td>'+esc(v.status)+'</td><td>'+esc(fmt(v.effective_date))+'</td><td>'+esc(fmt(v.review_due_date))+'</td><td>'+esc(v.change_summary)+'</td></tr>').join("")+'</tbody></table></div>':'<p>No controlled version snapshot is registered.</p>')+'</article>';
  });
  list("ophApprovals",ap,x=>{const v=byV[x.policy_version_id],p=v&&byP[v.policy_id];return '<article class="oph-card" style="margin:9px 0"><div class="oph-head"><div><h4>'+esc(p?.policy_code||"Policy")+' · '+esc(v?.document_title||"Version")+'</h4><p>Version '+esc(v?.version_label||"—")+' · '+esc(x.approval_stage)+'</p></div><span class="oph-pill">'+esc(x.decision)+'</span></div><p>Approver: '+esc(x.approver_user_id||"Not assigned")+' · '+esc(fmt(x.decision_at))+'</p><p>'+esc(x.decision_notes||"No decision note recorded.")+'</p></article>';});
  list("ophEvidence",docs,x=>{const v=byV[x.policy_version_id],p=v&&byP[v.policy_id];return '<article class="oph-card" style="margin:9px 0"><h4>'+esc(x.file_name)+'</h4><p>'+esc(p?.policy_code||"Policy")+' · v'+esc(v?.version_label||"—")+' · '+esc(x.document_category)+'</p><p>'+esc(x.content_type)+' · '+Math.round(Number(x.byte_size||0)/1024)+' KB · '+esc(fmt(x.uploaded_at))+'</p><button type="button" data-oph-doc="'+esc(x.storage_path)+'">Open securely</button></article>';});
  list("ophDistribution",dist,x=>{const v=byV[x.policy_version_id],p=v&&byP[v.policy_id];return '<article class="oph-card" style="margin:9px 0"><div class="oph-head"><div><h4>'+esc(p?.policy_code||"Policy")+' · '+esc(v?.document_title||"Version")+'</h4><p>Recipient: '+esc(x.recipient_user_id)+'</p></div><span class="oph-pill">'+esc(x.distribution_status)+'</span></div><p>Channel: '+esc(x.delivery_channel)+' · Sent: '+esc(fmt(x.sent_at))+' · Due: '+esc(fmt(x.acknowledgement_due_date))+'</p></article>';});
  const now=new Date(),overdue=ack.filter(a=>a.acknowledgement_status==="pending"&&dist.some(d=>d.id===a.distribution_id&&d.acknowledgement_due_date&&new Date(d.acknowledgement_due_date+"T23:59:59")<now));
  const counts={};ack.forEach(a=>counts[a.acknowledgement_status]=(counts[a.acknowledgement_status]||0)+1);
  $("ophCompliance").innerHTML='<div class="oph-grid">'+card("Acknowledgement status",Object.entries(counts).map(([k,v])=>'<p>'+esc(k)+': <strong>'+v+'</strong></p>').join("")||'<p>No acknowledgement records.</p>')+card("Overdue acknowledgements",'<p><strong>'+overdue.length+'</strong> pending acknowledgements are past their recorded due dates.</p>')+card("Applicability coverage",'<p>'+app.length+' subsidiary applicability records exist. No applicability is assumed without a record.</p>')+card("Control relationships",'<p>'+links.length+' policy-risk/control links are registered.</p>')+'</div>';
 }
 async function load(){
  if(busy)return;
  if(typeof activePortalRole==="undefined"||activePortalRole!=="ceo"||!client||!FIN_COMPANY){$("ophStatus").textContent="A verified CEO session is required.";return;}
  busy=true;$("ophRefresh").disabled=true;$("ophStatus").textContent="Reading policy and evidence registers under Supabase RLS…";
  const results=await Promise.all(TABLES.map(async t=>{const r=await client.from(t).select("*").eq("company_id",FIN_COMPANY).order(t==="ogh_policy_documents"?"uploaded_at":"created_at",{ascending:false}).limit(500);return {table:t,data:r.data||[],error:r.error};}));
  results.forEach(x=>data[x.table]=x.data);render();
  const failed=results.filter(x=>x.error);
  $("ophStatus").textContent=failed.length?"Partial load: "+failed.map(x=>x.table+" — "+x.error.message).join(" · "):"All policy and evidence registers loaded. "+results.reduce((n,x)=>n+x.data.length,0)+" records returned.";
  busy=false;loaded=true;$("ophRefresh").disabled=false;
 }
 async function openDocument(path,b){
  if(!client||!path)return;b.disabled=true;
  try{const r=await client.storage.from("ogh-policy-vault").createSignedUrl(path,120);if(r.error)throw r.error;window.open(r.data.signedUrl,"_blank","noopener,noreferrer");}
  catch(e){$("ophStatus").textContent="Secure document access unavailable: "+String(e.message||e);}
  finally{b.disabled=false;}
 }
 function activate(){if(typeof activePortalRole!=="undefined"&&activePortalRole==="ceo"&&client&&$("ceoOfficeView")?.classList.contains("active")){mount();if(!loaded)load();}}
 const original=window.openDashboardView;
 if(typeof original==="function")window.openDashboardView=function(){const r=original.apply(this,arguments);if(arguments[0]==="ceoOfficeView")setTimeout(activate,100);return r;};
 document.addEventListener("click",e=>{if(e.target.closest('[data-view="ceoOfficeView"]'))setTimeout(activate,150);});
 const view=$("ceoOfficeView");if(view)new MutationObserver(activate).observe(view,{attributes:true,attributeFilter:["class","hidden","style"]});
 document.addEventListener("DOMContentLoaded",activate);setTimeout(activate,500);
})();