import {
  ArrowRight,
  Archive,
  BookOpen,
  CalendarDays,
  ClipboardCheck,
  FileCheck2,
  FileText,
  Flag,
  FolderOpen,
  GraduationCap,
  Layers3,
  LibraryBig,
  Settings2,
  ShieldCheck,
  UserRound,
  UsersRound,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Badge, Empty, IconTile, LinkButton, PageTitle, Panel, Row } from "./ui";
import type { WorkProps } from "./types";
import { dateLabel, roleNames, timeLabel } from "./workspace";

interface QueueItem {
  id: string;
  title: string;
  detail: string;
  status?: string;
}
interface Action {
  label: string;
  page: string;
  icon: LucideIcon;
}
interface StaffView {
  title: string;
  description: string;
  hero: string;
  note: string;
  icon: LucideIcon;
  actions: Action[];
  metrics: { label: string; value: number; icon: LucideIcon; page: string }[];
  queue: { title: string; description: string; empty: string; items: QueueItem[]; action: Action };
  secondary: {
    title: string;
    description: string;
    items: QueueItem[];
    empty: string;
    action: Action;
  };
}
const action = (label: string, page: string, icon: LucideIcon): Action => ({ label, page, icon });
const stat = (label: string, value: number, page: string, icon: LucideIcon) => ({
  label,
  value,
  page,
  icon,
});

