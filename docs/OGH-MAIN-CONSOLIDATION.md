# OGH Main Repository Consolidation

Target repository: otienoleakey133-sys/ochii-global-holdings-ltd  
Source repository: otienoleakey133-sys/ogh-preview  
Purpose: Establish Main as the single OGH application and deployment source.

## Active application

The root index.html is based on the integrated Preview release containing the CEO Command Centre, HR workspace, four portal access cards and explicit access requirements. The compact navigation/typography refinements are incorporated. The uploaded Executive PNG is wired as the default dashboard background; the optional photo chooser remains device-local and does not upload images to Supabase. The HR workspace includes its optional local background-photo control and improved banner contrast.

## Transferred assets and reference material

- Uploaded Executive PNG, subsidiary sprite PNG and subsidiary WebP asset.
- Four-portal architecture and security documentation.
- Historical permission map and security test plan.
- Review-only SQL security proposal.
- Previous standalone portal pages and legacy executive page, preserved under archive/preview-prototypes/.

The large Executive PNG and subsidiary WebP are preserved as split base64 source chunks under assets-source/. The restore script reconstructs the binary files before validation and deployment. The subsidiary sprite PNG is preserved as a normal repository blob.

The archived portal pages are not part of the published Pages artifact. They may depend on database objects or Edge Functions that are intentionally excluded from this transfer.

## Deployment

.github/workflows/deploy-ogh-main.yml validates the active page and required assets, checks inline JavaScript syntax, and publishes the root application to GitHub Pages on pushes to main. Pull requests run validation but do not deploy.

## Supabase and security boundary

This consolidation does not create a Supabase project, change the existing project URL, execute SQL, transfer migrations, transfer Edge Functions, or change database policies or data. The active application retains the existing OGH Supabase project reference. The archived SQL proposal is not executable release code.

The four portal cards are not equivalent to four fully released data-access systems. Stakeholder access remains unavailable until a separately approved entitlement and publication model is implemented. Employee access remains subject to the existing server-side authorization and RLS controls. The CEO Command Centre continues to verify parent-level executive authorization.


## Pages source compatibility

The repository preserves the large Executive image in ordered base64 chunks under assets-source/. The Main Actions workflow reconstructs the PNG before publishing. If GitHub's branch-based Jekyll build also runs, the root _config.yml excludes documentation, archives and scripts while leaving the image chunks available; the browser fallback reconstructs the same background only when the binary PNG is missing. This keeps both deployment paths functionally consistent without publishing the archived portal prototypes.
