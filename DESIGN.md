# Field Press · Personal fieldbook

Introduce the person before showing the catalogue. Open with Daoze, his photograph, and a short first-person introduction; follow with education and experience before research records.

## Visual language

An oversized serif name faces the mounted photograph and a printed fern. The muted straw sheet and slight rotation distinguish the photograph from publication figures, which stay flat and undistorted.

| Role | Colour |
| --- | --- |
| Paper | `#f5f1e4` |
| Forest ink | `#173d32` |
| Straw | `#f3df89` |
| Rust | `#914526` |

Use serif type for editorial hierarchy, sans for navigation and running text, and monospace for code. Dark mode changes the reading surface, not the meaning of an accent.

## Interaction

The original photograph is a static plate. The introduction flows directly into the background section, where a timeline groups education and experience and a separate sheet lists honors. Project filters and year navigation work on the same server-rendered records without fetching remote data.

Both sites keep primary links usable without JavaScript. Reduced-motion mode bypasses decorative animation; keyboard focus must remain visible.

## Artwork and maintenance

Original SVG plates and sprig are local to `src/assets/field/`. The fern and cosmos are illustrations, not research figures. The favicon and touch icon derive from the sprig; the social card uses the site palette, title and botanical plate. The mounted portrait uses the original photograph, `src/assets/images/profile/daoze-tang.jpg`.

Use `npm run theme:check` to validate the shared vector assets. Site-specific styles remain independent.
