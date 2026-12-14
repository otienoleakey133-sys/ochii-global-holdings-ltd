/* OGH DUTY ASSIGNMENT & INDEPENDENT APPROVAL CENTRE
 * Read-only management release. All write actions remain locked by the global
 * OGH production workflow switch. Supabase RLS and database approval guards
 * remain authoritative; this module never creates or changes HR records.
 */
(function () {
  "use strict";
  const ROOT = "oghDutyApprovalCentre";
  const COMPANY_ID = "6b643edf-ec87-49ef-aa30-07b698df8b95";
  const $ = id => document.getElementById(id);
  const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
  }[c]));
  const title = value => String(value || "not recorded").replace(/_/g," ").replace(/\b\w/g,c=>c.toUpperCase());
  const date = value => {
    if (!value) return "Not set";
    const d = new Date(String(value).slice(0,10)+"T00:00:00");
    return Number.isNaN(d.getTime()) ? "Date unavailable" : d.toLocaleDateString(undefined,{year:"numeric",month:"short",day:"numeric"});
  };
  let busy = false;
  let lastUser = null;

  function mount() {
    const host = $("hrView");
    if (!host || $(ROOT)) return;
    const root = document.createElement("section");
    root.id = ROOT;
    root.className = "content-panel";
    root.innerHTML = `
      <style>
        #${ROOT}{margin:14px 0;padding:17px;border:1px solid rgba(216,180,106,.32);border-radius:14px;background:linear-gradient(145deg,#152a43,#0a1727);color:#eef3fa}
        #${ROOT} .oda-head{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap}
        #${ROOT} .oda-kicker{font-size:10px;letter-spacing:1.45px;color:#e6c77f;font-weight:800}
        #${ROOT} h3{font-size:17px;color:#f3f6fb;margin:5px 0}
        #${ROOT} h4{font-size:13px;color:#e8c77f;margin:0 0 10px}
        #${ROOT} p{font-size:12px;line-height:1.6;color:#bdcada}
        #${ROOT} .oda-lock{padding:12px 14px;margin:12px 0;border:1px solid rgba(216,180,106,.38);border-radius:10px;background:rgba(216,180,106,.08);color:#ead8ad;font-size:12px;line-height:1.65}
        #${ROOT} .oda-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:9px;margin:12px 0}
        #${ROOT} .oda-metric,#${ROOT} .oda-panel{padding:13px;border:1px solid rgba(255,255,255,.09);border-radius:10px;background:rgba(255,255,255,.025);min-width:0}
        #${ROOT} .oda-number{font-size:22px;font-weight:800;color:#f3d58e}
        #${ROOT} .oda-label{font-size:10px;color:#b8c7d9;text-transform:uppercase;letter-spacing:.45px}
        #${ROOT} .oda-columns{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:10px}
        #${ROOT} .oda-list{display:grid;gap:8px}
        #${ROOT} .oda-row{padding:11px;border:1px solid rgba(255,255,255,.08);border-radius:9px;background:rgba(7,20,35,.38)}
        #${ROOT} .oda-row strong{display:block;color:#f0f4fa;font-size:12px;margin-bottom:4px}
        #${ROOT} .oda-row p,#${ROOT} .oda-row span{font-size:11px;color:#b9c7d8}
        #${ROOT} .oda-pills{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0}
        #${ROOT} .oda-pill{font-size:10px;padding:3px 7px;border-radius:20px;border:1px solid rgba(216,180,106,.3);color:#e8ca88}
        #${ROOT} .oda-empty{padding:12px;border:1px dashed rgba(216,180,106,.24);border-radius:9px;color:#b8c7d9;font-size:11px;line-height:1.6}
        #${ROOT} .oda-refresh{border:1px solid rgba(216,180,106,.45);background:rgba(216,180,106,.1);color:#f0d69d;border-radius:8px;padding:8px 11px;font-size:11px;font-weight:700}
        #${ROOT} .oda-form{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}
        #${ROOT} label{display:grid;gap:5px;color:#c8d4e2;font-size:10px;font-weight:700}
        #${ROOT} input,#${ROOT} select,#${ROOT} textarea{width:100%;padding:9px;border:1px solid rgba(255,255,255,.12);border-radius:7px;background:#0a192a;color:#d9e2ed;font:inherit;font-size:11px}
        #${ROOT} textarea{min-height:65px;resize:vertical}
        #${ROOT} input:disabled,#${ROOT} select:disabled,#${ROOT} textarea:disabled{opacity:.78}
        #${ROOT} .oda-wide{grid-column:1/-1}
        #${ROOT} .oda-locked-button{padding:9px 12px;border-radius:8px;border:1px solid rgba(216,180,106,.3);background:#26364a;color:#d4c29a;font-size:11px;font-weight:700;opacity:.75}
        #${ROOT} .oda-rules{display:grid;gap:7px}
        #${ROOT} .oda-rule{padding:9px 10px;border-left:2px solid #b99452;background:rgba(255,255,255,.025);font-size:11px;color:#c4d0de;line-height:1.55}
        #${ROOT} .oda-review-box{margin-top:10px;padding:11px;border:1px solid rgba(216,180,106,.24);border-radius:9px;background:rgba(4,15,28,.42)}
        #${ROOT} .oda-review-box h5{margin:0 0 8px;color:#f0d69d;font-size:12px}
        #${ROOT} .oda-review-actions{display:flex;gap:7px;flex-wrap:wrap;margin-top:9px}
        #${ROOT} .oda-review-actions button{padding:8px 10px;border-radius:7px;border:1px solid rgba(216,180,106,.25);background:#26364a;color:#d4c29a;font-size:10px;font-weight:700;opacity:.72}
        #${ROOT} .oda-confirm{display:flex;grid-template-columns:auto 1fr;align-items:start;gap:7px;margin-top:9px;font-size:10px;line-height:1.5;color:#bdcada}
        #${ROOT} .oda-confirm input{width:auto;margin:1px 0 0}
        #${ROOT} .oda-review-note{font-size:10px!important;color:#9fb0c4!important;margin:7px 0 0!important}
        @media(max-width:680px){#${ROOT}{padding:13px}#${ROOT} .oda-grid{grid-template-columns:repeat(2,minmax(0,1fr))}#${ROOT} .oda-columns,#${ROOT} .oda-form{grid-template-columns:1fr}#${ROOT} .oda-wide{grid-column:auto}}
      </style>
      <div class="oda-head">
        <div><div class="oda-kicker">WORKFORCE GOVERNANCE</div><h3>Duty Assignment &amp; Independent Approval Centre</h3><p>Controlled preparation, independent review and activation of employee responsibilities.</p></div>
        <button type="button" class="oda-refresh" id="odaRefresh">Refresh registers</button>
      </div>
      <div class="oda-lock" id="odaLock" role="status" aria-live="polite">Verifying your account and permitted HR scope. All assignment, submission, review and approval actions are locked.</div>
      <div class="oda-grid">
        <div class="oda-metric"><div class="oda-number" id="odaDrafts">—</div><div class="oda-label">Draft assignments</div></div>
        <div class="oda-metric"><div class="oda-number" id="odaPending">—</div><div class="oda-label">Awaiting independent review</div></div>
        <div class="oda-metric"><div class="oda-number" id="odaReturned">—</div><div class="oda-label">Returned for revision</div></div>
        <div class="oda-metric"><div class="oda-number" id="odaActive">—</div><div class="oda-label">Active approved duties</div></div>
      </div>
      <div class="oda-columns">
        <section class="oda-panel">
          <h4>1 · Prepare a duty assignment</h4>
          <p>Preparation requires an existing active employee appointment and an authorised HR officer in the employee's company, subsidiary or department scope.</p>
          <form class="oda-form" aria-label="Duty assignment design preview">
            <label class="oda-wide">Employee<select disabled><option>Employee selection locked</option></select></label>
            <label>Duty title<input disabled placeholder="Defined responsibility"></label>
            <label>Priority<select disabled><option>Normal</option><option>Low</option><option>High</option><option>Critical</option></select></label>
            <label class="oda-wide">Duty description<textarea disabled placeholder="Purpose, responsibilities and boundaries"></textarea></label>
            <label class="oda-wide">Expected output<textarea disabled placeholder="Specific deliverables and evidence of completion"></textarea></label>
            <label class="oda-wide">Performance measure<textarea disabled placeholder="Measurable standards, targets or service levels"></textarea></label>
            <label>Review cycle<select disabled><option>Monthly</option><option>Weekly</option><option>Quarterly</option><option>Annually</option></select></label>
            <label>Effective from<input type="date" disabled></label>
            <label>Effective to (optional)<input type="date" disabled></label>
            <div class="oda-wide"><button class="oda-locked-button" type="button" disabled>Save draft — locked</button></div>
          </form>
        </section>
        <section class="oda-panel">
          <h4>2 · Independent approval queue</h4>
          <p>Only a different, currently authorised OGH owner or scoped HR approver may decide a submitted assignment. The creator and employee are excluded.</p>
          <div class="oda-list" id="odaApprovalList"><div class="oda-empty">Loading submitted assignments…</div></div>
          <div class="oda-review-box" aria-label="Controlled review decision preview">
            <h5>Decision workspace · controlled preview</h5>
            <form id="odaDecisionForm" class="oda-form">
              <label class="oda-wide">Selected pending assignment
                <select id="odaDecisionDuty" disabled><option>No pending assignment selected</option></select>
              </label>
              <label class="oda-wide">Decision rationale (mandatory)
                <textarea id="odaDecisionReason" minlength="10" maxlength="2000" required disabled placeholder="Explain the evidence, policy basis, required changes or reason for rejection. Minimum 10 characters."></textarea>
              </label>
              <label class="oda-wide oda-confirm"><input id="odaDecisionConfirm" type="checkbox" disabled><span>I have independently reviewed the assignment, confirmed that I am not its creator or the employee, and verified my approval authority and scope.</span></label>
              <div class="oda-wide oda-review-actions">
                <button type="button" disabled>Approve assignment — locked</button>
                <button type="button" disabled>Return for revision — locked</button>
                <button type="button" disabled>Reject assignment — locked</button>
              </div>
            </form>
            <p class="oda-review-note">A formal decision will require a pending assignment, an authorised independent reviewer, a reason of at least 10 characters and explicit confirmation. The database remains the final authority. All controls are disabled in this release.</p>
          </div>
        </section>
        <section class="oda-panel">
          <h4>3 · Drafts &amp; returned assignments</h4>
          <div class="oda-list" id="odaDraftList"><div class="oda-empty">Loading draft records…</div></div>
        </section>
        <section class="oda-panel">
          <h4>4 · Active approved responsibilities</h4>
          <div class="oda-list" id="odaActiveList"><div class="oda-empty">Loading active duties…</div></div>
        </section>
      </div>
      <section class="oda-panel" style="margin-top:10px">
        <h4>Approval and control rules</h4>
        <div class="oda-rules">
          <div class="oda-rule"><strong>Separation of duties:</strong> the preparer cannot approve their own assignment; the employee cannot approve their own duties.</div>
          <div class="oda-rule"><strong>Scope authority:</strong> approval requires an active parent-level owner/group administrator or a current group HR, subsidiary HR or exact-department manager assignment.</div>
          <div class="oda-rule"><strong>Submission integrity:</strong> submitted duty content is frozen while awaiting review. A returned assignment must go back to draft before revision and resubmission.</div>
          <div class="oda-rule"><strong>Activation gate:</strong> a duty becomes active only after independent approval. The database records the authenticated approver and server timestamp.</div>
          <div class="oda-rule"><strong>Change control:</strong> active duty content and approval evidence are immutable. Revised responsibilities require a new assignment record.</div>
        </div>
      </section>
      <p style="font-size:10px;color:#91a5bd;margin-top:12px">Read-only release. No employee records, duties, approvals, tasks or HR permissions are created or changed by this centre. Database row-level security remains in force.</p>
    `;
    const workforce = $("oghWorkforceManagement");
    if (workforce?.parentNode === host) workforce.insertAdjacentElement("afterend",root);
    else host.insertBefore(root,host.firstChild);
    $("odaRefresh")?.addEventListener("click",()=>load(true));
  }

  function empty(id,message){const node=$(id);if(node)node.innerHTML='<div class="oda-empty">'+esc(message)+'</div>';}
  function renderRows(id,rows,employeeMap,kind){
    const node=$(id);
    if(!node)return;
    if(!rows.length){empty(id,kind==="pending"?"No assignments are currently awaiting independent review.":kind==="draft"?"No draft or returned assignments are currently visible.":"No active approved duties are currently visible.");return;}
    node.innerHTML=rows.map(d=>{
      const employee=employeeMap.get(d.employee_id);
      const person=employee?(employee.preferred_name||employee.legal_full_name||"Employee"):"Employee record not visible";
      return '<article class="oda-row"><strong>'+esc(d.duty_title)+'</strong><span>Assigned employee: '+esc(person)+'</span><div class="oda-pills"><span class="oda-pill">'+esc(title(d.status))+'</span><span class="oda-pill">'+esc(title(d.priority))+' priority</span><span class="oda-pill">Review: '+esc(title(d.review_frequency))+'</span></div><p>'+esc(d.duty_description||"No description recorded.")+'</p>'+(d.expected_output?'<p><strong>Expected output:</strong> '+esc(d.expected_output)+'</p>':"")+(d.performance_measure?'<p><strong>Measure:</strong> '+esc(d.performance_measure)+'</p>':"")+'<p>Effective from '+date(d.effective_from)+(d.effective_to?" to "+date(d.effective_to):"")+'</p></article>';
    }).join("");
  }

  async function load(force){
    if(busy || typeof client==="undefined" || !client)return;
    if(!force && lastUser && $("odaLock")?.dataset.user===lastUser)return;
    busy=true;
    const button=$("odaRefresh"),notice=$("odaLock");
    if(button)button.disabled=true;
    if(notice)notice.textContent="Checking authenticated access and loading only duty records visible under Supabase policies…";
    try{
      const auth=await client.auth.getUser();
      const user=auth.data?.user;
      if(auth.error||!user)throw new Error("Authenticated session could not be verified.");
      const [employeeResult,dutyResult]=await Promise.all([
        client.from("hr_employees").select("id,preferred_name,legal_full_name,employee_number_display,job_title,employment_status").eq("company_id",COMPANY_ID).order("created_at",{ascending:false}).limit(500),
        client.from("hr_employee_duties").select("id,employee_id,duty_title,duty_description,expected_output,performance_measure,review_frequency,priority,status,effective_from,effective_to,created_at,approved_at").order("created_at",{ascending:false}).limit(500)
      ]);
      if(employeeResult.error)throw employeeResult.error;
      if(dutyResult.error)throw dutyResult.error;
      const employees=employeeResult.data||[],duties=dutyResult.data||[];
      const employeeMap=new Map(employees.map(e=>[e.id,e]));
      const drafts=duties.filter(d=>["draft","returned_for_revision"].includes(d.status));
      const pending=duties.filter(d=>d.status==="pending_approval");
      const active=duties.filter(d=>d.status==="active");
      const rejected=duties.filter(d=>d.status==="rejected");
      $("odaDrafts").textContent=String(drafts.length);
      $("odaPending").textContent=String(pending.length);
      $("odaReturned").textContent=String(duties.filter(d=>d.status==="returned_for_revision").length);
      $("odaActive").textContent=String(active.length);
      renderRows("odaApprovalList",pending,employeeMap,"pending");
      renderRows("odaDraftList",drafts,employeeMap,"draft");
      renderRows("odaActiveList",active,employeeMap,"active");
      if(notice){
        notice.textContent="Verified. "+employees.length+" employee profile(s) and "+duties.length+" duty record(s) are visible under this account's current database permissions. "+rejected.length+" rejected assignment(s) are retained in the register. All write actions remain disabled.";
        notice.dataset.user=user.id;
      }
      lastUser=user.id;
    }catch(error){
      ["odaDrafts","odaPending","odaReturned","odaActive"].forEach(id=>{if($(id))$(id).textContent="—";});
      ["odaApprovalList","odaDraftList","odaActiveList"].forEach(id=>empty(id,"The duty register could not be verified under this account. No records were changed."));
      if(notice)notice.textContent="Duty assignment centre unavailable: "+String(error?.message||"Database request failed.")+". No records were changed.";
      console.error("OGH duty approval centre:",error);
    }finally{
      busy=false;
      if(button)button.disabled=false;
    }
  }

  function activate(){
    const view=$("hrView");
    if(!view||!view.classList.contains("active")||view.hidden)return;
    mount();
    load(false);
  }
  const original=window.openDashboardView;
  if(typeof original==="function"){
    window.openDashboardView=function(){
      const result=original.apply(this,arguments);
      if(arguments[0]==="hrView")window.setTimeout(activate,220);
      return result;
    };
  }
  document.addEventListener("click",event=>{if(event.target.closest('[data-open-view="hrView"]'))window.setTimeout(activate,260);});
  const hr=$("hrView");
  if(hr&&typeof MutationObserver!=="undefined")new MutationObserver(activate).observe(hr,{attributes:true,attributeFilter:["class","hidden","style"]});
  document.addEventListener("DOMContentLoaded",activate);
  window.setTimeout(activate,1200);
})();
