# Daoze Tang

Daoze Tang’s personal academic site: biography, research, publications, projects, registrations and collaborators. Built with Eleventy and published through GitHub Pages, with scheduled citation refreshes.

## Develop

```bash
npm install
npm run serve             # dev server with live reload
npm run build             # production build into _site/
npm run citations:refresh # re-resolve publication citation counts
npm run kit:check         # validate the shared Voltage design kit (also runs before build)
```

## Edit

| What | Where |
| --- | --- |
| Bio, education, experience, awards | `src/data/profile.yml` |
| Social/contact buttons | `src/data/social.yml` |
| Homepage sections on/off, hero tape words | `src/data/display.yml` |
| Portrait detection boxes | `src/data/profile.yml` → `portrait_detections` |
| Papers | `src/content/publications/<year>/*.md` |
| Software copyrights and patents | `src/data/registrations.yml` |
| Recent collaborators | `src/data/collaborators.yml` |
| News | `src/content/news/<year>/*.md` |
| Citation counts | `src/data/citations.json` |

Paper front matter: `title`, `date`, `venue`, `selected`, optional `highlight`, `semantic_scholar_id`, `cover`, `authors` (suffix `*` = equal contribution, `#` = corresponding), `links`, `abstract`. News front matter: `title`, `date`, optional `badge`.

CI runs `npm run citations:refresh` before `npm run build`; a local build uses the existing `src/data/citations.json` cache. Badges render in the HTML without a browser request. The refresh prefers Semantic Scholar for new papers, with OpenAlex (by DOI) as a fallback. Cached counts stay with their source, and `fetchedAt` changes only when a count changes. On pushes to `main` and daily at 06:30 UTC, the deployment workflow verifies that badges rendered for nonzero counts and commits any cache updates.

## Voltage kit

The homepage and the journal share one design kit: tokens, base and component styles, the effects script (`fx.js`, including the WebGL thermal field), the icon sprite, the `dz` mark and the fonts. Each repository carries its own copy, so neither needs the other to build. `npm run kit:check` validates the kit and, when both repositories sit side by side, confirms the copies are identical; `npm run kit:sync` copies the other site's kit into this one. Layouts and site-specific styles stay in each repository.

See `DESIGN.md` for visual conventions.

© Daoze Tang · MIT License