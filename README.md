# Ochii Global Holdings Ltd.

OGH's single application and deployment source is this repository's main branch.

- Application: index.html — CEO Command Centre, HR workspace, verified Public Information Portal and four-portal access criteria.
- Deployment: .github/workflows/deploy-ogh-main.yml — validates and deploys GitHub Pages from main.
- Documentation: docs/ (including the Public Information Portal release and security reviews).
- Archived Preview prototypes: archive/preview-prototypes/ (source-only; not published).

The application retains the existing OGH Supabase project reference. Repository consolidation does not execute SQL or change Supabase schema, policies, users, functions or data.

The uploaded Executive background is retained in the repository and reconstructed by the deployment workflow; a static fallback also supports GitHub Pages branch-based builds.
