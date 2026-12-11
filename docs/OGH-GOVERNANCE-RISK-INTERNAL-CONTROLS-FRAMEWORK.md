# OGH Governance, Risk and Internal Controls Framework

**Workstream:** F1_POLICIES — Governance, risk and internal controls  
**Status:** Working framework only; not formally adopted. No risk/control owners, approved risk appetite, tests or remediation outcomes are asserted.  
**Database impact:** None. No Supabase schema, RLS, grants, triggers, storage, records or production settings changed.

## 1. Purpose

This framework connects corporate governance, enterprise risk management, corporate policies, internal controls, control assessment, evidence and management reporting. It defines a coherent operating model without representing planned structures as adopted corporate decisions.

The framework applies first to the parent-company governance design. Subsidiary-level risk and control registers must not be assumed until each subsidiary's legal identity and the required entity-level data model are verified.

## 2. Integrated management cycle

1. **Govern:** establish strategy, governance responsibilities, risk appetite and delegated authority through valid corporate processes.
2. **Identify:** identify strategic, financial, operational, legal/regulatory, technology/cyber, people, health/safety, environmental and reputational risks.
3. **Assess:** assess inherent likelihood and impact, determine treatment, and assess residual exposure only after considering relevant controls.
4. **Control:** define preventive, detective and corrective controls with clear objectives, frequency, evidence and accountable ownership.
5. **Test and remediate:** assess control design and operating effectiveness; record findings, corrective actions, due dates and closure evidence.
6. **Report:** escalate material exposures, overdue reviews, ineffective controls and unresolved actions to the appropriate governance forum.

## 3. Risk assessment method

The existing risk register supports likelihood and impact inputs on a 1–5 scale. The database calculates inherent and residual scores.

- Inherent risk is assessed before considering control effects.
- A planned control must not be represented as implemented or effective without evidence.
- Residual risk is assessed after considering the relevant controls and their actual operating evidence; it is not calculated by automatically subtracting a control score.
- Treatment choices are avoid, reduce, transfer or accept.
- No OGH risk appetite, score-band thresholds, escalation limits or acceptance authority are approved by this blueprint. Those require documented governance decisions.

## 4. Minimum control design standard

Every control should define:

- The risk addressed and control objective.
- The exact control activity, trigger, performer and exception handling.
- Control type: preventive, detective or corrective.
- Execution mode: manual, automated or hybrid.
- Frequency: event-driven, daily, weekly, monthly, quarterly or another justified interval.
- Responsible role and escalation route, once actual roles and authority exist.
- Evidence source, retention and retrieval method.
- Test method, scope, sample, outcome, findings and assessor.
- Corrective action, accountable owner, due date, status and closure validation when a deficiency is identified.

A control's existence in a register is not proof that it operates effectively.

## 5. Governance and escalation

- The Board, once lawfully constituted, should oversee strategy, risk appetite, material exposures and the control environment.
- An Audit & Risk Committee may support oversight only if formally established with approved terms of reference.
- Management coordinates the framework and escalates material matters through valid authority.
- Risk owners and control owners are assigned only after actual roles and responsibilities are established.
- Material incidents, suspected fraud, regulatory breaches, data/security incidents and significant control failures require prompt documented escalation under approved procedures.

No Board, committee, risk owner or control owner is created or appointed by this framework. No second-person approval requirement is introduced.

## 6. Existing database model and gaps

The existing Supabase registers are RLS-enabled and currently contain zero records:

| Register | Existing model | Gap requiring design |
|---|---|---|
| `ogh_corporate_policies` | Policy code, category, purpose, scope, owner, version label, status and review dates | No dedicated evidence foreign key or immutable policy-version history |
| `ogh_enterprise_risks` | Description, category, causes, impact, inherent/residual scores, treatment and review date | No subsidiary/entity scope field or direct risk-to-control relationship |
| `ogh_internal_controls` | Objective, description, type, frequency, owner, implementation status and test dates | No subsidiary/entity scope field or direct risk-to-control relationship |
| `ogh_control_assessments` | Control reference, date, method, scope, sample, outcome, findings and evidence reference | No dedicated corrective-action register or formal closure workflow |
| `ogh_corporate_evidence` | Parent-company evidence with optional workstream/milestone linkage | No subsidiary identifier; it must not be treated as a subsidiary evidence store |
| `ogh_workflow_events` | Generic company/entity event history | Not a substitute for structured remediation, policy versioning or evidence relationships |

The current tables do not provide the complete relational model needed for integrated risk-control mapping, subsidiary-level scope, policy-to-evidence traceability and corrective-action closure.

## 7. Required data-model work before workflow activation

Design and security-review the following as one coherent change set:

1. A risk-to-control relationship model, including effective dates and relationship rationale.
2. Explicit legal-entity/subsidiary scope for risks, controls, assessments and remediation, linked to verified entity records.
3. A corrective-action register linked to control assessments and/or risk treatment plans, with accountable role, due date, status, closure evidence and audit history.
4. Policy-to-evidence linkage and policy-version history, preserving the approved/effective version rather than overwriting historical policy content.
5. Board/committee reporting relationships only after the Board and committee legal structure is verified.
6. RLS, grants, triggers, audit behaviour, storage access and Data API exposure review for every proposed object.

Do not place subsidiary evidence in the parent-only evidence table using free-text labels. Do not weaken existing RLS or expose service-role credentials.

## 8. Management reporting

The target management view should report:

- Top inherent and residual risks with rationale and review dates.
- Risks without treatment plans, accountable owners or current reviews.
- Control coverage by risk, implementation status and overdue testing.
- Control assessment outcomes, findings and unresolved remediation actions.
- Policies by status, review date and missing approval evidence.
- Evidence gaps and material incidents requiring management or Board attention.

These are target reporting outputs, not current OGH metrics.

## 9. Current implementation boundary

- All six relevant registers currently contain zero rows.
- Existing workspace remains connected for review; forms are blocked by `OGH_PRODUCTION_WORKFLOWS_ENABLED = false`.
- No sample risks, controls, assessments, policies, findings or approvals have been seeded.
- No Supabase schema, RLS, grants, triggers, records or production settings were changed.
- The global production-write lock remains disabled.

## 10. Next steps

1. Review and formally approve the governance and risk policy architecture through the proper corporate process.
2. Design the missing risk/control, entity-scope, policy/evidence and remediation relationships.
3. Review RLS, grants, triggers, audit and storage before implementation.
4. Validate the model and user experience.
5. Separately authorise narrowly scoped record workflows; do not unlock all production workflows by default.
