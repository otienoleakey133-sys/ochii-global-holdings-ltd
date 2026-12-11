# OGH Insurance — Planned Ninth Group Portfolio Entity

**Portfolio entry:** OGH Insurance  
**Proposed code:** INSURANCE  
**Status:** Planned portfolio entity only; not yet a live Supabase subsidiary record.  
**Group portfolio view:** 9 entities = 8 existing subsidiary directory records + 1 planned OGH Insurance entry.

## 1. Important status distinction

The OGH executive portfolio may display OGH Insurance as its ninth planned business entity. This does not establish that a company named OGH Insurance has been incorporated, that OGH Holdings owns it, that it has directors or capital, or that it is licensed to conduct insurance business.

The existing `subsidiaries` table currently supports only `active`, `inactive` and `suspended` statuses; it does not support a `planned` state. The current authenticated role also has no INSERT grant on this table, despite an RLS insert policy. For that reason, OGH Insurance is displayed in the CEO portfolio as a visibly labelled planning entry and is not inserted into the live subsidiary register or written around the existing access controls. It is not available for employee assignments, finance postings, procurement, asset custody, consolidation or subsidiary operations.

A future live subsidiary record requires a separately reviewed status-model change and a narrowly scoped production data-entry approval. The global production-write lock remains disabled.

## 2. Kenya regulatory boundary

The Insurance Regulatory Authority (IRA) regulates and supervises insurance business in Kenya. Section 19 of the Insurance Act states that, except as otherwise provided by the Act, only a person licensed under the Act may carry on insurance business in Kenya.

The legal and licensing path depends on the intended activity. An insurer, reinsurer, broker, agent, medical insurance provider and other intermediary are not interchangeable business models and may have different licensing requirements.

Before any insurance activity is planned as operational:
- Decide whether the intended model is underwriting, reinsurance, brokerage, agency, medical insurance provision or another regulated intermediary activity.
- Establish the correct legal applicant and company/subsidiary structure.
- Confirm current IRA licensing requirements, permitted business classes and application process.
- Verify promoter/shareholder eligibility, ownership/control requirements, capital and deposit requirements, governance, fit-and-proper management, technical staffing, actuarial requirements and reinsurance arrangements where applicable.
- Obtain Kenyan legal, regulatory, actuarial and insurance-sector advice.
- Do not solicit premiums, issue policies, bind cover, represent an insurer or intermediate insurance business unless the relevant entity and persons hold the required approvals and licences.

Official references:
- Insurance Regulatory Authority — insurer registration requirements: https://ira.go.ke/925/insurer-registration-requirements/
- Kenya Law — Insurance Act (Cap. 487): https://kenyalaw.org/akn/ke/act/1985/1/eng%402023-12-11

## 3. Proposed future risk and control coverage

If the business model is underwriting or reinsurance, future risk/control taxonomy should consider:
- Licensing, regulatory reporting and regulatory capital/solvency.
- Underwriting authority, product governance, pricing and policy wording.
- Actuarial reserving, claims estimation and data quality.
- Claims handling, complaints, fraud and customer outcomes.
- Reinsurance placement, recoverables and counterparty concentration.
- Investment, liquidity, asset-liability management and market risk.
- Distribution conduct, intermediaries and commissions.
- Data protection, cybersecurity, outsourcing and business continuity.

These are future design topics only. No insurance risks, controls, budgets, capital, staff, products or performance figures have been created.

## 4. Implementation gates

1. Confirm the intended insurance business model and regulatory category.
2. Obtain a legal and regulatory feasibility review, including current IRA requirements.
3. Confirm legal name availability and incorporate the appropriate legal entity through the proper Kenyan process.
4. Establish verified ownership, beneficial ownership, directors and governance.
5. Complete applicable IRA application and approval steps before regulated operations.
6. Only then add the verified entity to the OGH subsidiary register with the correct lifecycle status and evidence relationships.
