// Validate the self-contained botanical plates used by both Field Press sites.
// Run `npm run theme:sync` in the receiving repository after editing the other copy.
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const root = path.resolve(__dirname, "..");
const sibling = path.join(path.dirname(root), path.basename(root) === "Blog" ? "DaozeTang.github.io" : "Blog");
const names = ["fern.svg", "bloom.svg", "mark.svg"];
const asset = (repo, name) => path.join(repo, "src/assets/field", name);
const mode = process.argv[2] || "check";
assert(["check", "sync"].includes(mode), "Expected check or sync");
if (mode === "sync") {
  for (const name of names) assert(fs.existsSync(asset(sibling, name)), "Missing sibling plate: " + name);
  for (const name of names) fs.copyFileSync(asset(sibling, name), asset(root, name));
}
for (const name of names) {
  const svg = fs.readFileSync(asset(root, name), "utf8");
  assert(svg.startsWith("<svg ") && svg.includes("viewBox=") && svg.trimEnd().endsWith("</svg>"), "Invalid plate: " + name);
  assert(!/<script\b|<foreignObject\b|(?:href|src)=['"](?:https?:|\/\/)/i.test(svg), "Plate must be static and self-contained: " + name);
  if (fs.existsSync(asset(sibling, name))) assert.equal(svg === fs.readFileSync(asset(sibling, name), "utf8"), true, name + " differs between sites; sync from the intended source");
}
console.log("Field Press · three botanical assets validated");