function viewFor(p: WorkProps): StaffView | undefined {
  const { w, person, projects } = p;
  const projectName = (id: string) =>
    projects.find((x) => x.id === id)?.title ?? "Assigned project";
  const projectRows = (list: typeof projects) =>
    list.map((x) => ({ id: x.id, title: x.title, detail: x.department, status: x.status }));
  const defenseRows = (list: typeof w.defenses) =>
    list.map((x) => ({
      id: x.id,
      title: projectName(x.projectId),
      detail: `${dateLabel(x.date)} · ${timeLabel(x.time)} · ${x.room}`,
      status: x.published ? "Published" : x.scores ? "Assessed" : "Scheduled",
    }));
  switch (person.role) {
    case "supervisor": {
      const reviews = w.submissions.filter((x) => x.status === "In review");
      const milestones = w.milestones.filter((x) => x.state === "Submitted");
      const meetings = w.meetings
        .slice()
        .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));
      const review = action("Review submissions", "documents", FileText),
        progress = action("Review progress", "milestones", Flag),
        supervision = action("View meetings", "supervision", CalendarDays);
      return {
        title: "Supervision dashboard",
        description: "Review student work and manage milestones for your assigned projects.",
        hero: "Guide your students’ next steps.",
        note: "Review submitted chapters, approve completed milestones, and keep meeting notes in one place.",
        icon: GraduationCap,
        actions: [review, progress, supervision],
        metrics: [
          stat("Assigned projects", projects.length, "projects", FolderOpen),
          stat("Submissions awaiting review", reviews.length, "documents", FileText),
          stat("Milestones awaiting approval", milestones.length, "milestones", Flag),
        ],
        queue: {
          title: "Submission review queue",
          description: "Only documents from your assigned projects.",
          empty: "No submissions are awaiting review.",
          items: reviews.map((x) => ({
            id: x.id,
            title: x.chapter,
            detail: `${projectName(x.projectId)} · v${x.version}`,
            status: x.status,
          })),
          action: review,
        },
        secondary: {
          title: "Supervision meetings",
          description: "Planned sessions with your students.",
          empty: "No meetings have been scheduled.",
          items: meetings.map((x) => ({
            id: x.id,
            title: x.title,
            detail: `${dateLabel(x.date)} · ${timeLabel(x.time)}`,
          })),
          action: supervision,
        },
      };
    }
    case "coordinator": {
      const submitted = projects.filter((x) => x.status === "Submitted");
      const unassigned = projects.filter(
        (x) => ["Approved", "In progress"].includes(x.status) && !x.supervisorId,
      );
      const review = action("Review proposed topics", "projects", ClipboardCheck),
        assign = action("Allocate supervisors", "assignments", UsersRound),
        defense = action("Plan defenses", "defense", CalendarDays);
      return {
        title: "Department dashboard",
        description: "Oversee project approvals, supervisor allocation, and defense scheduling.",
        hero: "Keep your department on track.",
        note: "Approve research topics and confirm supervisor assignments before projects move forward.",
        icon: Layers3,
        actions: [review, assign, defense],
        metrics: [
          stat("Topics awaiting approval", submitted.length, "projects", ClipboardCheck),
          stat("Projects needing a supervisor", unassigned.length, "assignments", UsersRound),
          stat("Defense sessions", w.defenses.length, "defense", CalendarDays),
        ],
        queue: {
          title: "Topic approval queue",
          description: "Proposals submitted for your department’s decision.",
          empty: "No topics are waiting for approval.",
          items: projectRows(submitted),
          action: review,
        },
        secondary: {
          title: "Supervisor allocation",
          description: "Approved topics without a confirmed supervisor.",
          empty: "Every approved project has a supervisor.",
          items: projectRows(unassigned),
          action: assign,
        },
      };
    }
    case "examiner": {
      const pending = w.defenses.filter((x) => !x.scores && !x.published),
        assessed = w.defenses.filter((x) => x.scores || x.published);
      const defenses = action("Open assigned defenses", "defense", ClipboardCheck),
        materials = action("View defense materials", "documents", FileCheck2);
      return {
        title: "Examiner dashboard",
        description: "Prepare for assigned defenses and submit rubric-based assessments.",
        hero: "Assess the work assigned to you.",
        note: "Open a scheduled defense to see the project, venue, and evaluation rubric.",
        icon: ClipboardCheck,
        actions: [defenses, materials],
        metrics: [
          stat("Assigned defenses", w.defenses.length, "defense", CalendarDays),
          stat("Assessments outstanding", pending.length, "defense", ClipboardCheck),
          stat("Approved defense documents", w.submissions.length, "documents", FileCheck2),
        ],
        queue: {
          title: "Assigned defenses",
          description: "Sessions that still need your assessment.",
          empty: "You have no outstanding assessments.",
          items: defenseRows(pending),
          action: defenses,
        },
        secondary: {
          title: "Assessment history",
          description: "Submitted assessments and published outcomes.",
          empty: "You have not submitted an assessment yet.",
          items: defenseRows(assessed),
          action: action("View defense history", "defense", ClipboardCheck),
        },
      };
    }
    case "librarian": {
      const eligible = projects.filter(
        (x) =>
          x.status === "Completed" &&
          !w.archive.some((a) => a.projectId === x.id) &&
          w.submissions.some((d) => d.projectId === x.id),
      );
      const catalog = action("Manage resource catalog", "library", LibraryBig),
        archive = action("Manage publication archive", "archive", Archive);
      return {
        title: "Library dashboard",
        description: "Curate academic resources and manage publication of approved research.",
        hero: "Make quality research discoverable.",
        note: "Review work eligible for archiving and confirm visibility before publishing any project.",
        icon: LibraryBig,
        actions: [catalog, archive],
        metrics: [
          stat("Catalog resources", w.resources.length, "library", BookOpen),
          stat("Ready to archive", eligible.length, "archive", FileCheck2),
          stat(
            "Public archive records",
            w.archive.filter((x) => x.visibility === "Public").length,
            "archive",
            Archive,
          ),
        ],
        queue: {
          title: "Ready to archive",
          description: "Completed projects with approved final reports.",
          empty: "No completed projects are ready to archive.",
          items: projectRows(eligible),
          action: archive,
        },
        secondary: {
          title: "Catalog resources",
          description: "Recently listed academic links.",
          empty: "No catalog resources have been added.",
          items: w.resources
            .slice(-4)
            .reverse()
            .map((x) => ({ id: x.id, title: x.title, detail: x.institution, status: x.category })),
          action: catalog,
        },
      };
    }
    case "admin": {
      const accounts = action("Manage accounts", "users", UserRound),
        config = action("Configure workspace", "configuration", Settings2),
        audit = action("View audit trail", "configuration", ShieldCheck);
      return {
        title: "Administration dashboard",
        description:
          "Manage authorized accounts, academic configuration, and workflow audit records.",
        hero: "Manage access and configuration.",
        note: "Control who can use the workspace and review recent administrative activity.",
        icon: ShieldCheck,
        actions: [accounts, config, audit],
        metrics: [
          stat("Active accounts", w.people.filter((x) => x.active).length, "users", UserRound),
          stat("Configured departments", w.departments.length, "configuration", Layers3),
          stat("Academic years", w.years.length, "configuration", CalendarDays),
        ],
        queue: {
          title: "Recent audit activity",
          description: "Changes recorded by the workspace.",
          empty: "No workflow changes have been recorded.",
          items: w.audit
            .slice(-5)
            .reverse()
            .map((x) => ({ id: x.id, title: x.action, detail: dateLabel(x.date) })),
          action: audit,
        },
        secondary: {
          title: "Account status",
          description: "Accounts that are not currently active.",
          empty: "There are no suspended accounts.",
          items: w.people
            .filter((x) => !x.active)
            .map((x) => ({
              id: x.id,
              title: x.name,
              detail: roleNames[x.role],
              status: "Suspended",
            })),
          action: accounts,
        },
      };
    }
  }
}

