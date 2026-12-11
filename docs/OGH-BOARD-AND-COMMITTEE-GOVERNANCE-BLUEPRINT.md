# OGH Board and Committee Governance Blueprint

**Workstream:** F1_BOARD — Board and committee governance  
**Status:** Working design only; not adopted; no appointments, meetings, committees or resolutions asserted.  
**Database impact:** None. No Supabase schema, RLS, grants, triggers, records or production settings changed.

## 1. Purpose and governance boundary

This blueprint describes a governance framework for the OGH parent company. It does not establish a Board, appoint directors, constitute committees, create authority or evidence that any meeting or resolution has occurred. The actual company's incorporation status, Articles of Association, shareholding, statutory obligations and legal identity must be verified before formal adoption.

## 2. Board mandate

The Board's proposed mandate is to:
- Set corporate purpose, strategy, risk appetite and long-term direction.
- Oversee management execution and protect the company's interests.
- Oversee financial and non-financial reporting integrity.
- Oversee internal controls, enterprise risk, compliance, cybersecurity and business continuity.
- Approve material capital allocation, investments, financing, contracts and reserved matters.
- Oversee subsidiary governance and group reporting only after the legal group perimeter is verified.
- Monitor conflicts, related-party transactions, succession and Board effectiveness.

## 3. Board composition principles

Consider the following capabilities and offices, subject to law and the actual constitutional documents:

- **Chair:** Board leadership, agenda quality, constructive challenge and governance culture.
- **Executive representation:** operational insight, with a clear separation between Board oversight and management execution.
- **Non-executive capability:** independent judgement and relevant financial, legal, risk, sector, technology and strategy expertise.
- **Company secretary:** statutory compliance, Board process, minutes, records and governance advice, with professional eligibility confirmed under applicable law.
- **Terms and succession:** documented appointment, tenure, reappointment, retirement, removal and succession rules.

Before any appointment is entered, retain the appointment instrument, eligibility checks, director declarations, conflict disclosures and required filings. Do not create placeholder people or imply appointments.

## 4. Proposed Board committees

These are design options, not constituted committees:

1. **Audit & Risk:** financial reporting integrity, external audit relationship, internal controls, enterprise risk, compliance and whistleblowing oversight.
2. **Nomination & Remuneration:** Board skills, succession, evaluation, senior executive appointments and remuneration principles.
3. **Investment & Strategy:** strategy execution, capital allocation, material investment proposals, portfolio performance and strategic transactions.
4. **Governance & Ethics:** governance standards, conflicts, conduct, ethics, related-party oversight and policy review.

The Board should establish only committees justified by company size, complexity, law and governance needs. Committee membership, independence, terms of reference and delegated authority must be evidenced. Committees recommend and monitor; they do not displace statutory Board responsibilities.

## 5. Reserved matters and decision rights

Potential matters reserved to the Board, subject to the Articles, law, shareholder rights and a formally approved delegation matrix:

- Strategy, annual business plan, material changes to corporate purpose and risk appetite.
- Annual budget and material capital expenditure.
- Acquisitions, disposals, borrowing, guarantees and security interests above approved limits.
- Share capital issues, allotments, transfers and variation of shareholder rights, subject to required shareholder approvals.
- Formation, acquisition, disposal, restructuring or dissolution of legal entities and changes to the verified group perimeter.
- Audited annual financial statements, dividend recommendations and material accounting judgements.
- Appointment/removal of key executives, company secretary and external auditor where reserved by law or policy.
- Material related-party transactions, conflicts, litigation, regulatory matters and exceptional risk events.

Do not invent monetary approval thresholds. Derive them from verified financial capacity, constitutional authority and applicable law.

## 6. Indicative annual Board calendar

| Quarter | Indicative agenda | Records to retain |
|---|---|---|
| Q1 | Strategy refresh, prior-year financial review, risk appetite, annual governance plan | Board pack, minutes, action log and valid resolutions |
| Q2 | First-quarter performance, capital allocation, risk and control review | Management information, decisions and action owners |
| Q3 | Mid-year strategy execution, forecast, audit/control findings, succession and investment review | Documented challenge, remediation and resolutions |
| Q4 | Next-year strategy and budget, annual risk assessment, Board evaluation, audit plan and compliance calendar | Forward calendar, proposals and approvals actually obtained |

The calendar is indicative. It is not a record of meetings held or decisions made.

## 7. Minimum governance record set

- Verified constitutional documents, Board charter, committee terms of reference and delegation matrix.
- Director register, appointment/cessation instruments, skills matrix, independence and conflict declarations.
- Annual meeting calendar, notices, agendas, Board packs, attendance, minutes and action tracker.
- Resolution register with unique code, exact decision, authority, meeting reference, approval date and supporting evidence.
- Policy register, risk register, control assessments, statutory filing calendar and evidence of review.

## 8. Legal and regulatory review

Before adoption, obtain appropriate Kenyan company-law and governance review. If OGH or any subsidiary later operates in a regulated sector or pursues a public listing, additional CMA, NSE, sector-regulator and issuer-governance requirements may apply. Those requirements must be checked against the actual legal entities, listing segment and rules in force at the relevant time.

## 9. Implementation gates

1. Verify legal identity, incorporation and current Articles.
2. Review statutory Board composition, director eligibility and company secretary requirements.
3. Approve Board charter, committee terms and delegation matrix through the proper corporate process.
4. Verify Board table relationships, RLS, audit and evidence handling before enabling records.
5. Authorise a narrowly scoped record workflow separately. The global production write lock remains disabled until separately authorised.

No database records have been created by this blueprint.
