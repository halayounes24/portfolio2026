// Cache-busting: after a build, add ?v=<hash> to every CSS/JS reference in
// dist/ so browsers always fetch the latest files after a deploy instead of
// reusing stale copies. The hash changes only when CSS/JS contents change.
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const DIST = "dist";

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

const files = walk(DIST);
const assets = files.filter((f) => /\.(css|js)$/.test(f)).sort();

const hash = createHash("sha256");
for (const f of assets) hash.update(f).update(readFileSync(f));
const v = hash.digest("hex").slice(0, 10);

// HTML: href="x.css" / src="x.js" (local files only)
const htmlRef = /((?:href|src)=")((?!https?:|\/\/)[^"?#]+\.(?:css|js))"/g;
// JS: import … from "./x.js"
const jsImport = /(from\s+["'])(\.{1,2}\/[^"'?]+\.js)(["'])/g;

for (const f of files) {
  if (f.endsWith(".html")) {
    const s = readFileSync(f, "utf8");
    writeFileSync(f, s.replace(htmlRef, `$1$2?v=${v}"`));
  } else if (f.endsWith(".js")) {
    const s = readFileSync(f, "utf8");
    writeFileSync(f, s.replace(jsImport, `$1$2?v=${v}$3`));
  }
}

// Media: images/videos named in JS/HTML (e.g. `${F}comp-01.webp`) get a
// ?v=<hash> of the matching file(s) in dist/assets, so a replaced image is
// fetched fresh instead of served from a stale cache. Matched by file name;
// when several folders share a name (cover.webp) the hash covers them all.
const media = files.filter((f) => f.includes(`${DIST}/assets/`) && /\.(webp|jpe?g|png|gif|mp4|svg)$/.test(f));
const byName = new Map();
for (const f of media) {
  const name = f.split("/").pop();
  byName.set(name, [...(byName.get(name) ?? []), f]);
}
const mediaHash = new Map();
for (const [name, paths] of byName) {
  const h = createHash("sha256");
  for (const p of paths.sort()) h.update(readFileSync(p));
  mediaHash.set(name, h.digest("hex").slice(0, 8));
}
const mediaRef = /([\w.-]+\.(?:webp|jpe?g|png|gif|mp4|svg))(?=[`"'])/g;
let stamped = 0;
for (const f of files.filter((f) => /\.(js|html)$/.test(f))) {
  const s = readFileSync(f, "utf8");
  const out = s.replace(mediaRef, (m, name) => {
    const h = mediaHash.get(name);
    if (!h) return m;
    stamped++;
    return `${name}?v=${h}`;
  });
  if (out !== s) writeFileSync(f, out);
}

console.log(`stamped CSS/JS references with ?v=${v}, ${stamped} media references`);
