# OGH Phase 1 — Executive Command Centre Stabilisation

**Status:** In progress — first navigation-stability change implemented; release validation and device verification pending.

## Objective

Stabilise the CEO Executive Command Centre before expanding Stakeholder or Employee workflows. The dashboard must remain navigable on mobile and desktop, show only verified source data, preserve safe account boundaries, and report unavailable data honestly.

## Implemented in this checkpoint

- Changed the primary dashboard navigation from document-flow positioning to a fixed, horizontally centred navigation bar.
- Added bottom clearance to dashboard content so the fixed navigation does not cover the last records or footer.
- Accounted for Android/browser safe-area insets and narrow mobile screens.
- Kept the existing four dashboard destinations: Home, Assets, Reports and More.
- Added deployment-time regression assertions for fixed navigation, safe-area/content clearance, and the production workflow safety flag.
- Kept `OGH_PRODUCTION_WORKFLOWS_ENABLED = false`.
- Made no Supabase schema, policy, privilege, membership, authentication-user or business-record changes.

## Existing controls retained

- CEO access remains based on a verified parent-level owner membership.
- Stakeholder access remains unavailable until its separate approval and publication controls are implemented.
- Employee access remains restricted to an active staff/manager appointment with a single subsidiary scope.
- Corporate registry and governance views continue to use authenticated Supabase reads and RLS.
- Dashboard background photo selection remains browser-local; it is not synchronised between devices or users.
- Empty or inaccessible employee, project, financial and country metrics must not be replaced with invented values.

## Verification required before Phase 1 can be marked complete

1. GitHub Actions validation must pass for the exact Main commit, including inline JavaScript syntax and asset checks.
2. On Android, confirm the bottom navigation remains visible while scrolling Home, Assets, Reports and More.
3. Confirm the fixed bar does not obscure the final content, footer controls or form submit buttons.
4. Confirm navigation switches to the correct view and returns the viewport to the top.
5. Confirm the Executive background image loads and the photo selector still applies a selected image on Home and HR.
6. Confirm CEO login, role restrictions, corporate registry and honest empty/error states.
7. Confirm Public Home remains absent and Stakeholder remains unavailable pending its approved design.

## Remaining Phase 1 work

- Complete the Android visual and interaction regression checks above.
- Review CEO Home metrics and each data-loading/error state against the live authorised source tables.
- Verify all primary dashboard destinations, subsidiary workspace transitions and HR/report views.
- Resolve any reproducible defects found without weakening RLS, membership checks or the production workflow safety gate.

**Release rule:** A successful GitHub deployment confirms the code passed automated checks and was published. It does not replace real-device verification of the rendered interface or prove that every authenticated data path works.
