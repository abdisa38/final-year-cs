import assert from "node:assert/strict";
import { test } from "node:test";
import { canAccessPage, scopeWorkspace } from "../src/access.ts";
import { demo } from "../src/workspace.ts";

const person = (role) => demo.people.find((x) => x.id === role);
const scope = (role, w = demo) => scopeWorkspace(w, person(role), false);

test("role navigation exposes only the permitted workspace modules", () => {
  const allowed = {
    student: [
      "projects",
      "documents",
      "milestones",
      "supervision",
      "defense",
      "assistant",
      "library",
      "integrity",
    ],
    supervisor: ["projects", "documents", "milestones", "supervision", "library"],
    coordinator: ["projects", "assignments", "defense", "users", "analytics"],
    examiner: ["projects", "documents", "defense"],
    librarian: ["library", "archive"],
    admin: ["users", "configuration"],
  };
  const features = new Set(Object.values(allowed).flat());
  for (const [role, pages] of Object.entries(allowed)) {
    for (const page of features)
      assert.equal(canAccessPage(role, page), pages.includes(page), `${role}: ${page}`);
    assert.equal(canAccessPage(role, "settings"), true);
    assert.equal(canAccessPage(role, "unknown"), false);
  }
});

test("students and supervisors only see owned or assigned projects", () => {
  assert.deepEqual(
    scope("student").projects.map((x) => x.studentId),
    ["student"],
  );
  assert.deepEqual(
    scope("supervisor").projects.map((x) => x.supervisorId),
    ["supervisor"],
  );
  assert.deepEqual(scope("admin").projects, []);
  assert.deepEqual(scope("admin").submissions, []);
  const outside = {
    ...demo.projects[0],
    id: "out-of-department",
    department: "Information Technology",
  };
  assert.ok(
    !scope("coordinator", { ...demo, projects: [...demo.projects, outside] }).projects.some(
      (x) => x.id === outside.id,
    ),
  );
});

test("defense assignments and materials do not expose another examiner’s session or private reviews", () => {
  const own = {
    ...demo.defenses[0],
    scores: [90, 90, 90, 90, 90, 90, 90],
    comments: "Unpublished evaluation",
  };
  const other = { ...own, id: "other-session", examinerId: "other-examiner" };
  const final = {
    ...demo.submissions[0],
    id: "approved-report",
    chapter: "Final report",
    feedback: "Internal comments",
  };
  const data = { ...demo, defenses: [own, other], submissions: [...demo.submissions, final] };
  assert.deepEqual(
    scope("examiner", data).defenses.map((x) => x.id),
    [own.id],
  );
  assert.deepEqual(
    scope("examiner", data).submissions.map((x) => x.id),
    [final.id],
  );
  assert.equal(scope("examiner", data).submissions[0].feedback, undefined);
  assert.ok(
    scope("student", data).defenses.every(
      (x) => x.scores === undefined && x.comments === undefined,
    ),
  );
  const published = { ...data, defenses: [{ ...own, published: true }] };
  assert.deepEqual(scope("student", published).defenses[0].scores, own.scores);
});
