/* OGH WORKFORCE MANAGEMENT — SCOPED MANAGEMENT REGISTER, READ-ONLY RELEASE
 * Uses existing HR employee, duty and task registers.
 * Supabase RLS remains authoritative; this module does not create or modify records.
 */
(function () {
  "use strict";
  const ROOT_ID = "oghWorkforceManagement";
  const COMPANY_ID = "6b643edf-ec87-49ef-aa30-07b698df8b95";
  const $ = (id) => document.getElementById(id);
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, c => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
  }[c]));
  const title = (v) => String(v || "not recorded").replace(/_/g," ").replace(/\b\w/g,c=>c.toUpperCase());
  const fmtDate = (v) => {
    if (!v) return "Not set";
    const d = new Date(String(v).slice(0,10)+"T00:00:00");
    return Number.isNaN(d.getTime()) ? "Date unavailable" : d.toLocaleDateString(undefined,{year:"numeric",month:"short",day:"numeric"});
  };
  let loading = false;
  let lastUser = null;

  function mount() {
    const host = $("hrView");
    if (!host || $(ROOT_ID)) return;
    const root = document.createElement("section");
    root.id = ROOT_ID;
    root.className = "content-panel";
    root.innerHTML = `
      <style>
        #${ROOT_ID}{margin:14px 0;padding:17px;border:1px solid rgba(216,180,106,.3);border-radius:14px;background:linear-gradient(145deg,#142943,#0b1929)}
        #${ROOT_ID} .owm-head{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap}
        #${ROOT_ID} .owm-kicker{font-size:10px;letter-spacing:1.4px;color:#e6c77f;font-weight:800}
        #${ROOT_ID} h3{font-size:17px;color:#f3f6fb;margin:5px 0}
        #${ROOT_ID} h4{font-size:13px;color:#e8c77f;margin:0 0 9px}
        #${ROOT_ID} p{font-size:12px;line-height:1.6;color:#bdcada}
        #${ROOT_ID} .owm-lock{padding:11px 13px;margin:12px 0;border:1px solid rgba(216,180,106,.35);border-radius:10px;background:rgba(216,180,106,.07);color:#ead8ad;font-size:12px;line-height:1.6}
        #${ROOT_ID} .owm-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px;margin:12px 0}
        #${ROOT_ID} .owm-metric,#${ROOT_ID} .owm-panel{padding:13px;border:1px solid rgba(255,255,255,.09);border-radius:10px;background:rgba(255,255,255,.025);min-width:0}
        #${ROOT_ID} .owm-number{font-size:23px;font-weight:800;color:#f3d58e}
        #${ROOT_ID} .owm-label{font-size:10px;color:#b8c7d9;text-transform:uppercase;letter-spacing:.5px}
        #${ROOT_ID} .owm-columns{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:10px}
        #${ROOT_ID} .owm-list{display:grid;gap:8px}
        #${ROOT_ID} .owm-row{padding:10px;border:1px solid rgba(255,255,255,.08);border-radius:9px;background:rgba(7,20,35,.35)}
        #${ROOT_ID} .owm-row strong{display:block;color:#f0f4fa;font-size:12px;margin-bottom:4px}
        #${ROOT_ID} .owm-row span,#${ROOT_ID} .owm-row p{font-size:11px;color:#b9c7d8}
        #${ROOT_ID} .owm-pills{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px}
        #${ROOT_ID} .owm-pill{font-size:10px;padding:3px 7px;border-radius:20px;border:1px solid rgba(216,180,106,.3);color:#e8ca88}
        #${ROOT_ID} .owm-empty{padding:12px;border:1px dashed rgba(216,180,106,.24);border-radius:9px;color:#b8c7d9;font-size:11px;line-height:1.6}
        #${ROOT_ID} .owm-refresh{border:1px solid rgba(216,180,106,.45);background:rgba(216,180,106,.1);color:#f0d69d;border-radius:8px;padding:8px 11px;font-size:11px;font-weight:700}
        #${ROOT_ID} .owm-refresh:disabled{opacity:.5}
        #${ROOT_ID} .owm-actions{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px;margin-top:10px}
        #${ROOT_ID} .owm-action{padding:12px;border:1px solid rgba(216,180,106,.18);border-radius:9px;background:rgba(255,255,255,.02)}
        #${ROOT_ID} .owm-action button{width:100%;padding:8px;border-radius:7px;border:1px solid rgba(255,255,255,.12);background:#26364a;color:#aebdce;font-size:11px}
        @media(max-width:650px){#${ROOT_ID}{padding:13px}#${ROOT_ID} .owm-grid{grid-template-columns:repeat(3,minmax(0,1fr))}#${ROOT_ID} .owm-columns,#${ROOT_ID} .owm-actions{grid-template-columns:1fr}}
      </style>
      <div class="owm-head">
        <div><div class="owm-kicker">MANAGEMENT &amp; ACCOUNTABILITY</div><h3>Workforce Management Centre</h3><p>Review authorised employee appointments, approved duties and assigned work across your permitted organisational scope.</p></div>
        <button type="button" class="owm-refresh" id="oghWorkforceRefresh">Refresh records</button>
      </div>
      <div class="owm-lock" id="oghWorkforceLock" role="status" aria-live="polite">Management records are being checked against your authenticated account and Supabase access policies.</div>
      <div class="owm-grid">
        <div class="owm-metric"><div class="owm-number" id="owmEmployees">—</div><div class="owm-label">Visible employee profiles</div></div>
        <div class="owm-metric"><div class="owm-number" id="owmDuties">—</div><div class="owm-label">Active approved duties</div></div>
        <div class="owm-metric"><div class="owm-number" id="owmTasks">—</div><div class="owm-label">Open assigned tasks</div></div>
      </div>
      <div class="owm-columns">
        <section class="owm-panel"><h4>Employee appointments</h4><div class="owm-list" id="owmEmployeeList"><div class="owm-empty">Loading authorised employee profiles…</div></div></section>
        <section class="owm-panel"><h4>Duty register</h4><div class="owm-list" id="owmDutyList"><div class="owm-empty">Loading visible duty records…</div></div></section>
        <section class="owm-panel"><h4>Task register</h4><div class="owm-list" id="owmTaskList"><div class="owm-empty">Loading visible task records…</div></div></section>
        <section class="owm-panel"><h4>Management actions</h4>
          <div class="owm-actions">
            <div class="owm-action"><strong>Prepare an employee appointment</strong><p>Employee registration exists in the HR Employees tab. Linking a login and granting system permissions are separate controlled steps.</p><button type="button" disabled aria-disabled="true">Appointment workflow locked</button></div>
            <div class="owm-action"><strong>Assign duties and tasks</strong><p>Duty and task registers are ready. Draft creation, separate approval and task assignment remain locked pending workflow authorisation.</p><button type="button" disabled aria-disabled="true">Assignment workflow locked</button></div>
          </div>
        </section>
      </div>
      <p style="font-size:10px;color:#91a5bd;margin-top:12px">Privacy boundary: this centre does not display personal identity documents, private contact details, payroll information, login email addresses or internal user identifiers. Returned rows are restricted by Supabase RLS.</p>
    `;
    const banner = $("hrVisualBanner");
    if (banner?.nextSibling) host.insertBefore(root,banner.nextSibling);
    else host.insertBefore(root,host.firstChild);
    $("oghWorkforceRefresh")?.addEventListener("click",()=>load(true));
  }

  function setEmpty(id,msg){const el=$(id);if(el)el.innerHTML='<div class="owm-empty">'+esc(msg)+'</div>';}

  async function load(force) {
    if(loading || typeof client==="undefined" || !client) return;
    if(!force && lastUser && $("oghWorkforceLock")?.dataset.user===lastUser) return;
    loading=true;
    const button=$("oghWorkforceRefresh"),notice=$("oghWorkforceLock");
    if(button)button.disabled=true;
    if(notice)notice.textContent="Verifying account and retrieving only records permitted by your HR scope…";
    try {
      const auth=await client.auth.getUser();
      const user=auth.data?.user;
      if(auth.error || !user)throw new Error("Authenticated session could not be verified.");
      const [employeesResult,dutiesResult,tasksResult,rolesResult]=await Promise.all([
        client.from("hr_employees").select("id,employee_number_display,legal_full_name,preferred_name,job_title,employment_status,subsidiary_id,department_id").eq("company_id",COMPANY_ID).order("created_at",{ascending:false}).limit(500),
        client.from("hr_employee_duties").select("id,employee_id,duty_title,priority,status,effective_from,effective_to,review_frequency").order("created_at",{ascending:false}).limit(500),
        client.from("hr_employee_tasks").select("id,employee_id,task_title,priority,status,due_date").order("created_at",{ascending:false}).limit(500),
        client.from("hr_role_assignments").select("role_key,subsidiary_id,department_id,starts_at,expires_at,revoked_at").eq("user_id",user.id).is("revoked_at",null)
      ]);
      if(employeesResult.error)throw employeesResult.error;
      if(dutiesResult.error)throw dutiesResult.error;
      if(tasksResult.error)throw tasksResult.error;
      const employees=employeesResult.data||[];
      const duties=dutiesResult.data||[];
      const tasks=tasksResult.data||[];
      const empMap=new Map(employees.map(e=>[e.id,e]));
      const activeDuties=duties.filter(d=>d.status==="active");
      const openTasks=tasks.filter(t=>!["completed","cancelled"].includes(t.status));
      $("owmEmployees").textContent=String(employees.length);
      $("owmDuties").textContent=String(activeDuties.length);
      $("owmTasks").textContent=String(openTasks.length);
      $("owmEmployeeList").innerHTML=employees.length?employees.map(e=>'<article class="owm-row"><strong>'+esc(e.preferred_name||e.legal_full_name)+'</strong><span>'+esc(e.employee_number_display||"Employee number pending")+' · '+esc(e.job_title)+'</span><div class="owm-pills"><span class="owm-pill">'+esc(title(e.employment_status))+'</span><span class="owm-pill">'+(e.department_id?"Department assigned":"Department not assigned")+'</span></div></article>').join(""):'<div class="owm-empty">No employee profiles are currently visible under this account. A profile may not exist yet, or your account may not have HR directory permission.</div>';
      $("owmDutyList").innerHTML=duties.length?duties.map(d=>{const e=empMap.get(d.employee_id);return '<article class="owm-row"><strong>'+esc(d.duty_title)+'</strong><span>Employee: '+esc(e?.preferred_name||e?.legal_full_name||"Employee record not visible")+'</span><div class="owm-pills"><span class="owm-pill">'+esc(title(d.status))+'</span><span class="owm-pill">'+esc(title(d.priority))+' priority</span></div><p>Review: '+esc(title(d.review_frequency))+' · Effective: '+fmtDate(d.effective_from)+'</p></article>';}).join(""):'<div class="owm-empty">No duty records are visible. Draft responsibilities are not treated as approved duties.</div>';
      $("owmTaskList").innerHTML=tasks.length?tasks.map(t=>{const e=empMap.get(t.employee_id);return '<article class="owm-row"><strong>'+esc(t.task_title)+'</strong><span>Assigned to: '+esc(e?.preferred_name||e?.legal_full_name||"Employee record not visible")+'</span><div class="owm-pills"><span class="owm-pill">'+esc(title(t.status))+'</span><span class="owm-pill">'+esc(title(t.priority))+' priority</span></div><p>Due: '+fmtDate(t.due_date)+'</p></article>';}).join(""):'<div class="owm-empty">No assigned tasks are visible in this HR scope.</div>';
      const roles=(rolesResult.data||[]).filter(r=>r.starts_at && new Date(r.starts_at)<=new Date() && (!r.expires_at || new Date(r.expires_at)>new Date()));
      if(notice){
        notice.textContent="Verified. "+employees.length+" employee profile(s), "+duties.length+" duty record(s) and "+tasks.length+" task record(s) were returned under this account's current database permissions. Management write actions remain disabled.";
        notice.dataset.user=user.id;
      }
      lastUser=user.id;
    } catch(error) {
      ["owmEmployees","owmDuties","owmTasks"].forEach(id=>{if($(id))$(id).textContent="—";});
      setEmpty("owmEmployeeList","Employee directory could not be loaded. The database did not confirm access.");
      setEmpty("owmDutyList","Duty register unavailable under the current account permissions.");
      setEmpty("owmTaskList","Task register unavailable under the current account permissions.");
      if(notice)notice.textContent="Management view unavailable: "+String(error?.message||"Database request failed.")+". No records were changed.";
      console.error("OGH workforce management centre:",error);
    } finally {
      loading=false;
      if(button)button.disabled=false;
    }
  }

  function activate(){
    const view=$("hrView");
    if(!view || !view.classList.contains("active") || view.hidden)return;
    mount();
    load(false);
  }
  const original=window.openDashboardView;
  if(typeof original==="function"){
    window.openDashboardView=function(){
      const result=original.apply(this,arguments);
      if(arguments[0]==="hrView")window.setTimeout(activate,180);
      return result;
    };
  }
  document.addEventListener("click",e=>{if(e.target.closest('[data-open-view="hrView"]'))window.setTimeout(activate,220);});
  const hr=$("hrView");
  if(hr && typeof MutationObserver!=="undefined")new MutationObserver(activate).observe(hr,{attributes:true,attributeFilter:["class","hidden","style"]});
  document.addEventListener("DOMContentLoaded",activate);
  window.setTimeout(activate,1000);
})();
