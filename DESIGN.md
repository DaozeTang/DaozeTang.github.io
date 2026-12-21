# Daoze Tang

The portrait and biography introduce Daoze before the research record. The two pointers identify Daoze and the cat. Hovering over the photograph reveals the detection boxes from `src/data/profile.yml`. The background, news, papers and team sections share a consistent heading scale and divider. Research pages use a year or institution rail.

The homepage and records styles live in `src/styles/_home.scss` and `src/styles/_records.scss`.

## Shared layout

Newsreader sets the Latin text on black or warm paper. Keep navigation, sections and the footer aligned to the hatched margins. Use the warm accent for links and the pastel cursor palette for small annotations. The dark and light themes share a cookie on dztang.net.

## Motion

`src/scripts/fx.js` draws cursors, guide lines, dimensions and selection handles in a temporary canvas above the live HTML. The overlay ignores pointer events. A single animation loop runs while elements are entering. Each target is observed until it enters the viewport once. The circular arrow in the header replays visible targets.

- Add `data-reveal` for a block, `data-reveal="type"` for short text or `data-reveal="title"` for a title that resizes after typing.
- Use `data-stage` for a containing frame whose children have separate reveals.
- Use `data-delay` in milliseconds to coordinate the initial hero sequence. Scroll reveals use a shorter stagger.
- Keep essential content in HTML. With reduced motion or JavaScript disabled, the full layout is visible immediately.

## Maintenance

Each repository builds independently. Change the shared files in one repository, run `npm run kit:sync` in the other, then run `npm run build` in each. The kit includes the SCSS under `src/styles/kit`, the cursor script, icon sprite, mark and shared typefaces. Newsreader is served locally under the SIL Open Font License in `src/assets/fonts/newsreader-LICENSE.txt`.
