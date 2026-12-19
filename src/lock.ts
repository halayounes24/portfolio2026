/**
 * Locked projects: their content is published only in encrypted form
 * (public/locked/<slug>.json, made by scripts/lock.mjs). This decrypts it in
 * the browser with the passkey the visitor enters.
 *
 * A correct passkey is remembered for the rest of the browser session, so
 * the other locked projects open without asking again.
 */
import type { Asset, Project, Section } from "./projects.js";

/** What a locked project's encrypted file contains. */
export interface LockedContent {
  description: string;
  cover: string;
  coverAlt: string;
  sections?: Section[];
  gallery?: Asset[];
  credits?: { role: string; name: string }[];
}

interface Envelope {
  v: number;
  iterations: number;
  salt: string;
  iv: string;
  data: string;
}

const SESSION_KEY = "portfolio-passkey";

const bytes = (b64: string) => Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));

export class WrongPasskey extends Error {}

/** Fetch and decrypt a locked project. Throws WrongPasskey if it doesn't open. */
export async function unlock(project: Project, passkey: string): Promise<LockedContent> {
  const res = await fetch(`locked/${encodeURIComponent(project.slug)}.json`, { cache: "no-store" });
  if (!res.ok) throw new Error(`Couldn't load the locked project (${res.status}).`);
  const env = (await res.json()) as Envelope;

  const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(passkey), "PBKDF2", false, [
    "deriveKey",
  ]);
  const key = await crypto.subtle.deriveKey(
    { name: "PBKDF2", hash: "SHA-256", salt: bytes(env.salt), iterations: env.iterations },
    base,
    { name: "AES-GCM", length: 256 },
    false,
    ["decrypt"],
  );
  let plain: ArrayBuffer;
  try {
    plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: bytes(env.iv) }, key, bytes(env.data));
  } catch {
    throw new WrongPasskey();
  }
  remember(passkey);
  return JSON.parse(new TextDecoder().decode(plain)) as LockedContent;
}

export function rememberedPasskey(): string | null {
  try {
    return sessionStorage.getItem(SESSION_KEY);
  } catch {
    return null;
  }
}

function remember(passkey: string): void {
  try {
    sessionStorage.setItem(SESSION_KEY, passkey);
  } catch {
    /* private mode: the visitor will just be asked again */
  }
}
