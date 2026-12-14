/* OGH MY WORKSPACE — EMPLOYEE SELF-SERVICE, READ-ONLY FIRST RELEASE
 * Uses the existing HR employee record and dedicated duty/task registers.
 * All data visibility is enforced by Supabase RLS. No personal/identity tables are queried.
 */
(function () {
  "use strict";

  const COMPANY_ID = "6b643edf-ec87-49ef-aa30-07b698df8b95";
  const ROOT_ID = "oghMyWorkWorkspace";
  const $ = (id) => document.getElementById(id);
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
  const date = (v) => {
    if (!v) return "Not recorded";
    const d = new Date(String(v).slice(0, 10) + "T00:00:00");
    return Number.isNaN(d.getTime()) ? esc(v) : d.toLocaleDateString(undefined, {year:"numeric",month:"short",day:"numeric"});
  };
  const label = (v) => String(v || "not recorded").replace(/_/g, " ").replace(/\b\w/g, (x) => x.toUpperCase());

  let loading = false;
  let loadedUserId = null;

  function mount() {
    const host = $("hrView");
    if (!host || $(ROOT_ID)) return;
    const section = document.createElement("section");
    section.id = ROOT_ID;
    section.className = "content-panel";
    section.innerHTML = `
      <style>
        #${ROOT_ID}{margin:18px 0;padding:18px;border:1px solid rgba(216,180,106,.3);border-radius:15px;background:linear-gradient(145deg,rgba(16,30,48,.98),rgba(7,17,31,.98))}
        #${ROOT_ID} .omw-head{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap}
        #${ROOT_ID} .omw-kicker{font-size:10px;letter-spacing:1.5px;color:#e2c27d;font-weight:800}
        #${ROOT_ID} h3{color:#f2f5fa;font-size:18px;margin:5px 0}
        #${ROOT_ID} p{font-size:12px;line-height:1.65;color:#c1cede}
        #${ROOT_ID} .omw-status{padding:11px 13px;margin:12px 0;border:1px solid rgba(216,180,106,.22);border-radius:10px;background:rgba(216,180,106,.06);color:#e7d5aa;font-size:12px;line-height:1.6}
        #${ROOT_ID} .omw-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:12px 0}
        #${ROOT_ID} .omw-card{min-width:0;padding:13px;border:1px solid rgba(255,255,255,.09);border-radius:11px;background:rgba(255,255,255,.025)}
        #${ROOT_ID} .omw-card h4{margin:0 0 9px;color:#e8c982;font-size:13px}
        #${ROOT_ID} .omw-field{margin:7px 0;font-size:12px;color:#cbd5e1;overflow-wrap:anywhere}
        #${ROOT_ID} .omw-field strong{display:block;color:#91a5bd;font-size:10px;text-transform:uppercase;letter-spacing:.6px;margin-bottom:2px}
        #${ROOT_ID} .omw-list{display:grid;gap:9px;margin:10px 0}
        #${ROOT_ID} .omw-item{padding:12px;border:1px solid rgba(255,255,255,.08);border-radius:10px;background:rgba(255,255,255,.025)}
        #${ROOT_ID} .omw-item h5{margin:0 0 5px;color:#f2f5fa;font-size:13px}
        #${ROOT_ID} .omw-meta{display:flex;gap:7px;flex-wrap:wrap;margin:7px 0}
        #${ROOT_ID} .omw-pill{display:inline-block;padding:4px 7px;border:1px solid rgba(216,180,106,.28);border-radius:20px;color:#e8ca88;font-size:10px}
        #${ROOT_ID} .omw-empty{padding:13px;border:1px dashed rgba(216,180,106,.25);border-radius:10px;color:#aebdd0;font-size:12px;line-height:1.6}
        #${ROOT_ID} .omw-refresh{border:1px solid rgba(216,180,106,.45);border-radius:9px;padding:8px 12px;background:rgba(216,180,106,.1);color:#f0d69d;font-weight:700;font-size:11px}
        #${ROOT_ID} .omw-refresh:disabled{opacity:.5}
        @media(max-width:620px){#${ROOT_ID}{padding:13px}#${ROOT_ID} .omw-grid{grid-template-columns:1fr}}
      </style>
      <div class="omw-head">
        <div><div class="omw-kicker">PERSONAL EMPLOYEE WORKSPACE</div><h3>My OGH Profile &amp; Responsibilities</h3><p>Your appointment, approved duties, assigned tasks and reporting relationship.</p></div>
        <button type="button" class="omw-refresh" id="oghMyWorkRefresh">Refresh</button>
      </div>
      <div class="omw-status" id="oghMyWorkStatus" role="status" aria-live="polite">Waiting for your authenticated employee record…</div>
      <div id="oghMyWorkProfile"></div>
      <div class="omw-grid">
        <section class="omw-card"><h4>My Reporting Line</h4><div id="oghMyWorkReporting" class="omw-empty">No reporting information loaded.</div></section>
        <section class="omw-card"><h4>My Work Summary</h4><div id="oghMyWorkSummary" class="omw-empty">Tasks and duties will appear here after verification.</div></section>
      </div>
      <section class="omw-card"><h4>My Approved Duties</h4><div id="oghMyWorkDuties" class="omw-list"><div class="omw-empty">No duty records loaded.</div></div></section>
      <section class="omw-card" style="margin-top:10px"><h4>My Assigned Tasks</h4><div id="oghMyWorkTasks" class="omw-list"><div class="omw-empty">No task records loaded.</div></div></section>
      <p style="margin-top:12px;color:#91a5bd;font-size:10px">Access boundary: this workspace displays only the employee record linked to your signed-in account and information permitted by Supabase Row Level Security. It does not expose identity documents, personal contact details, payroll or other employees' private records.</p>
    `;
    const tabs = host.querySelector(".hr-tabs");
    if (tabs) host.insertBefore(section, tabs);
    else host.insertBefore(section, host.firstChild);
    $("oghMyWorkRefresh")?.addEventListener("click", () => load(true));
  }

  function empty(id, message) {
    const el = $(id);
    if (el) el.innerHTML = '<div class="omw-empty">' + esc(message) + "</div>";
  }

  async function load(force) {
    if (loading || typeof client === "undefined" || !client) return;
    if (!force && loadedUserId && $("oghMyWorkStatus")?.dataset.loadedUser === loadedUserId) return;
    loading = true;
    const status = $("oghMyWorkStatus");
    const button = $("oghMyWorkRefresh");
    if (button) button.disabled = true;
    if (status) status.textContent = "Verifying your sign-in and loading your personal HR record…";
    try {
      const auth = await client.auth.getUser();
      const user = auth.data?.user;
      if (auth.error || !user) throw new Error("Your sign-in could not be verified. Sign in again.");
      const profileResult = await client.from("hr_employees")
        .select("id,employee_number_display,legal_full_name,preferred_name,job_title,employment_type,employment_status,start_date,subsidiary_id,department_id,official_work_email,company_id")
        .eq("company_id", COMPANY_ID)
        .eq("linked_user_id", user.id)
        .maybeSingle();
      if (profileResult.error) throw profileResult.error;
      const employee = profileResult.data;
      if (!employee) {
        $("oghMyWorkProfile").innerHTML = "";
        empty("oghMyWorkReporting", "No active reporting line is linked to this account.");
        empty("oghMyWorkSummary", "Your employee record has not yet been created and linked to this login.");
        empty("oghMyWorkDuties", "No approved duties are assigned to this employee profile.");
        empty("oghMyWorkTasks", "No tasks are assigned to this employee profile.");
        if (status) status.textContent = "No linked employee profile was found. A login account alone does not constitute an employment appointment. An authorised OGH HR officer must create and link your employee record.";
        loadedUserId = user.id;
        if (status) status.dataset.loadedUser = user.id;
        return;
      }

      const [dutyResult, taskResult, updateResult, reportingResult, subsidiaryResult, departmentResult] = await Promise.all([
        client.from("hr_employee_duties").select("id,duty_title,duty_description,expected_output,performance_measure,review_frequency,priority,status,effective_from,effective_to,approved_at")
          .eq("employee_id", employee.id).eq("status", "active").order("effective_from", {ascending:false}),
        client.from("hr_employee_tasks").select("id,task_title,task_description,priority,status,due_date,created_at,completed_at,completion_note")
          .eq("employee_id", employee.id).order("due_date", {ascending:true,nullsFirst:false}),
        client.from("hr_employee_task_updates").select("id,task_id,update_type,update_text,progress_percent,created_at")
          .eq("employee_id", employee.id).order("created_at", {ascending:false}).limit(30),
        client.from("hr_reporting_lines").select("manager_employee_id,effective_from")
          .eq("employee_id", employee.id).is("effective_to", null).maybeSingle(),
        employee.subsidiary_id ? client.from("subsidiaries").select("name").eq("id", employee.subsidiary_id).maybeSingle() : Promise.resolve({data:null,error:null}),
        employee.department_id ? client.from("departments").select("name").eq("id", employee.department_id).maybeSingle() : Promise.resolve({data:null,error:null})
      ]);
      for (const result of [dutyResult,taskResult,updateResult,reportingResult]) if (result.error) throw result.error;
      const duties = dutyResult.data || [];
      const tasks = taskResult.data || [];
      const updates = updateResult.data || [];
      const latest = new Map();
      updates.forEach(u => { if (!latest.has(u.task_id)) latest.set(u.task_id, u); });

      const displayName = employee.preferred_name || employee.legal_full_name || "Employee";
      $("oghMyWorkProfile").innerHTML = `
        <div class="omw-grid">
          <article class="omw-card"><h4>${esc(displayName)}</h4>
            <div class="omw-field"><strong>Position</strong>${esc(employee.job_title)}</div>
            <div class="omw-field"><strong>Employee number</strong>${esc(employee.employee_number_display || "Not assigned")}</div>
            <div class="omw-field"><strong>Employment status</strong><span class="omw-pill">${esc(label(employee.employment_status))}</span></div>
          </article>
          <article class="omw-card"><h4>Organisation</h4>
            <div class="omw-field"><strong>Subsidiary</strong>${esc(subsidiaryResult.data?.name || (employee.subsidiary_id ? "Not visible under current access" : "Group-level / not assigned"))}</div>
            <div class="omw-field"><strong>Department</strong>${esc(departmentResult.data?.name || (employee.department_id ? "Not visible under current access" : "Not assigned"))}</div>
            <div class="omw-field"><strong>Employment type</strong>${esc(label(employee.employment_type))}</div>
            <div class="omw-field"><strong>Start date</strong>${date(employee.start_date)}</div>
            <div class="omw-field"><strong>Official work email</strong>${esc(employee.official_work_email || "Not recorded")}</div>
          </article>
        </div>`;

      if (reportingResult.data?.manager_employee_id) {
        const managerResult = await client.from("hr_employees").select("preferred_name,legal_full_name,job_title")
          .eq("id", reportingResult.data.manager_employee_id).maybeSingle();
        if (managerResult.error) throw managerResult.error;
        const manager = managerResult.data;
        $("oghMyWorkReporting").innerHTML = manager
          ? '<div class="omw-field"><strong>Reports to</strong>' + esc(manager.preferred_name || manager.legal_full_name) + '</div><div class="omw-field"><strong>Position</strong>' + esc(manager.job_title) + '</div>'
          : '<div class="omw-empty">A reporting relationship is recorded, but manager details are not visible to this account.</div>';
      } else {
        empty("oghMyWorkReporting", "No active reporting relationship is recorded for this employee.");
      }

      const overdue = tasks.filter(t => t.due_date && t.due_date < new Date().toISOString().slice(0,10) && !["completed","cancelled"].includes(t.status)).length;
      const openTasks = tasks.filter(t => !["completed","cancelled"].includes(t.status)).length;
      $("oghMyWorkSummary").innerHTML =
        '<div class="omw-field"><strong>Active approved duties</strong>' + duties.length + '</div>' +
        '<div class="omw-field"><strong>Open assigned tasks</strong>' + openTasks + '</div>' +
        '<div class="omw-field"><strong>Overdue tasks</strong>' + overdue + '</div>';

      $("oghMyWorkDuties").innerHTML = duties.length ? duties.map(d => `
        <article class="omw-item"><h5>${esc(d.duty_title)}</h5>
          <div class="omw-meta"><span class="omw-pill">${esc(label(d.priority))} priority</span><span class="omw-pill">Review: ${esc(label(d.review_frequency))}</span></div>
          <p>${esc(d.duty_description)}</p>
          ${d.expected_output ? '<p><strong>Expected output:</strong> ' + esc(d.expected_output) + '</p>' : ''}
          ${d.performance_measure ? '<p><strong>Performance measure:</strong> ' + esc(d.performance_measure) + '</p>' : ''}
          <p style="font-size:10px;color:#91a5bd">Effective from ${date(d.effective_from)}${d.effective_to ? ' to ' + date(d.effective_to) : ''} · Approved duty</p>
        </article>`).join("") : '<div class="omw-empty">No approved duties have been assigned yet. Draft duties are not displayed as active responsibilities.</div>';

      $("oghMyWorkTasks").innerHTML = tasks.length ? tasks.map(t => {
        const u = latest.get(t.id);
        return `<article class="omw-item"><h5>${esc(t.task_title)}</h5>
          <div class="omw-meta"><span class="omw-pill">${esc(label(t.status))}</span><span class="omw-pill">${esc(label(t.priority))} priority</span><span class="omw-pill">Due: ${date(t.due_date)}</span></div>
          ${t.task_description ? '<p>' + esc(t.task_description) + '</p>' : ''}
          ${u ? '<p><strong>Latest update (' + esc(label(u.update_type)) + '):</strong> ' + esc(u.update_text) + (u.progress_percent == null ? '' : ' · ' + esc(u.progress_percent) + '%') + '</p>' : '<p style="font-size:10px;color:#91a5bd">No progress update recorded.</p>'}
          ${t.completion_note ? '<p><strong>Completion note:</strong> ' + esc(t.completion_note) + '</p>' : ''}
        </article>`;
      }).join("") : '<div class="omw-empty">No tasks have been assigned to this employee profile.</div>';

      if (status) {
        status.textContent = "Verified personal employee record loaded. Duties, tasks and reporting details are shown only where Supabase authorises access.";
        status.dataset.loadedUser = user.id;
      }
      loadedUserId = user.id;
    } catch (error) {
      if (status) status.textContent = "Your personal workspace could not be loaded: " + String(error?.message || "Database request failed.") + ". No records were changed.";
      console.error("OGH personal employee workspace:", error);
    } finally {
      loading = false;
      if (button) button.disabled = false;
    }
  }

  function activate() {
    const view = $("hrView");
    if (!view || !view.classList.contains("active") || view.hidden) return;
    mount();
    load(false);
  }

  const original = window.openDashboardView;
  if (typeof original === "function") {
    window.openDashboardView = function () {
      const result = original.apply(this, arguments);
      if (arguments[0] === "hrView") window.setTimeout(activate, 180);
      return result;
    };
  }
  document.addEventListener("click", (event) => {
    if (event.target.closest('[data-open-view="hrView"]')) window.setTimeout(activate, 220);
  });
  const hr = $("hrView");
  if (hr && typeof MutationObserver !== "undefined") {
    new MutationObserver(activate).observe(hr, {attributes:true, attributeFilter:["class","hidden","style"]});
  }
  document.addEventListener("DOMContentLoaded", activate);
  window.setTimeout(activate, 900);
})();
