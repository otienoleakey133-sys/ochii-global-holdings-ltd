/* OGH DUTY REVIEW DECISION HISTORY
 * Read-only audit presentation. The database writes immutable decision rows
 * from the duty status-transition trigger; this module cannot create or edit them.
 */
(function(){
  "use strict";
  const ROOT="oghDutyApprovalCentre";
  const PANEL="odaDecisionHistory";
  const $=id=>document.getElementById(id);
  const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const fmt=v=>{if(!v)return"Time not recorded";const d=new Date(v);return Number.isNaN(d.getTime())?"Time unavailable":d.toLocaleString(undefined,{dateStyle:"medium",timeStyle:"short"});};
  const label=v=>String(v||"").replace(/_/g," ").replace(/\b\w/g,c=>c.toUpperCase());
  let running=false,loadedFor=null;

  function mount(){
    const root=$(ROOT);
    if(!root||$(PANEL))return;
    const panel=document.createElement("section");
    panel.id=PANEL;
    panel.className="oda-panel";
    panel.style.marginTop="10px";
    panel.innerHTML='<h4>5 · Review decision history</h4><p>Immutable record of every formal approval, return or rejection. Access follows the HR audit permission boundary.</p><div class="oda-list" id="odaDecisionRows"><div class="oda-empty">Loading review decisions…</div></div><p id="odaDecisionStatus" style="font-size:10px;color:#91a5bd;margin-top:9px">Decision history is read-only.</p>';
    root.appendChild(panel);
  }

  async function load(force){
    if(running||typeof client==="undefined"||!client)return;
    const root=$(ROOT);
    if(!root)return;
    mount();
    running=true;
    try{
      const auth=await client.auth.getUser();
      const user=auth.data?.user;
      if(auth.error||!user)throw new Error("Sign-in required.");
      if(!force&&loadedFor===user.id)return;
      const result=await client.from("hr_employee_duty_reviews")
        .select("id,duty_id,employee_id,previous_status,resulting_status,decision,decision_reason,reviewer_id,decided_at")
        .order("decided_at",{ascending:false}).limit(300);
      if(result.error)throw result.error;
      const rows=result.data||[];
      const employeeIds=[...new Set(rows.map(r=>r.employee_id).filter(Boolean))];
      const dutyIds=[...new Set(rows.map(r=>r.duty_id).filter(Boolean))];
      let employees=[],duties=[];
      if(employeeIds.length){
        const e=await client.from("hr_employees").select("id,preferred_name,legal_full_name").in("id",employeeIds);
        if(!e.error)employees=e.data||[];
      }
      if(dutyIds.length){
        const d=await client.from("hr_employee_duties").select("id,duty_title").in("id",dutyIds);
        if(!d.error)duties=d.data||[];
      }
      const em=new Map(employees.map(x=>[x.id,x]));
      const dm=new Map(duties.map(x=>[x.id,x]));
      const host=$("odaDecisionRows");
      if(!rows.length){
        host.innerHTML='<div class="oda-empty">No formal duty review decisions have been recorded. This is expected while the duty workflow has no live assignments.</div>';
      }else{
        host.innerHTML=rows.map(r=>{
          const e=em.get(r.employee_id),d=dm.get(r.duty_id);
          const person=e?(e.preferred_name||e.legal_full_name||"Employee"):"Employee record not visible";
          const outcome=r.decision==="approved"?"Approved":r.decision==="rejected"?"Rejected":"Returned for revision";
          return '<article class="oda-row"><strong>'+esc(d?.duty_title||"Duty assignment")+'</strong><span>Employee: '+esc(person)+'</span><div class="oda-pills"><span class="oda-pill">'+esc(outcome)+'</span><span class="oda-pill">'+esc(label(r.previous_status))+' → '+esc(label(r.resulting_status))+'</span><span class="oda-pill">Reviewer identity recorded</span></div><p><strong>Decision rationale:</strong> '+esc(r.decision_reason)+'</p><p>Decision recorded: '+esc(fmt(r.decided_at))+'</p></article>';
        }).join("");
      }
      const status=$("odaDecisionStatus");
      if(status)status.textContent=rows.length+" decision record(s) visible under this account's HR audit permissions. Reviewer identifiers are not displayed in this interface.";
      loadedFor=user.id;
    }catch(error){
      const host=$("odaDecisionRows");
      if(host)host.innerHTML='<div class="oda-empty">Decision history is not available to this account, or the audit query could not be completed. No records were changed.</div>';
      const status=$("odaDecisionStatus");
      if(status)status.textContent=String(error?.message||"Access unavailable.");
      console.info("OGH duty decision history:",error?.message||error);
    }finally{running=false;}
  }

  function activate(){
    const root=$(ROOT);
    if(!root)return;
    mount();
    load(false);
  }
  const observer=new MutationObserver(activate);
  observer.observe(document.documentElement,{childList:true,subtree:true});
  document.addEventListener("click",e=>{
    if(e.target.closest("#odaRefresh"))window.setTimeout(()=>load(true),350);
  });
  window.setTimeout(activate,1400);
})();
