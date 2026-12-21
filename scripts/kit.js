// Shared kit check: both sites carry their own copy of the shared design kit
// (tokens, base and component styles, fx.js, icon sprite, mark and fonts) so
// that neither repository needs the other to build. `check` validates this
// copy and, when the sibling repository sits next to it, that both copies are
// identical. `sync` copies the sibling's kit into this repository first.
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");

const root = path.resolve(__dirname, "..");
const siblingName = path.basename(root) === "Blog" ? "DaozeTang.github.io" : "Blog";
const sibling = path.join(path.dirname(root), siblingName);
const KIT = [
  "src/styles/kit/_tokens.scss",
  "src/styles/kit/_base.scss",
  "src/styles/kit/_components.scss",
  "src/scripts/fx.js",
  "src/partials/kit-sprite.liquid",
  "src/assets/kit/mark.svg",
  "src/assets/fonts/newsreader.woff2",
  "src/assets/fonts/newsreader-LICENSE.txt",
  "src/assets/fonts/geist-var.woff2",
  "src/assets/fonts/geist-mono-var.woff2",
  "src/assets/fonts/newsreader-italic.woff2",
];

const mode = process.argv[2] || "check";
assert(["check", "sync"].includes(mode), "Usage: node scripts/kit.js [check|sync]");
const hasSibling = fs.existsSync(path.join(sibling, "src/styles/kit"));

if (mode === "sync") {
  assert(hasSibling, "Sibling repository not found at " + sibling);
  for (const file of KIT) {
    const from = path.join(sibling, file);
    assert(fs.existsSync(from), "Missing in sibling: " + file);
    fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
    fs.copyFileSync(from, path.join(root, file));
  }
}

for (const file of KIT) {
  const full = path.join(root, file);
  assert(fs.existsSync(full), "Missing kit file: " + file);
  const data = fs.readFileSync(full);
  if (file.endsWith(".woff2")) assert.equal(data.subarray(0, 4).toString("latin1"), "wOF2", "Not a WOFF2 font: " + file);
  if (file.endsWith(".svg")) {
    const svg = data.toString("utf8");
    assert(svg.startsWith("<svg ") && svg.includes("viewBox="), "Invalid SVG: " + file);
    assert(!/<script\b|<foreignObject\b|(?:href|src)=['\"](?:https?:|\/\/)/i.test(svg), "SVG must be static and self-contained: " + file);
  }
  if (hasSibling) {
    const other = path.join(sibling, file);
    assert(fs.existsSync(other), file + " is missing from " + siblingName + "; run npm run kit:sync there");
    assert(data.equals(fs.readFileSync(other)), file + " differs between the two sites; sync from the intended source with npm run kit:sync");
  }
}
console.log("Shared kit · " + KIT.length + " shared files validated" + (hasSibling ? " and in sync with " + siblingName : ""));
