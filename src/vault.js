// Password-locked photo galleries on a static site. Works the same in the browser and in Node 22 (WebCrypto).
// Each photo and the photo list are encrypted with AES-GCM; the key comes from the password with PBKDF2.
// The files can sit on any file host: without the password they are noise.

export const ITER = 310000;

const enc = new TextEncoder();
const dec = new TextDecoder();

export const toB64 = (bytes) => {
  let s = "";
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s);
};
export const fromB64 = (text) => Uint8Array.from(atob(text), (c) => c.charCodeAt(0));

export async function deriveKey(password, salt, iter = ITER) {
  const base = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey({ name: "PBKDF2", salt, iterations: iter, hash: "SHA-256" }, base, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
}

/** iv (12 bytes) followed by the ciphertext. */
export async function seal(key, bytes) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const body = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, bytes));
  const out = new Uint8Array(12 + body.length);
  out.set(iv);
  out.set(body, 12);
  return out;
}

/** Throws when the key is wrong or the bytes were changed. */
export async function open(key, sealed) {
  const bytes = sealed instanceof Uint8Array ? sealed : new Uint8Array(sealed);
  return new Uint8Array(await crypto.subtle.decrypt({ name: "AES-GCM", iv: bytes.slice(0, 12) }, key, bytes.slice(12)));
}

/** Builds manifest.json text plus the encrypted file bodies. files: [{ name, type, bytes }] */
export async function lockGallery(password, title, files, iter = ITER) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const key = await deriveKey(password, salt, iter);
  const list = [];
  const blobs = [];
  for (let i = 0; i < files.length; i++) {
    const f = `${String(i + 1).padStart(3, "0")}.bin`;
    list.push({ f, name: files[i].name, type: files[i].type });
    blobs.push({ f, data: await seal(key, files[i].bytes) });
  }
  const index = await seal(key, enc.encode(JSON.stringify({ title, files: list })));
  return { manifest: JSON.stringify({ v: 1, iter, salt: toB64(salt), index: toB64(index) }), blobs };
}

/** Opens a manifest with the password. Throws "wrong password" when it does not fit. */
export async function unlockManifest(manifest, password) {
  if (manifest?.v !== 1) throw new Error("unknown gallery format");
  const key = await deriveKey(password, fromB64(manifest.salt), manifest.iter);
  try {
    return { key, ...JSON.parse(dec.decode(await open(key, fromB64(manifest.index)))) };
  } catch {
    throw new Error("wrong password");
  }
}
