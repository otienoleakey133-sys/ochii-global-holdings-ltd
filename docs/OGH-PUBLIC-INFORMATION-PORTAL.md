# OGH Public Information Portal — First Release

**Status:** Implemented, validated and deployed from `main` on 2026-12-09.  
**Application:** `index.html`  
**Data model:** Static, reviewed public-facing content only.  
**Supabase:** No schema, policy, grant, function, user or record changes.

## What is available

The Public portal now opens after a user signs in with a verified Public account and the existing OGH profile/email identity check succeeds.

It presents:
- A corporate introduction and OGH's stated strategic engine.
- The stated group principles.
- The eight portfolio areas: Capital Markets, Financial Services, Healthcare Group, Infrastructure, Agri Ventures, Technologies, Energy and Media.
- Clear disclosures about what the portal does not establish.
- A notice that stakeholder disclosures are not yet published.
- A notice that official contact channels have not yet been assigned.

## Access isolation

- The public portal has its own `publicView` view allowlist entry.
- Public users do not receive CEO or Employee navigation.
- The public authentication path returns immediately after verified profile/email checks.
- It does not query memberships, companies, subsidiaries, departments, HR, board, project, audit or financial registers.
- It does not write to Supabase.
- The public navigation exposes only the Public Home view.
- The shared Sign out control remains available.

The public account is not a membership, staff appointment, stakeholder approval or executive entitlement. Portal selection alone never grants internal access.

## Disclosure and legal boundaries

The portfolio descriptions are high-level statements of OGH's intended group portfolio. They are not claims that each portfolio company is separately incorporated, licensed, funded, operational or commercially available.

The portal does not publish financial performance, employee or client totals, investment returns, financial products, securities offers or fundraising invitations. It does not solicit deposits or sensitive financial/personal information.

Official contact details are withheld until authorised contact channels are assigned and approved for publication.

## Stakeholder portal remains a separate release gate

The Stakeholder portal is not enabled by this release. Before activation, OGH must approve:
1. Stakeholder categories and eligibility.
2. A documented approval / revocation process and accountable approvers.
3. The exact disclosure catalogue and confidentiality classification.
4. Per-record and per-subsidiary access scope.
5. RLS policies and server-side enforcement.
6. Investor application and document handling, privacy notices and retention rules.
7. Auditable approval, disclosure and revocation events.
8. A tested negative-access matrix for public, stakeholder, employee and CEO accounts.

No investment application, subscription, transaction, funding, securities offer or financial advice workflow is enabled.

## Deployment tests

The Main Pages workflow now checks that:
- The public view, stated portfolio areas and disclosures are present.
- The public access branch appears before the private company/membership lookup.
- Public activation performs no direct Supabase table query.
- The public role label is distinct.
- Existing portal and dashboard photo controls remain present.

- Main deployment workflow run #44 completed successfully: https://github.com/otienoleakey133-sys/ochii-global-holdings-ltd/actions/runs/48307820262
- Source validation, uploaded-image checks, inline JavaScript syntax validation, Pages artifact upload and GitHub Pages deployment all completed successfully.
- Manual mobile/browser acceptance testing is still required.
