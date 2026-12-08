# Ochii Global Holdings Ltd.

OGH's single application and deployment source is this repository's main branch.

- Application: index.html — CEO Command Centre, HR workspace and four-portal access criteria.
- Deployment: .github/workflows/deploy-ogh-main.yml — validates and deploys GitHub Pages from main.
- Documentation: docs/.
- Archived Preview prototypes: archive/preview-prototypes/ (source-only; not published).

The application retains the existing OGH Supabase project reference. Repository consolidation does not execute SQL or change Supabase schema, policies, users, functions or data.

The uploaded Executive background is retained in the repository and reconstructed by the deployment workflow; a static fallback also supports GitHub Pages branch-based builds.
