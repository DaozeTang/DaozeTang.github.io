# Voltage · dztang.net

A loud, kinetic introduction: the person first, the research record after. The homepage and the journal share one design kit and look like two rooms of the same building.

## Visual language

The hero sets an oversized Unbounded name over a live **thermal field** — a WebGL heat map of warped noise with contour lines that drifts slowly and warms up under the pointer. The portrait sits in a tilted glass "detector" card with bounding boxes (`profile.yml → portrait_detections`), a nod to the computer-vision work.

Below the fold the page turns into a calm dark (or paper) canvas: a bento of education, experience and a volt honors card; an editorial news list; paper cards with gradient model names; and a teal field panel for the research group with counting statistics.

| Role | Colour |
| --- | --- |
| Ink (dark ground) | `#09090d` |
| Paper (light ground) | `#f2f0ea` |
| Volt (primary accent) | `#d6ff3d` |
| Hot pink | `#ff3d8a` |
| Teal (filled accents) | `#28786c` |
| Deep teal (light-theme text and links) | `#216e62` |
| Cyan | `#33e1ff` |
| Orange | `#ff7a2e` |

Unbounded is the display face, Geist the text face, Geist Mono labels data and code, and Instrument Serif italic supplies the single soft word in each heading. Dark is the house look; light is a full sibling that keeps every accent.

## Interaction

Content reveals on scroll, cards carry a pointer spotlight, the portrait card tilts, primary buttons are magnetic, and the theme switch wipes the page in a circle from the toggle (View Transitions). Project filters slide a pill between roles; the year rail follows the reader.

Everything is progressive: without JavaScript the page is complete and the field shows a static gradient; with reduced motion the field renders one still frame and nothing animates in. Keyboard focus stays visible.

## Shared kit

Both repositories carry identical copies of the Voltage kit: `src/styles/kit/` (tokens, base, components), `src/scripts/fx.js`, `src/partials/kit-sprite.liquid`, `src/assets/kit/mark.svg` and the four WOFF2 fonts in `src/assets/fonts/`. `npm run kit:check` (also run by `build`) validates them and confirms both copies match when the sibling repository is present; `npm run kit:sync` copies the sibling's kit in. Site-specific styles live in `src/styles/_home.scss` and `_records.scss`.

The favicon, touch icon and social card (`src/assets/og.png`) use the `dz` monogram and the thermal field.
