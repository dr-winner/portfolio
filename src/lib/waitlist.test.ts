import test from "node:test";
import assert from "node:assert/strict";
import { academyApplicationHref } from "./academy-application.ts";
import { GET, POST } from "../app/api/waitlist/route.ts";
import { academyCohort } from "../content/academy.ts";
import { academyChapters } from "../content/academy-lessons.ts";

test("interactive academy studio curriculum integrity", () => {
  assert.equal(academyChapters.length, 3, "Curriculum must have 3 structured chapters");
  const allLessons = academyChapters.flatMap((ch) => ch.lessons);
  assert.equal(allLessons.length, 11, "Curriculum must feature 11 comprehensive lessons");

  for (const lesson of allLessons) {
    assert.ok(lesson.id, "Lesson must have an id");
    assert.ok(lesson.title, "Lesson must have a title");
    assert.ok(lesson.steps.length >= 4, `Lesson ${lesson.id} must have at least 4 steps`);
    for (const step of lesson.steps) {
      assert.ok(step.title, "Step must have title");
      assert.ok(step.explanation, "Step must have explanation");
      assert.ok(step.hudMetrics.length >= 4, "Step must have at least 4 HUD metrics");
      assert.ok(step.diff.length > 0, "Step must provide code/state diff");
    }
  }
});

test("academy cohort content integrity", () => {
  assert.equal(academyCohort.modules.length, 4, "Cohort must have 4 core modules");
  for (const mod of academyCohort.modules) {
    assert.ok(mod.id, "Module must have an id");
    assert.ok(mod.title, "Module must have a title");
    assert.ok(mod.domain, "Module must specify domain");
    assert.ok(mod.skills.length > 0, "Module must list skills");
    assert.ok(mod.labProject.deliverable, "Module must have a deliverable");
  }
  assert.ok(academyCohort.faqs.length >= 4, "Must have comprehensive FAQs");
});

test("the academy application link opens a draft with a stable recipient and encoded text", () => {
  const url = new URL(academyApplicationHref("cohort@example.com"));
  assert.equal(url.protocol, "mailto:");
  assert.equal(url.pathname, "cohort@example.com");
  assert.deepEqual(Array.from(url.searchParams.keys()), ["subject", "body"]);
  assert.match(url.searchParams.get("subject") ?? "", /Mentorship Cohort Application/);
  assert.match(url.searchParams.get("body") ?? "", /Learning focus \(AppSec, AI\/LLM security, or both\):/);
});

test("the retired waitlist never reports that applications were stored", async () => {
  for (const handler of [GET, POST]) {
    const response = handler();
    assert.equal(response.status, 410);
    assert.equal(response.headers.get("cache-control"), "no-store");
    const body = await response.json();
    assert.equal(body.status, "retired");
    assert.equal(body.academyPath, "/academy");
    assert.match(body.error, /email draft/);
    assert.ok(!("count" in body));
    assert.ok(!("success" in body));
  }
});
