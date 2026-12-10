import { useState } from "react";
import {
  ArrowDownToLine,
  CalendarDays,
  Check,
  ChevronRight,
  ClipboardCheck,
  FileText,
  Flag,
  FolderOpen,
  MessageSquare,
  Plus,
  UploadCloud,
  Users,
} from "lucide-react";
import type { WorkProps } from "./types";
import type { Milestone, Project, Submission } from "./workspace";
import { approvedProgress, chapters, dateLabel, id, safeUrl, timeLabel, today } from "./workspace";
import {
  Badge,
  Empty,
  Field,
  IconTile,
  PageTitle,
  Panel,
  Row,
  downloadText,
  submitForm,
  text,
  FormFooter,
} from "./ui";
import { live } from "./api";

function options(items: string[]) {
  return items.map((x) => <option key={x}>{x}</option>);
}
export function createProject(p: WorkProps, current?: Project) {
  p.open(
    current ? "Edit project details" : "Register a research project",
    <form
      className="form-stack"
      onSubmit={submitForm(async (f) => {
        const project: Project = {
          ...current,
          id: current?.id ?? id(),
          studentId: p.person.id,
          title: text(f, "title"),
          abstract: text(f, "abstract"),
          department: text(f, "department"),
          area: text(f, "area"),
          type: text(f, "type"),
          year: text(f, "year"),
          problem: text(f, "problem"),
          objectives: text(f, "objectives"),
          members: text(f, "members"),
          status: current?.status ?? "Draft",
        };
        if (!project.title || !project.abstract) return p.notify("Enter a title and abstract.");
        if (
          await p.mutate({
            path: current ? `/projects/${current.id}` : "/projects",
            method: current ? "PATCH" : "POST",
            body: project,
            apply: (w) => ({
              ...w,
              projects: current
                ? w.projects.map((x) => (x.id === current.id ? project : x))
                : [...w.projects, project],
            }),
            message: current ? "Project details updated." : "Project draft created.",
          })
        ) {
          p.close();
          p.go("projects");
        }
      })}
    >
      <Field label="Project title">
        <input
          autoFocus
          name="title"
          minLength={8}
          required
          defaultValue={current?.title}
          placeholder="A clear, descriptive research title"
        />
      </Field>
      <Field label="Abstract">
        <textarea
          name="abstract"
          rows={3}
          required
          defaultValue={current?.abstract}
          placeholder="Summarize your proposed research."
        />
      </Field>
      <div className="form-columns">
        <Field label="Department">
          <select
            name="department"
            defaultValue={current?.department ?? p.person.department}
            required
          >
            {options(p.w.departments)}
          </select>
        </Field>
        <Field label="Academic year">
          <select name="year" defaultValue={current?.year} required>
            {options(p.w.years)}
          </select>
        </Field>
        <Field label="Research area">
          <input
            name="area"
            required
            defaultValue={current?.area}
            placeholder="e.g. Artificial Intelligence"
          />
        </Field>
        <Field label="Project type">
          <select name="type" defaultValue={current?.type}>
            {options(["Applied research", "Research", "Software development"])}
          </select>
        </Field>
      </div>
      <Field label="Research problem (optional)">
        <textarea name="problem" rows={2} defaultValue={current?.problem} />
      </Field>
      <Field label="Objectives and research questions (optional)">
        <textarea name="objectives" rows={2} defaultValue={current?.objectives} />
      </Field>
      <Field label="Group member IDs, if permitted (optional)">
        <input name="members" defaultValue={current?.members} />
      </Field>
      <FormFooter close={p.close}>{current ? "Save changes" : "Save project draft"}</FormFooter>
    </form>,
  );
}
export function Projects(p: WorkProps) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState(
    p.person.role === "coordinator" && p.projects.some((x) => x.status === "Submitted")
      ? "Submitted"
      : "All statuses",
  );
  const student = p.person.role === "student",
    coordinator = p.person.role === "coordinator";
  const projects = p.projects.filter(
    (x) =>
      `${x.title} ${x.department} ${x.area}`.toLowerCase().includes(query.toLowerCase()) &&
      (filter === "All statuses" || x.status === filter),
  );
  async function status(x: Project, value: string) {
    const result = await p.mutate({
      path: `/projects/${x.id}/${value === "Submitted" ? "submit" : "review"}`,
      body: { status: value },
      apply: (w) => ({
        ...w,
        projects: w.projects.map((y) => (y.id === x.id ? { ...y, status: value } : y)),
        milestones:
          value === "Approved" && !w.milestones.some((m) => m.projectId === x.id)
            ? [
                ...w.milestones,
                ...[
                  "Topic selection",
                  "Research proposal",
                  "Literature review",
                  "Research methodology",
                  "Final report & defense",
                ].map((title, i): Milestone => ({
                  id: id(),
                  projectId: x.id,
                  title,
                  detail: i === 0 ? "Topic approved by coordinator" : "Awaiting a deadline",
                  due: "",
                  state: i === 0 ? "Approved" : i === 1 ? "In progress" : "Upcoming",
                })),
              ]
            : w.milestones,
      }),
      message: `Project ${value.toLowerCase()}.`,
    });
    if (result) p.close();
  }
  function detail(x: Project) {
    const similar = !live
      ? p.projects.filter((y) => y.id !== x.id && overlap(x.title, y.title) >= 0.25)
      : [];
    p.open(
      "Project details",
      <div className="form-stack">
        <Badge>{x.status}</Badge>
        <h3>{x.title}</h3>
        <p className="muted">{x.abstract}</p>
        <dl className="detail-grid">
          <div>
            <dt>Department</dt>
            <dd>{x.department}</dd>
          </div>
          <div>
            <dt>Research area</dt>
            <dd>{x.area}</dd>
          </div>
          <div>
            <dt>Academic year</dt>
            <dd>{x.year}</dd>
          </div>
          <div>
            <dt>Supervisor</dt>
            <dd>{p.w.people.find((y) => y.id === x.supervisorId)?.name ?? "Not assigned"}</dd>
          </div>
        </dl>
        {x.problem && (
          <div>
            <strong>Research problem</strong>
            <p className="muted">{x.problem}</p>
          </div>
        )}
        {x.objectives && (
          <div>
            <strong>Objectives and research questions</strong>
            <p className="muted">{x.objectives}</p>
          </div>
        )}
        {similar.length > 0 && (
          <div className="info-note">
            Overlapping titles in visible demo records: {similar.map((y) => y.title).join("; ")}.
            This is not semantic similarity or an approval decision.
          </div>
        )}
        <div className="form-footer">
          {student && ["Draft", "Revision required"].includes(x.status) && (
            <>
              <button className="btn outline" onClick={() => createProject(p, x)}>
                Edit draft
              </button>
              <button className="btn dark" onClick={() => void status(x, "Submitted")}>
                Submit for approval
              </button>
            </>
          )}
          {coordinator && x.status === "Submitted" && (
            <>
              <button className="btn outline" onClick={() => void status(x, "Revision required")}>
                Request revision
              </button>
              <button className="btn dark" onClick={() => void status(x, "Approved")}>
                Approve topic
              </button>
            </>
          )}
          {coordinator &&
            ["Approved", "In progress"].includes(x.status) &&
            p.w.defenses.some((d) => d.projectId === x.id && d.published) && (
              <button className="btn dark" onClick={() => void status(x, "Completed")}>
                Record project as completed
              </button>
            )}
        </div>
      </div>,
    );
  }
  return (
    <>
      <PageTitle
        title={student ? "My project" : coordinator ? "Topic approvals" : "Assigned projects"}
        text={
          student
            ? "Register your topic and track its approval."
            : "Browse the projects available to your role."
        }
        action={
          student && (
            <button className="btn dark" onClick={() => createProject(p)}>
              <Plus size={17} />
              Register a project
            </button>
          )
        }
      />
      <Panel
        title="Project records"
        subtitle={`${p.projects.length} ${p.projects.length === 1 ? "project" : "projects"} in your workspace`}
      >
        <div className="filters">
          <input
            aria-label="Search projects"
            placeholder="Search projects…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <select
            aria-label="Project status"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            {options(["All statuses", ...new Set(p.projects.map((x) => x.status))])}
          </select>
        </div>
        {projects.length ? (
          projects.map((x) => (
            <Row
              key={x.id}
              icon={FolderOpen}
              title={x.title}
              subtitle={`${x.department} · ${x.year} · ${x.area}`}
              end={<Badge>{x.status}</Badge>}
              onClick={() => detail(x)}
            />
          ))
        ) : (
          <Empty
            title="No matching projects"
            text="Try a different search or register a new project if your role allows it."
          />
        )}
      </Panel>
    </>
  );
}
function overlap(a: string, b: string) {
  const words = (s: string) => new Set(s.toLowerCase().match(/[a-z]{4,}/g) ?? []);
  const x = words(a),
    y = words(b);
  return [...x].filter((w) => y.has(w)).length / (new Set([...x, ...y]).size || 1);
}

