# OGH Standard Group Chart of Accounts — Working Draft

## Purpose
Establish a common account-code framework for Ochii Global Holdings Ltd. and its eight proposed subsidiaries. The draft is a management design reference, not an adopted accounting policy or evidence that any entity has commenced trading.

## Agreed financial framework decisions
- Financial year: 1 January to 31 December.
- Functional currency: USD.
- Group reporting currency: USD.
- Accounting basis: accrual.
- Consolidation method: pending determination until legal ownership and control are evidenced.

These are user-confirmed design decisions. They have not been written as active settings or accounting policies in Supabase.

## Proposed account-code architecture
The CEO Finance workspace now displays a 57-row draft reference. It contains:
- Assets: 1000–1999.
- Liabilities: 2000–2999.
- Equity: 3000–3999.
- Revenue: 4000–4999.
- Cost of sales: 5000–5999.
- Operating expenses: 6000–6999.
- Other income: 7000–7999.
- Finance costs: 8000–8999.
- Tax and exceptional items: 9000–9999.

The reference distinguishes parent headings (non-postable) from proposed posting accounts, and indicates account type, normal balance and intended purpose. It includes proposed intercompany receivable/payable accounts, but the reference alone does not implement counterparty tracking or consolidation eliminations.

## Important accounting design qualifications
1. The template is a starting point. Not every account is applicable to every subsidiary.
2. Subsidiary-specific subaccounts should be added only where supported by the entity's actual business model and reporting needs.
3. Parent headings must remain non-postable. Journal lines must use approved active postable accounts only.
4. Account codes do not themselves establish legal ownership, recognition, measurement, tax treatment or regulatory compliance.
5. USD functional and reporting currency does not remove Kenyan statutory, tax, payroll or other local-currency obligations.
6. The chart requires review against the accounting standards and statutory requirements applicable to each entity, including industry-specific requirements, before adoption.
7. The consolidation method remains pending until ownership and control are verified.

## Implementation boundary and current state
- The reference is presented in the CEO Finance > Chart of Accounts workspace.
- It is explicitly labelled as a working draft and not yet approved.
- It is not inserted into `public.ogh_finance_accounts`.
- No account balances, opening balances, journal entries or subsidiary ledgers were created.
- No Supabase schema, RLS policy, grant, trigger or database record was changed.
- `OGH_PRODUCTION_WORKFLOWS_ENABLED` remains `false`; finance writes and journal posting remain blocked.

## Next steps before database adoption
1. Review the proposed account list with a qualified accountant familiar with the applicable Kenyan and international reporting requirements.
2. Confirm which accounts are relevant to the holding company and each subsidiary.
3. Agree account-code conventions, subsidiary dimensions, counterparty tracking and intercompany reconciliation/elimination design.
4. Approve the chart as a controlled draft and identify the effective date.
5. Only after separate explicit authorisation, load approved account master records through the existing controlled finance workflow. Opening balances must be supported by source records and must not be fabricated.

## Verification
Automated CI checks verify that the draft panel, its key account-code ranges, 57-row count, draft-only warning and global write lock remain present. CI does not establish accounting correctness, live database insertion, or manual Android acceptance.
