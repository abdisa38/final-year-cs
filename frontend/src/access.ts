import type { Person, Role, Workspace } from "./workspace";

const rolePages: Record<Role, readonly string[]> = {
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
const sharedPages = ["overview", "notifications", "settings", "help"];
export const canAccessPage = (role: Role, page: string) =>
  sharedPages.includes(page) || rolePages[role].includes(page);

export function pageLabel(role: Role, key: string, label: string) {
  const labels: Partial<Record<Role, Record<string, string>>> = {
    student: { projects: "My project" },
    supervisor: {
      projects: "Assigned projects",
      documents: "Review queue",
      supervision: "Supervision meetings",
      milestones: "Progress reviews",
    },
    coordinator: {
      projects: "Topic approvals",
      assignments: "Supervisor allocation",
      defense: "Defense planning",
      users: "Department directory",
      analytics: "Department reports",
    },
    examiner: {
      projects: "Assigned projects",
      documents: "Defense materials",
      defense: "Defense & assessment",
    },
    librarian: { library: "Resource catalog", archive: "Publication archive" },
    admin: { configuration: "Configuration & audit", users: "Account management" },
  };
  return labels[role]?.[key] ?? label;
}

// This limits UI visibility. Express must independently authorize each read and write.
export function scopeWorkspace(w: Workspace, person: Person, live: boolean): Workspace {
  const { id, role, department } = person;
  const projects = w.projects.filter((p) => {
    switch (role) {
      case "student":
        return p.studentId === id;
      case "supervisor":
        return p.supervisorId === id;
      case "coordinator":
        return live || p.department === department;
      case "examiner":
        return w.defenses.some((d) => d.projectId === p.id && d.examinerId === id);
      case "librarian":
        return ["Completed", "Archived"].includes(p.status);
      case "admin":
        return false;
    }
  });
  const ids = new Set(projects.map((p) => p.id));
  const allowsDocuments = ["student", "supervisor", "examiner", "librarian"].includes(role);
  const submissions = allowsDocuments
    ? w.submissions
        .filter(
          (d) =>
            ids.has(d.projectId) &&
            (role === "examiner"
              ? d.status === "Approved" && ["Final report", "Defense slides"].includes(d.chapter)
              : role === "librarian"
                ? d.status === "Approved" && d.chapter === "Final report"
                : true),
        )
        .map((d) =>
          role === "examiner" || role === "librarian"
            ? { ...d, feedback: undefined, feedbackAuthor: undefined }
            : d,
        )
    : [];
  const defenses = ["student", "coordinator", "examiner"].includes(role)
    ? w.defenses
        .filter((d) => ids.has(d.projectId) && (role !== "examiner" || d.examinerId === id))
        .map((d) =>
          role === "student" && !d.published ? { ...d, scores: undefined, comments: undefined } : d,
        )
    : [];
  const people = ["coordinator", "admin"].includes(role)
    ? w.people.filter((p) => role === "admin" || live || p.department === department)
    : w.people.filter(
        (p) =>
          p.id === id ||
          projects.some((x) =>
            role === "supervisor"
              ? x.studentId === p.id
              : role === "student" && x.supervisorId === p.id,
          ) ||
          defenses.some((d) => d.examinerId === p.id),
      );
  return {
    ...w,
    people,
    projects,
    submissions,
    defenses,
    milestones: ["student", "supervisor", "coordinator"].includes(role)
      ? w.milestones.filter((m) => ids.has(m.projectId))
      : [],
    meetings: ["student", "supervisor"].includes(role)
      ? w.meetings.filter((m) => ids.has(m.projectId))
      : [],
    notices: w.notices.filter((n) => !n.recipientId || n.recipientId === id),
    resources: canAccessPage(role, "library") ? w.resources : [],
    archive: role === "librarian" ? w.archive : [],
    integrity: role === "student" ? w.integrity : [],
    supervisors:
      role === "coordinator"
        ? w.supervisors.filter((s) => people.some((p) => p.id === s.personId))
        : [],
    audit: role === "admin" ? w.audit : [],
  };
}
