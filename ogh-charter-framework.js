/* OGH DEPARTMENT OPERATING CHARTER FRAMEWORK
 * CEO-only, read-only suggested templates for the existing department register.
 * No charter fields are written; all content is explicitly proposed and unapproved.
 */
(function(){
 "use strict";
 const ID="oghCharterFramework";
 const $=id=>document.getElementById(id);
 const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const categories={
  commercial:{
   label:"Commercial",
   mandate:"Develop sustainable revenue, customer value and market access while protecting commercial returns and contractual discipline.",
   responsibilities:["Translate approved strategy into commercial plans and account priorities.","Develop customer, distribution, broker, supplier and strategic-partner relationships.","Evaluate pricing, proposals, contracts, pipeline quality and commercial exposure.","Monitor customer experience, retention, collections and delivery commitments."],
   outputs:["Commercial plans and pipeline reports.","Customer, partner and channel plans.","Pricing and proposal assessments.","Contract and offtake performance summaries."],
   measures:["Qualified pipeline and conversion rate.","Revenue and gross-margin performance against approved plan.","Customer retention, satisfaction and service resolution.","Contract delivery, collections and concentration exposure."],
   reporting:"Department lead → subsidiary executive lead → subsidiary management review; material commercial exposures escalated through approved risk and governance channels.",
   authority:"May negotiate within formally approved budgets, pricing parameters and delegated limits. No authority to bind OGH or a subsidiary outside documented delegation.",
   cycle:"Monthly commercial performance review; quarterly strategy and customer-portfolio review."
  },
  communications:{
   label:"Communications & Media",
   mandate:"Protect and grow the organisation's reputation through accurate, timely, responsible and audience-relevant communication.",
   responsibilities:["Maintain editorial and communications plans aligned to approved strategy.","Apply factual verification, editorial standards and brand controls.","Manage audience engagement, distribution channels and feedback.","Escalate legal, reputational, privacy and sensitive-publication risks before release."],
   outputs:["Editorial and publication calendars.","Approved content and campaign records.","Audience and engagement reports.","Corrections, complaints and issue-response logs."],
   measures:["Publication accuracy and correction rate.","Audience reach, engagement and retention.","On-time delivery against approved calendar.","Brand, legal and privacy compliance."],
   reporting:"Department lead → subsidiary executive lead; sensitive or high-impact releases require the designated approval route before publication.",
   authority:"May publish only within approved editorial, brand and disclosure controls. No independent authority to disclose confidential, personal, financial or market-sensitive information.",
   cycle:"Monthly audience/editorial review; quarterly reputation and channel-effectiveness review."
  },
  finance:{
   label:"Finance & Treasury",
   mandate:"Safeguard financial integrity, liquidity, stewardship and reliable management information for informed decision-making.",
   responsibilities:["Maintain accounting records, reconciliations and financial close controls.","Prepare budgets, forecasts, cash-flow and treasury monitoring.","Monitor expenditure, commitments, receivables, payables and financial exposures.","Support statutory, tax, audit and management reporting obligations."],
   outputs:["Monthly management accounts and variance analysis.","Cash-flow and treasury reports.","Budget and forecast packs.","Reconciliations, control evidence and statutory schedules."],
   measures:["Timeliness and accuracy of financial close.","Budget-to-actual variance and forecast reliability.","Cash visibility, liquidity and working-capital indicators.","Reconciliation completion and control exceptions."],
   reporting:"Department lead → subsidiary finance/executive lead → group finance oversight under approved reporting lines; material exceptions escalated promptly.",
   authority:"May process and recommend transactions only within approved budgets, signing mandates and segregation-of-duties controls. No self-approval of own transactions.",
   cycle:"Monthly close and management reporting; quarterly forecast and financial-control review."
  },
  human_resources:{
   label:"People & Culture",
   mandate:"Build a capable, safe, ethical and performance-oriented workforce through fair people practices and professional standards.",
   responsibilities:["Maintain workforce planning, recruitment and onboarding processes.","Coordinate performance management, learning and succession planning.","Support employee relations, wellbeing, safety culture and policy compliance.","Protect employee confidentiality and maintain accurate people records."],
   outputs:["Workforce and vacancy reports.","Onboarding and learning records.","Performance-review completion summaries.","People-risk, wellbeing and employee-relations trend reports."],
   measures:["Workforce plan coverage and time-to-fill.","Retention, absence and employee-engagement trends.","Training and performance-review completion.","Employee-case timeliness and policy compliance."],
   reporting:"Department lead → subsidiary executive lead; sensitive employee matters follow restricted HR and authorised escalation channels.",
   authority:"May administer approved HR processes. Access to personal employee information is strictly role-based; employment decisions require the authorised decision-maker.",
   cycle:"Monthly workforce dashboard; quarterly capability, culture and succession review."
  },
  legal_compliance:{
   label:"Legal, Compliance & Standards",
   mandate:"Protect lawful operations, contractual integrity, regulatory compliance and the organisation's governance obligations.",
   responsibilities:["Monitor applicable legal, licensing and regulatory obligations.","Review contracts, corporate actions and legal exposure within mandate.","Maintain compliance calendars, registers and evidence of obligations.","Advise on complaints, investigations, remediation and regulatory engagement."],
   outputs:["Legal and regulatory obligation register.","Compliance monitoring and exception reports.","Contract review and legal-risk summaries.","Remediation tracking and regulatory submission evidence."],
   measures:["On-time statutory and regulatory submissions.","Open compliance exceptions and ageing.","Contract review turnaround and material deviations.","Remediation closure and repeat-breach trends."],
   reporting:"Department lead → subsidiary executive lead and designated group legal/compliance oversight; material matters escalated to authorised governance bodies.",
   authority:"May advise, review and coordinate within professional mandate. Only duly authorised officers may execute contracts, make regulatory representations or waive legal rights.",
   cycle:"Monthly obligation and exception review; quarterly compliance assurance review."
  },
  operations:{
   label:"Operations & Delivery",
   mandate:"Deliver safe, reliable, efficient and quality-controlled services, products and assets in line with approved operating plans.",
   responsibilities:["Translate approved plans into operating schedules and service standards.","Manage capacity, suppliers, assets, facilities and process performance.","Monitor quality, safety, service continuity and operational incidents.","Coordinate corrective action and continuous improvement."],
   outputs:["Operating plans and service-level reports.","Production, delivery or service-performance reports.","Quality, safety and incident records.","Asset, maintenance and process-improvement schedules."],
   measures:["Output and service-level attainment.","Quality defects, rework and customer complaints.","Asset availability, downtime and maintenance compliance.","Safety incidents and corrective-action timeliness."],
   reporting:"Department lead → subsidiary operations/executive lead; critical incidents and continuity threats escalated immediately under approved protocols.",
   authority:"May direct routine operations within approved plans, budgets and safety controls. Material commitments, shutdowns and exceptions require delegated approval.",
   cycle:"Weekly operational huddles; monthly performance and quality review; quarterly capacity and resilience review."
  },
  research_development:{
   label:"Research, Strategy & Development",
   mandate:"Generate evidence-based insight and develop viable products, projects and strategic opportunities aligned to approved priorities.",
   responsibilities:["Conduct market, technical, customer and feasibility research.","Develop business cases, product requirements and investment options.","Track strategic initiatives, benefits assumptions and delivery dependencies.","Apply research integrity, data quality and stage-gate discipline."],
   outputs:["Research briefs and market intelligence.","Feasibility studies and business cases.","Product/project roadmaps and stage-gate papers.","Benefits hypotheses and strategic performance reports."],
   measures:["Research quality and decision-usefulness.","Stage-gate timeliness and evidence completeness.","Forecast-to-outcome variance for approved initiatives.","Realisation of approved strategic benefits."],
   reporting:"Department lead → subsidiary strategy/executive lead; investment and material strategic decisions proceed through authorised approval forums.",
   authority:"May research, analyse and recommend. Research or feasibility approval does not authorise capital commitment, procurement or project launch.",
   cycle:"Monthly initiative and research pipeline review; quarterly strategy and portfolio review."
  },
  risk_assurance:{
   label:"Risk, Governance & Assurance",
   mandate:"Provide independent, proportionate oversight of risk management, control effectiveness, governance and assurance obligations.",
   responsibilities:["Maintain risk frameworks, registers and escalation criteria.","Coordinate control design, testing, assurance and issue tracking.","Monitor governance obligations, resilience, privacy and cyber-risk themes.","Challenge management evidence and report material weaknesses objectively."],
   outputs:["Risk profile and emerging-risk reports.","Control assessments and assurance plans.","Governance compliance and issue reports.","Corrective-action validation and follow-up records."],
   measures:["Risk-review and control-test completion.","High-risk exposure and overdue mitigation trends.","Repeat findings and remediation ageing.","Assurance coverage and evidence quality."],
   reporting:"Functional lead → designated executive/risk oversight; assurance conclusions retain appropriate independence and are escalated to the authorised board or committee.",
   authority:"May request evidence, assess and recommend remediation within mandate. Must not approve or operate controls for which it is responsible for independent assurance.",
   cycle:"Monthly risk and issue monitoring; quarterly risk appetite, control and assurance review."
  },
  technology:{
   label:"Technology, Data & Cybersecurity",
   mandate:"Provide secure, reliable and scalable technology, data and digital services that support approved business objectives.",
   responsibilities:["Manage applications, infrastructure, access and service reliability.","Apply secure development, change, backup and incident-management practices.","Govern data quality, privacy, retention and authorised information use.","Evaluate technology architecture, suppliers and resilience dependencies."],
   outputs:["Service availability and incident reports.","Change, release and vulnerability records.","Access-review and backup-test evidence.","Data-quality and technology-roadmap reports."],
   measures:["Service availability and incident recovery time.","Change success, defect and release-failure rates.","Critical vulnerability remediation ageing.","Access-review, backup and recovery-test completion."],
   reporting:"Department lead → subsidiary technology/executive lead; material cyber, privacy or service incidents follow immediate escalation protocols.",
   authority:"May administer approved systems and changes under access controls and change approval. Privileged access, data export and production changes require authorised controls.",
   cycle:"Monthly service, security and change review; quarterly resilience and architecture review."
  }
 };
 const order=["commercial","communications","finance","human_resources","legal_compliance","operations","research_development","risk_assurance","technology"];
 let loaded=false,busy=false;
 function mount(){
  const host=$("oghOperatingRhythm");if(!host||$(ID))return;
  const box=document.createElement("section");box.id=ID;box.className="content-panel";
  box.innerHTML='<style>#'+ID+'{margin:16px 0;padding:14px;border:1px solid rgba(216,180,106,.32);border-radius:12px;background:rgba(7,17,31,.82)}#'+ID+' h3{color:var(--gold);font-size:15px;margin:0 0 7px}#'+ID+' p{font-size:10px;line-height:1.65;color:var(--muted)}#'+ID+' .ocf-banner{padding:10px 12px;border-left:3px solid var(--gold);background:rgba(216,180,106,.07);color:#e5ebf3;font-size:10px;line-height:1.7;margin:10px 0}#'+ID+' .ocf-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}#'+ID+' .ocf-card{padding:12px;border:1px solid var(--border);border-radius:9px;background:rgba(255,255,255,.025);min-width:0}#'+ID+' .ocf-card h4{color:#f2f5fa;font-size:12px;margin:0 0 5px}#'+ID+' .ocf-meta{color:#e7c77f;font-size:9px}#'+ID+' .ocf-card h5{margin:10px 0 4px;color:var(--gold);font-size:10px}#'+ID+' .ocf-card ul{padding-left:16px;margin:4px 0}#'+ID+' .ocf-card li{font-size:10px;line-height:1.6;color:#d3deea;margin:3px 0}#'+ID+' .ocf-card .ocf-copy{font-size:10px;color:#d3deea;margin:4px 0}#'+ID+' .ocf-status{font-size:10px;color:var(--muted);margin:8px 0}@media(max-width:650px){#'+ID+'{padding:11px}#'+ID+' .ocf-grid{grid-template-columns:1fr}}</style><div><div class="oor-kicker">PROPOSED DEPARTMENT CHARTERS</div><h3>Department Operating Charter Framework</h3><p>Category-based starting frameworks for the existing department register. Each department retains its current identity and subsidiary assignment.</p></div><div class="ocf-banner"><strong>Draft framework — not approved.</strong> These are suggested operating standards, not adopted policy, approved performance targets, delegated authority or evidence that a department is operational. No database charter fields are populated and no people are appointed.</div><div class="ocf-status" id="ocfStatus">Waiting for verified CEO access…</div><div class="ocf-grid" id="ocfGrid"></div>';
  host.appendChild(box);
 }
 function render(departments){
  const counts={};departments.forEach(d=>{const k=d.function_category||"unclassified";counts[k]=(counts[k]||0)+1;});
  $("ocfGrid").innerHTML=order.map(key=>{
   const t=categories[key],items=departments.filter(d=>d.function_category===key);
   return '<article class="ocf-card"><h4>'+esc(t.label)+'</h4><div class="ocf-meta">'+(counts[key]||0)+' existing department(s) · Suggested template</div><p class="ocf-copy"><strong>Mandate:</strong> '+esc(t.mandate)+'</p><h5>Core responsibilities</h5><ul>'+t.responsibilities.map(x=>'<li>'+esc(x)+'</li>').join("")+'</ul><h5>Key outputs</h5><ul>'+t.outputs.map(x=>'<li>'+esc(x)+'</li>').join("")+'</ul><h5>Suggested performance measures</h5><ul>'+t.measures.map(x=>'<li>'+esc(x)+'</li>').join("")+'</ul><p class="ocf-copy"><strong>Reporting relationship:</strong> '+esc(t.reporting)+'</p><p class="ocf-copy"><strong>Authority boundary:</strong> '+esc(t.authority)+'</p><p class="ocf-copy"><strong>Suggested review cycle:</strong> '+esc(t.cycle)+'</p>'+(items.length?'<h5>Departments covered by this category</h5><ul>'+items.map(d=>'<li>'+esc(d.name)+' — '+(d.subsidiary_id?"Subsidiary-level":"Group-level")+'</li>').join("")+'</ul>':"")+'</article>';
  }).join("");
  const uncategorised=departments.filter(d=>!categories[d.function_category]);
  if(uncategorised.length)$("ocfGrid").insertAdjacentHTML("beforeend",'<article class="ocf-card"><h4>Unclassified departments</h4><p>'+uncategorised.length+' department(s) need category review before a suitable charter template can be proposed.</p><ul>'+uncategorised.map(d=>'<li>'+esc(d.name)+'</li>').join("")+'</ul></article>');
 }
 async function load(){
  if(busy||loaded)return;
  if(typeof activePortalRole==="undefined"||activePortalRole!=="ceo"||!client||!FIN_COMPANY){$("ocfStatus").textContent="A verified CEO session is required. Department details are not loaded.";return;}
  busy=true;$("ocfStatus").textContent="Reading the existing department categories under current Supabase permissions…";
  const r=await client.from("departments").select("id,name,function_category,subsidiary_id").eq("company_id",FIN_COMPANY).order("display_order",{ascending:true});
  if(r.error){$("ocfStatus").textContent="Department categories could not be loaded: "+r.error.message;busy=false;return;}
  render(r.data||[]);$("ocfStatus").textContent=(r.data||[]).length+" existing department records mapped to category-based suggested frameworks. No records were changed.";
  loaded=true;busy=false;
 }
 function activate(){
  if(typeof activePortalRole!=="undefined"&&activePortalRole==="ceo"&&client&&$("ceoOfficeView")?.classList.contains("active")){mount();load();}
 }
 const original=window.openDashboardView;
 if(typeof original==="function")window.openDashboardView=function(){const r=original.apply(this,arguments);if(arguments[0]==="ceoOfficeView")setTimeout(activate,180);return r;};
 document.addEventListener("click",e=>{if(e.target.closest('[data-ceo-jump="oghStructureWorkspace"]'))setTimeout(activate,220);});
 const host=$("oghStructureWorkspace");if(host&&typeof MutationObserver!=="undefined")new MutationObserver(activate).observe(host,{attributes:true,attributeFilter:["class","hidden","style"]});
 document.addEventListener("DOMContentLoaded",activate);setTimeout(activate,800);
})();