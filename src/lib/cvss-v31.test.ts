import assert from "node:assert/strict";
import test from "node:test";
import { cvssV31Base, cvssV31Display, labRatings } from "./cvss-v31.ts";

test("all five published vectors produce their display scores", () => {
  assert.deepEqual(labRatings.map(({ score }) => score), ["7.1", "7.7", "7.7", "8.2", "6.1"]);
  assert.equal(labRatings[4].severity, "Medium");
});

test("CVSS severity handles zero and scope-changed maximum", () => {
  assert.deepEqual(cvssV31Display("CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:N/I:N/A:N"),
    { base: 0, score: "0.0", severity: "None" });
  assert.equal(cvssV31Base("CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:C/C:H/I:H/A:H"), 10);
});

test("invalid or repeated base metrics are rejected", () => {
  assert.throws(() => cvssV31Base("CVSS:3.1/AV:N/AV:N"));
  assert.throws(() => cvssV31Base("CVSS:3.1/AV:N/AC:bogus/PR:N/UI:N/S:C/C:H/I:H/A:H"));
});
