// Encrypt locked projects so they can be published on a public static site.
//
//   PASSKEY='…' node scripts/lock.mjs
//
// For each folder private/<slug>/ (git-ignored, never committed):
//   - reads content.json (description, cover, coverAlt, sections, gallery, credits)
//   - inlines any image/video it references from that folder as a data: URL
//     (paths starting with "assets/" are public files and are left as links)
//   - encrypts the whole thing with the passkey and writes public/locked/<slug>.json
//
// Encryption: PBKDF2-SHA256 (600,000 iterations, random salt) -> AES-256-GCM.
// The browser decrypts with the same passkey (src/lock.ts). Without the passkey
// the published file is unreadable.
import { webcrypto as crypto } from "node:crypto";
import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync, statSync } from "node:fs";
import { join, extname } from "node:path";

const PASSKEY = process.env.PASSKEY;
if (!PASSKEY) {
  console.error("Set PASSKEY, e.g. PASSKEY='your-passkey' node scripts/lock.mjs");
  process.exit(1);
}

const ITERATIONS = 600_000;
const MIME = { ".webp": "image/webp", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".gif": "image/gif", ".svg": "image/svg+xml", ".mp4": "video/mp4" };
const b64 = (buf) => Buffer.from(buf).toString("base64");

function inline(src, dir) {
  if (!src || /^(assets\/|data:|https?:)/.test(src)) return src;
  const file = join(dir, src);
  const type = MIME[extname(file).toLowerCase()];
  if (!type) throw new Error(`Unknown file type: ${file}`);
  return `data:${type};base64,${b64(readFileSync(file))}`;
}

async function encrypt(plaintext) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(PASSKEY), "PBKDF2", false, ["deriveKey"]);
  const key = await crypto.subtle.deriveKey(
    { name: "PBKDF2", hash: "SHA-256", salt, iterations: ITERATIONS },
    base,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt"],
  );
  const data = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(plaintext));
  return { v: 1, iterations: ITERATIONS, salt: b64(salt), iv: b64(iv), data: b64(data) };
}

const out = "public/locked";
mkdirSync(out, { recursive: true });
if (!existsSync("private")) {
  console.error("No private/ folder: nothing to encrypt.");
  process.exit(1);
}
for (const slug of readdirSync("private")) {
  const dir = join("private", slug);
  if (!statSync(dir).isDirectory()) continue;
  const content = JSON.parse(readFileSync(join(dir, "content.json"), "utf8"));
  content.cover = inline(content.cover, dir);
  for (const s of content.sections ?? []) if (s.asset) {
    s.asset.src = inline(s.asset.src, dir);
    s.asset.poster = inline(s.asset.poster, dir);
  }
  for (const a of content.gallery ?? []) a.src = inline(a.src, dir);
  const payload = await encrypt(JSON.stringify(content));
  writeFileSync(join(out, `${slug}.json`), JSON.stringify(payload));
  console.log(`locked ${slug} -> ${out}/${slug}.json (${Math.round(JSON.stringify(payload).length / 1024)} KB)`);
}