export function uploadDocument(
  p: WorkProps,
  previous?: Submission,
  chapter?: string,
  projectId?: string,
) {
  if (!p.projects.length) return p.notify("Register a project before submitting a document.");
  p.open(
    previous ? "Submit a revised version" : "Submit a document",
    <form
      className="form-stack"
      onSubmit={submitForm(async (f) => {
        const file = f.get("file");
        const pid = previous?.projectId ?? text(f, "projectId");
        const selected = previous?.chapter ?? text(f, "chapter");
        if (
          !(file instanceof File) ||
          !file.size ||
          !/\.(pdf|docx|pptx)$/i.test(file.name) ||
          file.size > 25 * 1024 * 1024
        )
          return p.notify("Choose a PDF, DOCX or PPTX file up to 25 MB.");
        const version =
          Math.max(
            0,
            ...p.w.submissions
              .filter((x) => x.projectId === pid && x.chapter === selected)
              .map((x) => x.version),
          ) + 1;
        const saved: Submission = {
          id: id(),
          projectId: pid,
          chapter: selected,
          fileName: file.name,
          version,
          date: today(),
          status: "In review",
          url: !live ? URL.createObjectURL(file) : undefined,
        };
        f.set("projectId", pid);
        f.set("chapter", selected);
        if (
          await p.mutate({
            path: "/submissions",
            body: f,
            apply: (w) => ({ ...w, submissions: [...w.submissions, saved] }),
            message: `Document version ${version} submitted for review.`,
          })
        )
          p.close();
      })}
    >
      <Field label="Project">
        <select
          name="projectId"
          disabled={Boolean(previous)}
          defaultValue={previous?.projectId ?? projectId}
          required
        >
          {p.projects.map((x) => (
            <option key={x.id} value={x.id}>
              {x.title}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Document type">
        <select
          name="chapter"
          disabled={Boolean(previous)}
          defaultValue={previous?.chapter ?? chapter}
        >
          {options(chapters)}
        </select>
      </Field>
      <Field label="Upload file">
        <input type="file" name="file" accept=".pdf,.docx,.pptx" required />
      </Field>
      <p className="muted small-text">
        PDF, DOCX or PPTX, up to 25 MB. Previous versions are kept separately.
      </p>
      <FormFooter close={p.close}>Submit for review</FormFooter>
    </form>,
  );
}
export function Documents(p: WorkProps) {
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState(
    p.person.role === "supervisor" && p.w.submissions.some((x) => x.status === "In review")
      ? "In review"
      : "All documents",
  );
  const [compare, setCompare] = useState(false);
  const ids = new Set(p.projects.map((m) => m.id));
  const docs = p.w.submissions
    .filter((x) => ids.has(x.projectId))
    .slice()
    .reverse();
  const filtered = docs.filter(
    (x) =>
      `${x.chapter} ${x.fileName}`.toLowerCase().includes(query.toLowerCase()) &&
      (tab === "All documents" || x.status === tab),
  );
  function detail(d: Submission) {
    const versions = docs.filter((x) => x.projectId === d.projectId && x.chapter === d.chapter);
    const reviewer = p.person.role === "supervisor";
    const href = d.url?.startsWith("blob:") && !live ? d.url : safeUrl(d.url ?? "");
    p.open(
      d.chapter,
      <div className="form-stack">
        <div className="detail-inline">
          <Badge>{d.status}</Badge>
          <span className="muted">
            Version {d.version} · {dateLabel(d.date)}
          </span>
        </div>
        <p className="file-line">
          <FileText size={18} />
          {d.fileName}
        </p>
        {href ? (
          <a className="btn outline self-start" href={href} target="_blank" rel="noreferrer">
            <ArrowDownToLine size={17} />
            Open document
          </a>
        ) : (
          <p className="muted small-text">
            {live ? "No download link was provided." : "This sample record has no attached file."}
          </p>
        )}
        {d.feedback && (
          <div className="info-note">
            <strong>
              {d.feedbackAuthor ? `Feedback from ${d.feedbackAuthor}` : "Review feedback"}
            </strong>
            <p>{d.feedback}</p>
            <button
              className="link-button"
              onClick={() => downloadText("feedback.txt", `${d.chapter}\n${d.feedback}`)}
            >
              Download feedback
              <ArrowDownToLine size={14} />
            </button>
          </div>
        )}
        {versions.length > 1 && (
          <div>
            <strong>Version history</strong>
            {versions.map((v) => (
              <Row
                key={v.id}
                icon={FileText}
                title={`Version ${v.version} · ${v.fileName}`}
                subtitle={`${dateLabel(v.date)} · ${v.status}`}
                onClick={v.id !== d.id ? () => detail(v) : undefined}
              />
            ))}
          </div>
        )}
        {reviewer && d.status === "In review" && (
          <form
            className="form-stack"
            onSubmit={submitForm(async (f) => {
              const status = text(f, "status") as Submission["status"];
              const feedback = text(f, "feedback");
              if (!feedback) return p.notify("Enter review feedback.");
              if (
                await p.mutate({
                  path: `/submissions/${d.id}/feedback`,
                  body: { status, feedback },
                  apply: (w) => ({
                    ...w,
                    submissions: w.submissions.map((x) =>
                      x.id === d.id ? { ...x, status, feedback, feedbackAuthor: p.person.name } : x,
                    ),
                  }),
                  message: "Review recorded.",
                })
              )
                p.close();
            })}
          >
            <Field label="Review decision">
              <select name="status">{options(["Approved", "Revision requested"])}</select>
            </Field>
            <Field label="Feedback">
              <textarea
                rows={3}
                name="feedback"
                required
                placeholder="Add actionable feedback or a page reference."
              />
            </Field>
            <FormFooter close={p.close}>Save review</FormFooter>
          </form>
        )}
        {p.person.role === "student" && (
          <button className="btn dark self-start" onClick={() => uploadDocument(p, d)}>
            <UploadCloud size={16} />
            Upload new version
          </button>
        )}
      </div>,
    );
  }
  const comparable = docs
    .filter(
      (d, i) => docs.findIndex((x) => x.projectId === d.projectId && x.chapter === d.chapter) === i,
    )
    .filter(
      (d) => docs.filter((x) => x.projectId === d.projectId && x.chapter === d.chapter).length > 1,
    );
  return (
    <>
      <PageTitle
        title={
          p.person.role === "supervisor"
            ? "Review queue"
            : p.person.role === "examiner"
              ? "Defense materials"
              : "Submissions"
        }
        text={
          p.person.role === "examiner"
            ? "Read approved final reports and defense slides for your assigned projects."
            : p.person.role === "supervisor"
              ? "Review submitted versions and record feedback for your assigned students."
              : "Submit research documents, review feedback, and keep version history together."
        }
        action={
          p.person.role === "student" && (
            <button className="btn dark" onClick={() => uploadDocument(p)}>
              <UploadCloud size={17} />
              Submit a document
            </button>
          )
        }
      />
      <Panel
        title="Document workspace"
        subtitle={
          p.person.role === "examiner"
            ? "Only approved materials are listed."
            : "Proposal, research chapters, final report and slides."
        }
        action={
          comparable.length > 0 && (
            <button className="btn outline" onClick={() => setCompare(!compare)}>
              {compare ? "Hide comparison" : "Compare versions"}
            </button>
          )
        }
      >
        <div className="filters">
          <input
            aria-label="Search submissions"
            placeholder="Search submissions…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <select
            aria-label="Submission status"
            value={tab}
            onChange={(e) => setTab(e.target.value)}
          >
            {options(["All documents", "In review", "Approved", "Revision requested"])}
          </select>
        </div>
        {compare && (
          <div className="info-note inset">
            <strong>Compare document metadata</strong>
            {comparable.map((d) => (
              <div key={d.id}>
                <b>{d.chapter}</b>
                <p>
                  {docs
                    .filter((x) => x.projectId === d.projectId && x.chapter === d.chapter)
                    .map((x) => `v${x.version} (${x.status}, ${dateLabel(x.date)})`)
                    .join(" · ")}
                </p>
              </div>
            ))}
          </div>
        )}
        {filtered.length ? (
          filtered.map((d) => (
            <Row
              key={d.id}
              icon={FileText}
              tone="violet"
              title={d.chapter}
              subtitle={`${d.fileName} · Version ${d.version} · ${dateLabel(d.date)}`}
              end={<Badge>{d.status}</Badge>}
              onClick={() => detail(d)}
            />
          ))
        ) : (
          <Empty
            icon={FileText}
            title="No matching documents"
            text="Submissions and their review status will appear here."
          />
        )}
      </Panel>
    </>
  );
}
export function Milestones(p: WorkProps) {
  const [selected, setSelected] = useState("");
  const project = p.projects.find((x) => x.id === selected) ?? p.projects[0];
  const items = p.w.milestones.filter((x) => x.projectId === project?.id);
  const staff = ["supervisor", "coordinator"].includes(p.person.role);
  function save(m?: Milestone) {
    if (!project) return p.notify("Select a project first.");
    p.open(
      m ? m.title : "Add milestone",
      <form
        className="form-stack"
        onSubmit={submitForm(async (f) => {
          const item: Milestone = {
            id: m?.id ?? id(),
            projectId: project.id,
            title: staff ? text(f, "title") : (m?.title ?? ""),
            detail: staff ? text(f, "detail") : (m?.detail ?? ""),
            due: staff ? text(f, "due") : (m?.due ?? ""),
            state: staff ? (text(f, "state") as Milestone["state"]) : "Submitted",
          };
          if (
            await p.mutate({
              path: `/projects/${project.id}/milestones${m ? `/${m.id}` : ""}`,
              method: m ? "PATCH" : "POST",
              body: item,
              apply: (w) => ({
                ...w,
                milestones: m
                  ? w.milestones.map((x) => (x.id === m.id ? item : x))
                  : [...w.milestones, item],
              }),
              message: staff ? "Milestone saved." : "Milestone submitted for approval.",
            })
          )
            p.close();
        })}
      >
        {staff ? (
          <>
            <Field label="Milestone title">
              <input name="title" defaultValue={m?.title} required />
            </Field>
            <Field label="Description">
              <textarea name="detail" defaultValue={m?.detail} rows={2} />
            </Field>
            <div className="form-columns">
              <Field label="Deadline">
                <input name="due" type="date" defaultValue={m?.due} required />
              </Field>
              <Field label="Status">
                <select name="state" defaultValue={m?.state ?? "Upcoming"}>
                  {options(["Upcoming", "In progress", "Submitted", "Approved"])}
                </select>
              </Field>
            </div>
          </>
        ) : (
          <>
            <Badge>{m?.state ?? "Upcoming"}</Badge>
            <p>{m?.detail}</p>
            <p className="muted">
              Due: {dateLabel(m?.due ?? "")}. Only authorized staff can approve milestones.
            </p>
          </>
        )}
        {(staff || m?.state === "In progress" || m?.state === "Upcoming") && (
          <FormFooter close={p.close}>
            {staff ? "Save milestone" : "Submit for approval"}
          </FormFooter>
        )}
      </form>,
    );
  }
  return (
    <>
      <PageTitle
        title={staff ? "Progress reviews" : "Milestones"}
        text="Follow the stages of your research and keep deadlines visible."
        action={
          staff && (
            <button className="btn dark" onClick={() => save()}>
              <Plus size={17} />
              Add milestone
            </button>
          )
        }
      />
      <Panel
        title="Project progress"
        subtitle={project?.title}
        action={
          p.projects.length > 1 && (
            <select
              aria-label="Project"
              className="select-inline"
              value={project?.id}
              onChange={(e) => setSelected(e.target.value)}
            >
              {p.projects.map((x) => (
                <option key={x.id} value={x.id}>
                  {x.title}
                </option>
              ))}
            </select>
          )
        }
      >
        <div className="progress-feature">
          <IconTile icon={Flag} tone="green" />
          <div>
            <strong>{approvedProgress(items)}% complete</strong>
            <span className="progress-track">
              <i style={{ width: `${approvedProgress(items)}%` }} />
            </span>
          </div>
          <span>
            {items.filter((x) => x.state === "Approved").length} of {items.length} approved
          </span>
        </div>
        {items.length ? (
          items.map((x) => (
            <Row
              key={x.id}
              icon={x.state === "Approved" ? Check : ClipboardCheck}
              tone={x.state === "Approved" ? "green" : "blue"}
              title={x.title}
              subtitle={`${x.detail} · ${dateLabel(x.due)}`}
              end={<Badge>{x.state}</Badge>}
              onClick={() => save(x)}
            />
          ))
        ) : (
          <Empty text="No milestones are configured for this project yet." />
        )}
      </Panel>
    </>
  );
}

export function Supervision(p: WorkProps) {
  const ids = new Set(p.projects.map((x) => x.id));
  const meetings = p.w.meetings.filter((x) => ids.has(x.projectId));
  const feedback = p.w.submissions.filter((x) => ids.has(x.projectId) && x.feedback);
  const staff = ["supervisor", "coordinator"].includes(p.person.role);
  const assigned = p.w.people.filter((x) =>
    p.projects.some((y) => (p.person.role === "student" ? y.supervisorId : y.studentId) === x.id),
  );
  function book() {
    if (!p.projects.length) return p.notify("No project available for a meeting.");
    p.open(
      "Schedule supervision meeting",
      <form
        className="form-stack"
        onSubmit={submitForm(async (f) => {
          const meeting = {
            id: id(),
            projectId: text(f, "project"),
            title: text(f, "title"),
            date: text(f, "date"),
            time: text(f, "time"),
            notes: text(f, "notes"),
          };
          if (
            await p.mutate({
              path: "/meetings",
              body: meeting,
              apply: (w) => ({ ...w, meetings: [...w.meetings, meeting] }),
              message: "Meeting scheduled.",
            })
          )
            p.close();
        })}
      >
        <Field label="Project">
          <select name="project">
            {p.projects.map((x) => (
              <option value={x.id} key={x.id}>
                {x.title}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Meeting title">
          <input required name="title" />
        </Field>
        <div className="form-columns">
          <Field label="Date">
            <input required name="date" type="date" />
          </Field>
          <Field label="Time">
            <input required name="time" type="time" />
          </Field>
        </div>
        <Field label="Agenda or notes">
          <textarea name="notes" rows={3} />
        </Field>
        <FormFooter close={p.close}>Schedule meeting</FormFooter>
      </form>,
    );
  }
  return (
    <>
      <PageTitle
        title="Supervision"
        text="Keep supervision meetings and academic feedback in one place."
        action={
          staff && (
            <button className="btn dark" onClick={book}>
              <Plus size={16} />
              Schedule a meeting
            </button>
          )
        }
      />
      <div className="dashboard-grid">
        <Panel title={p.person.role === "student" ? "Assigned supervisor" : "Assigned students"}>
          {assigned.length ? (
            assigned.map((x) => (
              <Row key={x.id} icon={Users} title={x.name} subtitle={x.department} />
            ))
          ) : (
            <Empty text="No supervision assignments yet." />
          )}
        </Panel>
        <Panel title="Supervision meetings">
          {meetings.length ? (
            meetings.map((x) => (
              <Row
                key={x.id}
                icon={CalendarDays}
                tone="amber"
                title={x.title}
                subtitle={`${dateLabel(x.date)} · ${timeLabel(x.time)}`}
                onClick={() =>
                  p.open(
                    x.title,
                    <div className="form-stack">
                      <p>
                        {dateLabel(x.date)} · {timeLabel(x.time)}
                      </p>
                      <p className="muted">{x.notes || "No notes added."}</p>
                      {staff && (
                        <form
                          onSubmit={submitForm(async (f) => {
                            const notes = text(f, "notes");
                            if (
                              await p.mutate({
                                path: `/meetings/${x.id}`,
                                method: "PATCH",
                                body: { notes },
                                apply: (w) => ({
                                  ...w,
                                  meetings: w.meetings.map((m) =>
                                    m.id === x.id ? { ...m, notes } : m,
                                  ),
                                }),
                                message: "Meeting notes updated.",
                              })
                            )
                              p.close();
                          })}
                        >
                          <Field label="Meeting outcomes">
                            <textarea name="notes" rows={3} defaultValue={x.notes} />
                          </Field>
                          <FormFooter close={p.close}>Save notes</FormFooter>
                        </form>
                      )}
                    </div>,
                  )
                }
              />
            ))
          ) : (
            <Empty text="No meetings have been scheduled yet." />
          )}
        </Panel>
      </div>
      <Panel
        title="Supervisor feedback"
        action={
          <button className="link-button" onClick={() => p.go("documents")}>
            Open submissions
            <ChevronRight size={16} />
          </button>
        }
      >
        {feedback.length ? (
          feedback.map((x) => (
            <Row
              key={x.id}
              icon={MessageSquare}
              tone="violet"
              title={x.chapter}
              subtitle={x.feedback}
              onClick={() =>
                p.open(
                  x.chapter,
                  <div className="form-stack">
                    <Badge>{x.status}</Badge>
                    <p>{x.feedback}</p>
                    <p className="muted">{x.feedbackAuthor}</p>
                  </div>,
                )
              }
            />
          ))
        ) : (
          <Empty text="Document feedback will appear here after review." />
        )}
      </Panel>
    </>
  );
}
