// Locks a folder of photos into a password-protected gallery for the client page.
//   node tools/make-gallery.mjs --from <folder> --title "Riya's wedding" [--id riya-wedding] [--password ...] [--out public/client]
// Prints the page link and the password. Without --password a random one is made.
import { randomBytes } from "node:crypto";
import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { extname, join } from "node:path";
import { lockGallery } from "../src/vault.js";

const TYPES = { ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp", ".avif": "image/avif" };
const arg = (n) => { const i = process.argv.indexOf(`--${n}`); return i > 0 ? process.argv[i + 1] : undefined; };

const from = arg("from");
const title = arg("title") ?? "Your photos";
if (!from) { console.error("Usage: node tools/make-gallery.mjs --from <folder> --title <title> [--id <id>] [--password <pw>] [--out <dir>]"); process.exit(1); }
const id = (arg("id") ?? randomBytes(5).toString("hex")).toLowerCase().replace(/[^a-z0-9-]/g, "-");
const password = arg("password") ?? randomBytes(9).toString("base64url");
const out = join(arg("out") ?? "public/client", id);

const names = (await readdir(from)).filter((n) => TYPES[extname(n).toLowerCase()]).sort();
if (!names.length) { console.error("No photos (jpg, png, webp, avif) in that folder."); process.exit(1); }
const files = [];
for (const name of names) files.push({ name, type: TYPES[extname(name).toLowerCase()], bytes: new Uint8Array(await readFile(join(from, name))) });

const { manifest, blobs } = await lockGallery(password, title, files);
await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });
await writeFile(join(out, "manifest.json"), manifest);
for (const b of blobs) await writeFile(join(out, b.f), b.data);
console.log(`${names.length} photos locked in ${out}\nGallery code: ${id}\nPassword:     ${password}\nLink:         client/?g=${id}`);
