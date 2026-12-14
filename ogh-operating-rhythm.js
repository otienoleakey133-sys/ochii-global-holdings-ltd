/* OGH OPERATING RHYTHM — EXISTING STRUCTURES, CONNECTED MANAGEMENT VIEW
 * CEO-only, read-only integration. Uses existing Supabase tables and RLS.
 * No schema changes, no sample data, no write handlers.
 */
(function(){
 "use strict";
 const ID="oghOperatingRhythm";
 const $=id=>document.getElementById(id);
 const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const nice=v=>String(v??"Not recorded").replace(/_/g," ");
 const date=v=>v?new Date(v).toLocaleDateString(undefined,{year:"numeric",month:"short",day:"numeric"}):"Not recorded";
 const EMPTY='<div class="oor-empty">No records are currently registered in this area.</div>';
 let rows={},busy=false,loaded=false;
 const TABLES=[
  ["subsidiaries","id,code,name,description,status","name"],
  ["departments","id,subsidiary_id,name,description,department_code,function_category,department_head,status,display_order,operating_mandate,core_responsibilities,key_outputs,performance_measures,reporting_relationship,delegated_authority,review_cycle,operating_charter_status","display_order"],
  ["ogh_subsidiary_operating_profiles","subsidiary_id,strategic_mandate,business_scope,operating_model,target_markets,key_functions,regulatory_considerations,reporting_relationship,operational_dependencies,operating_stage,updated_at","updated_at"],
  ["ogh_board_committees","id,subsidiary_id,committee_code,committee_name,mandate,status,approval_evidence_id","committee_name"],
  ["ogh_board_members","id,subsidiary_id,full_name,role_title,director_category,status,appointment_date,end_date,appointment_evidence_id","full_name"],
  ["ogh_board_positions","id,subsidiary_id,position_code,position_title,position_status,approval_status,board_member_id,appointment_evidence_id","position_title"],
  ["projects","id,subsidiary_id,department_id,project_name,description,status,start_date,target_date","project_name"],
  ["ogh_enterprise_risks","id,subsidiary_id,risk_code,title,category,inherent_score,residual_score,status,risk_owner,next_review_date","risk_code"],
  ["ogh_internal_controls","id,subsidiary_id,control_code,title,control_type,frequency,control_owner,implementation_status,last_tested_on,next_test_due","control_code"],
  ["ogh_control_assessments","id,subsidiary_id,control_id,assessment_date,outcome,findings,remediation_due_date","assessment_date"],
  ["ogh_corrective_actions","id,subsidiary_id,action_code,title,priority,status,target_date,assigned_to_user_id,verified_at","target_date"],
  ["ogh_workflow_events","id,subsidiary_id,entity_type,entity_id,event_type,previous_status,new_status,created_at","created_at"]
 ];
 function mount(){
  const host=$("oghStructureWorkspace");
  if(!host||$(ID))return;
  const section=document.createElement("section");section.id=ID;section.className="content-panel oor-shell";
  section.innerHTML=[
   '<style>',
   '#'+ID+'{margin:18px 0;padding:15px;border:1px solid rgba(216,180,106,.32);border-radius:13px;background:linear-gradient(145deg,rgba(16,30,48,.96),rgba(7,17,31,.96));color:var(--text)}',
   '#'+ID+' .oor-head{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap}',
   '#'+ID+' h3{margin:5px 0 7px;color:var(--gold);font-size:16px}#'+ID+' h4{margin:0 0 6px;color:#f2f5fa;font-size:12px}',
   '#'+ID+' p{margin:5px 0;color:var(--muted);font-size:11px;line-height:1.65}',
   '#'+ID+' .oor-kicker{font-size:9px;letter-spacing:1.5px;font-weight:800;color:var(--gold)}',
   '#'+ID+' .oor-note{margin:12px 0;padding:10px 12px;border-left:3px solid var(--gold);background:rgba(216,180,106,.07);font-size:10px;line-height:1.7;color:#dce5ef}',
   '#'+ID+' .oor-kpis{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin:12px 0}',
   '#'+ID+' .oor-kpi,#'+ID+' .oor-card{min-width:0;padding:11px;border:1px solid var(--border);border-radius:9px;background:rgba(255,255,255,.025)}',
   '#'+ID+' .oor-kpi strong{display:block;color:#fff;font-size:20px;margin-bottom:4px}#'+ID+' .oor-kpi span{color:var(--muted);font-size:9px}',
   '#'+ID+' .oor-tabs{display:flex;gap:6px;overflow-x:auto;padding:4px 0 10px}',
   '#'+ID+' button{flex:0 0 auto;padding:8px 10px;border:1px solid rgba(216,180,106,.3);border-radius:8px;background:#14243a;color:#e8eef6;font-size:10px;font-weight:700}',
   '#'+ID+' button.active{background:linear-gradient(100deg,#765a2d,#b18a49);color:#111827}',
   '#'+ID+' .oor-panel{display:none}#'+ID+' .oor-panel.active{display:block}',
   '#'+ID+' .oor-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}',
   '#'+ID+' .oor-list{display:grid;gap:8px}',
   '#'+ID+' .oor-row{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:flex-start}',
   '#'+ID+' .oor-pill{display:inline-block;padding:4px 7px;border:1px solid rgba(216,180,106,.3);border-radius:20px;color:#e7c77f;font-size:9px;text-transform:capitalize}',
   '#'+ID+' .oor-empty{padding:16px;text-align:center;border:1px dashed rgba(216,180,106,.25);border-radius:9px;color:var(--muted);font-size:10px}',
   '#'+ID+' .oor-flow{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}',
   '#'+ID+' .oor-step{padding:11px;border:1px solid var(--border);border-radius:9px;background:rgba(255,255,255,.025)}',
   '#'+ID+' .oor-step b{display:block;color:var(--gold);font-size:11px;margin-bottom:5px}',
   '#'+ID+' .oor-step span{color:var(--muted);font-size:10px;line-height:1.6}',
   '#'+ID+' .oor-actions{display:flex;gap:7px;flex-wrap:wrap;margin:10px 0}',
   '#'+ID+' .oor-table{overflow-x:auto}#'+ID+' table{width:100%;min-width:570px;border-collapse:collapse;font-size:10px}',
   '#'+ID+' th,#'+ID+' td{padding:8px;border-bottom:1px solid var(--border);text-align:left;vertical-align:top;color:#dce5ef}#'+ID+' th{color:var(--gold);text-transform:uppercase;font-size:9px}',
   '#'+ID+' .oor-status{margin:10px 0;color:var(--muted);font-size:10px;line-height:1.6}',
   '@media(max-width:650px){#'+ID+'{padding:11px}#'+ID+' .oor-kpis{grid-template-columns:repeat(2,minmax(0,1fr))}#'+ID+' .oor-grid,#'+ID+' .oor-flow{grid-template-columns:1fr}}',
   '</style>',
   '<div class="oor-head"><div><div class="oor-kicker">OGH MANAGEMENT OPERATING RHYTHM</div><h3>Existing Structures · Management Integration</h3><p>One management view connecting the registered subsidiaries, departments, governance, delivery, risk, controls and corrective-action process.</p></div><button id="oorRefresh" type="button">Refresh live registers</button></div>',
   '<div class="oor-note"><strong>Read-only management integration.</strong> This view organises existing records and highlights missing operational links. It does not appoint people, constitute committees, approve policies, create projects, or certify that a function is operating. Existing Supabase permissions remain authoritative.</div>',
   '<div class="oor-kpis"><div class="oor-kpi"><strong id="oorSubs">—</strong><span>Registered subsidiaries</span></div><div class="oor-kpi"><strong id="oorDepts">—</strong><span>Departments · active / all</span></div><div class="oor-kpi"><strong id="oorCommittees">—</strong><span>Committee records</span></div><div class="oor-kpi"><strong id="oorProjects">—</strong><span>Projects registered</span></div><div class="oor-kpi"><strong id="oorRisks">—</strong><span>Enterprise risks</span></div><div class="oor-kpi"><strong id="oorControls">—</strong><span>Internal controls</span></div><div class="oor-kpi"><strong id="oorActions">—</strong><span>Corrective actions</span></div><div class="oor-kpi"><strong id="oorEvents">—</strong><span>Workflow history events</span></div></div>',
   '<div class="oor-tabs"><button class="active" data-oor-tab="overview">Operating overview</button><button data-oor-tab="subsidiaries">Subsidiary operations</button><button data-oor-tab="departments">Departments</button><button data-oor-tab="governance">Governance</button><button data-oor-tab="delivery">Projects &amp; delivery</button><button data-oor-tab="assurance">Risk &amp; assurance</button><button data-oor-tab="activity">Management activity</button></div>',
   '<div class="oor-status" id="oorStatus">Waiting for a verified CEO session.</div>',
   '<section class="oor-panel active" data-oor-panel="overview"><div class="oor-flow"><div class="oor-step"><b>01 · Structure</b><span>Subsidiary mandates, operating profiles and department responsibilities.</span></div><div class="oor-step"><b>02 · Govern</b><span>Board positions, committee mandates, appointment evidence and approvals.</span></div><div class="oor-step"><b>03 · Plan</b><span>Projects linked to the responsible subsidiary and department.</span></div><div class="oor-step"><b>04 · Manage risk</b><span>Risk ownership, control design, testing and residual exposure.</span></div><div class="oor-step"><b>05 · Correct</b><span>Corrective actions, due dates, completion evidence and independent verification.</span></div><div class="oor-step"><b>06 · Oversee</b><span>Workflow history and management follow-up across the group.</span></div></div><div id="oorCoverage" class="oor-grid" style="margin-top:10px"></div><div class="oor-actions"><button type="button" data-oor-open="departments">Open department register</button><button type="button" data-oor-open="subsidiaries">Open subsidiary register</button><button type="button" data-oor-open="assurance">Open governance &amp; risk workspace</button></div></section>',
   '<section class="oor-panel" data-oor-panel="subsidiaries"><div id="oorSubsidiaryList" class="oor-list"></div></section>',
   '<section class="oor-panel" data-oor-panel="departments"><div id="oorDepartmentSummary" class="oor-grid"></div><div id="oorDepartmentList" class="oor-list" style="margin-top:9px"></div></section>',
   '<section class="oor-panel" data-oor-panel="governance"><div id="oorGovernance" class="oor-grid"></div></section>',
   '<section class="oor-panel" data-oor-panel="delivery"><div id="oorDelivery" class="oor-list"></div></section>',
   '<section class="oor-panel" data-oor-panel="assurance"><div id="oorAssurance" class="oor-grid"></div></section>',
   '<section class="oor-panel" data-oor-panel="activity"><div id="oorActivity" class="oor-list"></div></section>'
  ].join("");
  host.appendChild(section);
  section.addEventListener("click",e=>{
   const tab=e.target.closest("[data-oor-tab]");
   if(tab){section.querySelectorAll("[data-oor-tab]").forEach(b=>b.classList.toggle("active",b===tab));section.querySelectorAll("[data-oor-panel]").forEach(p=>p.classList.toggle("active",p.dataset.oorPanel===tab.dataset.oorTab));return;}
   const open=e.target.closest("[data-oor-open]");
   if(open){const target=open.dataset.oorOpen; if(target==="departments")document.querySelector('#oghStructureWorkspace [data-str-tab="departments"]')?.click();else if(target==="subsidiaries")document.querySelector('#oghStructureWorkspace [data-str-tab="subsidiaries"]')?.click();else{document.querySelector('[data-ceo-jump="oghPolicyWorkspace"]')?.click();}document.getElementById("oghPolicyWorkspace")?.scrollIntoView({behavior:"smooth",block:"start"});}
  });
  $("oorRefresh").addEventListener("click",load);
 }
 function card(title,body){return '<article class="oor-card"><h4>'+esc(title)+'</h4>'+body+'</article>';}
 function count(name){return (rows[name]||[]).length;}
 function render(){
  const subs=rows.subsidiaries||[],depts=rows.departments||[],profiles=rows.ogh_subsidiary_operating_profiles||[],comm=rows.ogh_board_committees||[],members=rows.ogh_board_members||[],positions=rows.ogh_board_positions||[],projects=rows.projects||[],risks=rows.ogh_enterprise_risks||[],controls=rows.ogh_internal_controls||[],tests=rows.ogh_control_assessments||[],actions=rows.ogh_corrective_actions||[],events=rows.ogh_workflow_events||[];
  const subName=id=>subs.find(s=>s.id===id)?.name||"Group level";
  const profileFor=id=>profiles.find(p=>p.subsidiary_id===id);
  const deptFor=id=>depts.filter(d=>d.subsidiary_id===id);
  $("oorSubs").textContent=subs.length;$("oorDepts").textContent=depts.filter(d=>d.status==="active").length+" / "+depts.length;$("oorCommittees").textContent=comm.length;$("oorProjects").textContent=projects.length;$("oorRisks").textContent=risks.length;$("oorControls").textContent=controls.length;$("oorActions").textContent=actions.length;$("oorEvents").textContent=events.length;
  const profMissing=subs.filter(s=>!profileFor(s.id)).length,unheaded=depts.filter(d=>!d.department_head).length,unlinked=projects.filter(p=>!p.department_id).length;
  $("oorCoverage").innerHTML=[
   card("Subsidiary operating profiles","<p>"+profiles.length+" profiles recorded across "+subs.length+" registered subsidiaries; "+profMissing+" subsidiaries have no profile.</p>"),
   card("Department accountability","<p>"+depts.length+" registered departments; "+unheaded+" have no department-head user assigned. No individual has been inferred.</p>"),
   card("Governance constitution","<p>"+comm.length+" committee records · "+members.length+" board-member records · "+positions.length+" board-position records. A committee record alone does not prove appointment or constitution.</p>"),
   card("Delivery linkage","<p>"+projects.length+" project records; "+unlinked+" projects have no department link. No delivery status is inferred where no project exists.</p>"),
   card("Assurance pipeline","<p>"+risks.length+" risks · "+controls.length+" controls · "+tests.length+" control assessments · "+actions.length+" corrective actions.</p>"),
   card("Management traceability","<p>"+events.length+" workflow history events are available for management review. Events are history, not proof of current operational performance.</p>")
  ].join("");
  $("oorSubsidiaryList").innerHTML=subs.length?subs.map(s=>{const p=profileFor(s.id),ds=deptFor(s.id),cs=comm.filter(c=>c.subsidiary_id===s.id),rs=risks.filter(x=>x.subsidiary_id===s.id),ps=projects.filter(x=>x.subsidiary_id===s.id);return '<article class="oor-card"><div class="oor-row"><div><h4>'+esc(s.name)+'</h4><p>'+esc(s.code)+' · Registry: '+esc(s.status)+'</p></div><span class="oor-pill">'+esc(p?nice(p.operating_stage):"Profile missing")+'</span></div><p>'+esc(s.description||"No description recorded.")+'</p><p><strong>Operating links:</strong> '+ds.length+' departments · '+cs.length+' committees · '+rs.length+' risks · '+ps.length+' projects.</p><p><strong>Mandate:</strong> '+esc(p?.strategic_mandate||"Not recorded")+'</p></article>';}).join(""):EMPTY;
  const cats={};depts.forEach(d=>{const k=nice(d.function_category||"not classified");cats[k]=(cats[k]||0)+1;});
  $("oorDepartmentSummary").innerHTML=Object.entries(cats).sort((a,b)=>a[0].localeCompare(b[0])).map(([k,v])=>card(k,"<p>"+v+" registered department(s).</p>")).join("")||EMPTY;
  $("oorDepartmentList").innerHTML=depts.length?depts.map(d=>{const fields=[d.operating_mandate,d.core_responsibilities,d.key_outputs,d.performance_measures,d.reporting_relationship,d.delegated_authority,d.review_cycle];const labels=["Mandate","Core responsibilities","Key outputs","Performance measures","Reporting relationship","Delegated authority","Review cycle"];const defined=fields.filter(v=>String(v||"").trim()).length;return '<article class="oor-card"><div class="oor-row"><div><h4>'+esc(d.name)+'</h4><p>'+esc(subName(d.subsidiary_id))+' · '+esc(d.department_code||"No code")+'</p></div><span class="oor-pill">'+esc(nice(d.operating_charter_status||"not_defined"))+'</span></div><p>Function: '+esc(nice(d.function_category||"not classified"))+' · Head assignment: '+(d.department_head?"User assigned":"Not assigned")+'</p><p>Existing description: '+esc(d.description||"No department description recorded.")+'</p><p><strong>Operating charter completeness:</strong> '+defined+' / 7 elements recorded.</p>'+labels.map((label,i)=>'<p><strong>'+label+':</strong> '+esc(fields[i]||"Not yet defined")+'</p>').join("")+'</article>';}).join(""):EMPTY;
  $("oorGovernance").innerHTML=[
   card("Committee register","<p>"+comm.length+" committee records across group and subsidiaries.</p><p>Committee statuses: "+esc(Object.entries(comm.reduce((a,x)=>(a[x.status]=(a[x.status]||0)+1,a),{})).map(x=>x[0]+": "+x[1]).join(" · ")||"No status data")+"</p>"),
   card("Board membership","<p>"+members.length+" board-member records. Active member records: "+members.filter(x=>x.status==="active").length+".</p>"),
   card("Board positions","<p>"+positions.length+" positions recorded; "+positions.filter(x=>x.board_member_id).length+" linked to a member record.</p>"),
   card("Evidence & authority","<p>"+comm.filter(x=>!x.approval_evidence_id).length+" committee records have no approval-evidence reference. "+members.filter(x=>!x.appointment_evidence_id).length+" member records have no appointment-evidence reference.</p><p>Evidence references and status must be verified before any authority is treated as effective.</p>")
  ].join("");
  $("oorDelivery").innerHTML=projects.length?projects.map(p=>'<article class="oor-card"><div class="oor-row"><div><h4>'+esc(p.project_name)+'</h4><p>'+esc(subName(p.subsidiary_id))+' · '+esc(depts.find(d=>d.id===p.department_id)?.name||"Department not linked")+'</p></div><span class="oor-pill">'+esc(p.status)+'</span></div><p>'+esc(p.description||"No project description recorded.")+'</p><p>Start: '+esc(date(p.start_date))+' · Target: '+esc(date(p.target_date))+'</p></article>').join(""):EMPTY;
  $("oorAssurance").innerHTML=[
   card("Enterprise risk","<p>"+risks.length+" risk records. "+risks.filter(x=>!x.risk_owner).length+" without a recorded owner. "+risks.filter(x=>x.next_review_date&&new Date(x.next_review_date)<new Date()).length+" past their recorded review date.</p>"),
   card("Internal controls","<p>"+controls.length+" controls. "+controls.filter(x=>!x.control_owner).length+" without a recorded owner. "+controls.filter(x=>x.next_test_due&&new Date(x.next_test_due)<new Date()).length+" past next test date.</p>"),
   card("Control testing","<p>"+tests.length+" control assessments. Outcomes: "+esc(Object.entries(tests.reduce((a,x)=>(a[x.outcome]=(a[x.outcome]||0)+1,a),{})).map(x=>x[0]+": "+x[1]).join(" · ")||"No test outcomes recorded")+"</p>"),
   card("Corrective actions","<p>"+actions.length+" actions. "+actions.filter(x=>!x.assigned_to_user_id).length+" unassigned. "+actions.filter(x=>x.target_date&&new Date(x.target_date)<new Date()&&!["completed","verified","closed"].includes(x.status)).length+" overdue by target date.</p><p>Verified closures: "+actions.filter(x=>!!x.verified_at).length+".</p>")
  ].join("");
  $("oorActivity").innerHTML=events.length?events.slice().sort((a,b)=>String(b.created_at).localeCompare(String(a.created_at))).slice(0,30).map(x=>'<article class="oor-card"><div class="oor-row"><h4>'+esc(nice(x.entity_type))+' · '+esc(nice(x.event_type))+'</h4><span class="oor-pill">'+esc(date(x.created_at))+'</span></div><p>'+esc(subName(x.subsidiary_id))+' · '+esc(x.previous_status?nice(x.previous_status)+" → ":"")+esc(nice(x.new_status||"Event recorded"))+'</p></article>').join(""):EMPTY;
 }
 async function load(){
  if(busy)return;
  if(typeof activePortalRole==="undefined"||activePortalRole!=="ceo"||!client||!FIN_COMPANY){$("oorStatus").textContent="A verified CEO session is required.";return;}
  busy=true;$("oorRefresh").disabled=true;$("oorStatus").textContent="Reading existing management registers under Supabase RLS…";
  const results=await Promise.all(TABLES.map(async item=>{const name=item[0],cols=item[1],order=item[2];let q=client.from(name).select(cols).eq("company_id",FIN_COMPANY);if(order)q=q.order(order,{ascending:name==="departments"||name==="subsidiaries"});if(name==="ogh_workflow_events")q=q.limit(250);if(name==="ogh_control_assessments")q=q.limit(250);const r=await q;return {name,data:r.data||[],error:r.error};}));
  results.forEach(r=>rows[r.name]=r.data);
  render();
  const failed=results.filter(r=>r.error);
  $("oorStatus").textContent=failed.length?"Partial read: "+failed.map(r=>r.name+" — "+r.error.message).join(" · "):"All "+TABLES.length+" existing registers loaded successfully. "+results.reduce((n,r)=>n+r.data.length,0)+" records read. No records were changed.";
  busy=false;loaded=true;$("oorRefresh").disabled=false;
 }
 function activate(){
  const host=$("oghStructureWorkspace");
  if(typeof activePortalRole==="undefined"||activePortalRole!=="ceo"||!client||!host||!$("ceoOfficeView")?.classList.contains("active"))return;
  mount();if(!loaded)load();
 }
 const original=window.openDashboardView;
 if(typeof original==="function")window.openDashboardView=function(){const result=original.apply(this,arguments);if(arguments[0]==="ceoOfficeView")setTimeout(activate,160);return result;};
 document.addEventListener("click",e=>{if(e.target.closest('[data-ceo-jump="oghStructureWorkspace"]'))setTimeout(activate,180);});
 const host=$("oghStructureWorkspace");if(host&&typeof MutationObserver!=="undefined")new MutationObserver(activate).observe(host,{attributes:true,attributeFilter:["class","hidden","style"]});
 document.addEventListener("DOMContentLoaded",activate);setTimeout(activate,700);
})();