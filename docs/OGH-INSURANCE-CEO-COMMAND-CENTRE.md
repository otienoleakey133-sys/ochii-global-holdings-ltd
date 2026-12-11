# OGH Insurance — CEO Command Centre Blueprint

**Status:** Planned portfolio entity · CEO planning workspace only  
**Portfolio code:** INSURANCE  
**Legal status:** Not verified as an incorporated subsidiary  
**Regulatory status:** No insurance licence or approval is represented as held  
**Data status:** No insurance products, policies, premiums, customers, claims, capital or financial performance records created

## Purpose
The OGH Insurance workspace establishes a structured planning foundation for a possible insurance-sector business. It follows the group subsidiary dashboard pattern while adding insurance-specific business model, product, underwriting, claims, actuarial, reinsurance, regulatory, risk and control considerations.

## Strategic decision gate
The business model must be selected before the regulatory pathway can be finalised:
- Risk-carrying insurer/underwriter
- Insurance broker or intermediary
- Agency/distribution model
- Another legally permitted insurance-related model, subject to advice and regulator confirmation

These models are not interchangeable. Product classes and target markets remain undecided pending feasibility and regulatory review.

## Proposed operating functions
Strategy and corporate development; product/pricing/actuarial; underwriting and risk selection; claims and customer care; distribution and partnerships; risk/compliance/legal; finance/treasury/investments; technology/data/security.

These are proposed functions, not active departments or staff appointments.

## Risk and control design
Key domains include licensing and regulatory capital; underwriting and pricing; claims and technical reserves; reinsurance and counterparty exposure; investments and liquidity; conduct, fraud and complaints; privacy and cybersecurity; business continuity.

## Development sequence
1. Define model and market feasibility.
2. Establish legal structure and governance.
3. Confirm IRA pathway and model-specific requirements.
4. Design products, policies, systems and controls.
5. Verify evidence, permissions and operational readiness.
6. Consider launch only after all required licences and approvals are granted.

## Kenya regulatory boundary
The Insurance Act restricts carrying on insurance business to appropriately licensed persons, subject to the Act. The relevant route depends on the actual activity. Official references:
- IRA insurer registration requirements: https://ira.go.ke/925/insurer-registration-requirements/
- Kenya Law, Insurance Act: https://kenyalaw.org/akn/ke/act/1985/1/eng%402023-12-11

No solicitation, quotations, underwriting, policy issuance, premium collection, brokerage or claims settlement is enabled by this planning workspace.

## Implementation boundary
No Supabase table, row, grant, RLS policy, trigger, storage bucket or production workflow was changed. The existing subsidiary register remains at eight records. OGH Insurance remains a ninth planned portfolio entity outside the subsidiary register. `OGH_PRODUCTION_WORKFLOWS_ENABLED=false` remains unchanged.