export default function RoleDashboard(p: WorkProps) {
  const view = viewFor(p);
  if (!view) return null;
  const actions = [view.queue, view.secondary];
  return (
    <>
      <PageTitle
        title={view.title}
        text={view.description}
        eyebrow={`${roleNames[p.person.role].toUpperCase()} WORKSPACE`}
      />
      <section className={`staff-hero staff-${p.person.role}`}>
        <div>
          <span className="staff-kicker">
            <span /> YOUR WORKSPACE
          </span>
          <h2>{view.hero}</h2>
          <p>{view.note}</p>
          <button className="btn" onClick={() => p.go(view.actions[0].page)}>
            {view.actions[0].label}
            <ArrowRight size={16} />
          </button>
        </div>
        <span className="staff-emblem" aria-hidden="true">
          <view.icon strokeWidth={1.2} />
        </span>
      </section>
      <div className="stats-grid staff-metrics">
        {view.metrics.map((m, i) => (
          <button className="stat-card" key={m.label} onClick={() => p.go(m.page)}>
            <IconTile icon={m.icon} tone={["green", "blue", "violet"][i]} />
            <span className="stat-label">{m.label}</span>
            <strong className="stat-value">{m.value}</strong>
          </button>
        ))}
      </div>
      <div className="dashboard-grid staff-panels">
        {actions.map((x) => (
          <Panel key={x.title} title={x.title} subtitle={x.description}>
            {x.items.length ? (
              x.items
                .slice(0, 5)
                .map((row) => (
                  <Row
                    key={row.id}
                    icon={x.action.icon}
                    title={row.title}
                    subtitle={row.detail}
                    end={row.status && <Badge>{row.status}</Badge>}
                    onClick={() => p.go(x.action.page)}
                  />
                ))
            ) : (
              <Empty icon={x.action.icon} title={x.empty} text="" />
            )}
            <div className="staff-panel-action">
              <LinkButton onClick={() => p.go(x.action.page)}>{x.action.label}</LinkButton>
            </div>
          </Panel>
        ))}
      </div>
      <Panel title="Workspace shortcuts" subtitle="Actions available in your role.">
        <div className="quick-grid">
          {view.actions.map((x) => (
            <button key={x.label} onClick={() => p.go(x.page)}>
              <IconTile icon={x.icon} tone="green" />
              <strong>{x.label}</strong>
              <ArrowRight size={15} />
            </button>
          ))}
        </div>
      </Panel>
    </>
  );
}
