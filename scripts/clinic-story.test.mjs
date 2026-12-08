import assert from "node:assert/strict";
import test from "node:test";
import { clinicBeats, clinicScene } from "../src/components/academy/clinic-story.ts";

test("each Clinic moment uses its own route topology and accessible scene labels", () => {
  const scenes = clinicBeats.map(({ id }) => clinicScene(id, {}));
  assert.equal(scenes.length, 5);
  assert.equal(new Set(scenes.map(({ routes }) => routes.map(({ d }) => d).join("|"))).size, scenes.length);
  for (const scene of scenes) {
    assert.ok(scene.title && scene.note);
    assert.ok(scene.nodes.every(({ title, label }) => title && label));
  }
});

test("front-desk choices preserve the distinction between waiting, anonymous queueing and unsafe disclosure", () => {
  const quiet = clinicScene("queue", { queue: "wait" });
  const local = clinicScene("queue", { queue: "placeholder" });
  const unsafe = clinicScene("queue", { queue: "cache" });
  assert.deepEqual([quiet.tone, local.tone, unsafe.tone], ["hold", "safe", "risk"]);
  assert.match(local.note, /No patient record needs to open/);
  assert.ok(unsafe.routes.every(({ tone }) => tone !== "safe"));
});

test("records remain closed during the outage, and reconnection requires a fresh access decision", () => {
  for (const role of ["verify", "readonly"]) {
    const scene = clinicScene("role", { role });
    assert.equal(scene.nodes.find(({ glyph }) => glyph === "records")?.label, "Not opened");
    assert.ok(scene.routes.every(({ tone }) => tone !== "safe"));
  }
  for (const assistant of ["generic", "cached"]) {
    const scene = clinicScene("assistant", { assistant });
    assert.equal(scene.nodes.find(({ glyph }) => glyph === "records")?.label, "Not retrieved");
    assert.equal(scene.routes.at(-1)?.tone, assistant === "generic" ? "hold" : "risk");
  }
  const restore = clinicScene("restore", { queue: "placeholder", role: "readonly", assistant: "cached" });
  assert.deepEqual(restore.values, ["Online", "Check current scope"]);
  assert.match(restore.note, /after verification/);
  assert.equal(restore.nodes.find(({ glyph }) => glyph === "records")?.label, "Only if authorized");
  assert.match(clinicScene("restore", {}).note, /No offline ticket/);
});
