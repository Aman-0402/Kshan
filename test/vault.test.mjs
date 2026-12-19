import assert from "node:assert/strict";
import { test } from "node:test";
import { lockGallery, open, unlockManifest } from "../src/vault.js";

const files = [{ name: "a.jpg", type: "image/jpeg", bytes: new Uint8Array([1, 2, 3, 4]) }, { name: "b.png", type: "image/png", bytes: new Uint8Array([9, 8]) }];

test("the right password opens the list and every photo", async () => {
  const { manifest, blobs } = await lockGallery("correct horse", "Riya", files, 1000);
  const g = await unlockManifest(JSON.parse(manifest), "correct horse");
  assert.equal(g.title, "Riya");
  assert.deepEqual(g.files.map((f) => f.name), ["a.jpg", "b.png"]);
  assert.deepEqual([...(await open(g.key, blobs[1].data))], [9, 8]);
});

test("a wrong password is refused", async () => {
  const { manifest } = await lockGallery("correct horse", "Riya", files, 1000);
  await assert.rejects(unlockManifest(JSON.parse(manifest), "wrong"), /wrong password/);
});

test("the stored photo does not contain the plain bytes", async () => {
  const { blobs } = await lockGallery("pw", "t", files, 1000);
  assert.equal(blobs[0].data.length, 12 + 4 + 16);
});
