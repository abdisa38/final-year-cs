import { useState } from "react";
import {
  Archive as ArchiveIcon,
  ArrowDownToLine,
  BarChart3,
  CalendarDays,
  ClipboardCheck,
  FolderOpen,
  Plus,
  ShieldCheck,
  UserRound,
  Users,
} from "lucide-react";
import type { WorkProps } from "./types";
import {
  Badge,
  Empty,
  Field,
  IconTile,
  PageTitle,
  Panel,
  Row,
  downloadText,
  FormFooter,
  submitForm,
  text,
} from "./ui";
import { uploadDocument } from "./ProjectPages";
import { dateLabel, id, roleNames, roles, rubric, scoreOf, timeLabel, today } from "./workspace";
import type { Archive, Defense, Person } from "./workspace";
import { live } from "./api";

export function Defenses(p: WorkProps) {
  const ids = new Set(p.projects.map((x) => x.id));
  const defenses = p.w.defenses.filter((x) => ids.has(x.projectId));
  const scheduler = p.person.role === "coordinator";
  function schedule(current?: Defense) {
    if (!p.projects.length) return p.notify("No project is available for scheduling.");
    p.open(
      current ? "Edit defense session" : "Schedule a defense",
      <form
        className="form-stack"
        onSubmit={submitForm(async (f) => {
          const item: Defense = {
            ...current,
            id: current?.id ?? id(),
            projectId: text(f, "project"),
            title: text(f, "title"),
            date: text(f, "date"),
            time: text(f, "time"),
            room: text(f, "room"),
            examinerId: text(f, "examiner"),
          };
          if (!item.room || !item.examinerId)
            return p.notify("Choose an examiner and enter a room.");
          if (
            p.w.defenses.some(
              (x) =>
                x.id !== item.id &&
                x.date === item.date &&
                x.time === item.time &&
                (x.examinerId === item.examinerId ||
                  x.room.toLowerCase() === item.room.toLowerCase()),
            )
          )
            return p.notify("The examiner or room is already booked at this time.");
          if (
            await p.mutate({
              path: current ? `/defenses/${item.id}` : "/defenses",
              method: current ? "PATCH" : "POST",
              body: item,
              apply: (w) => ({
                ...w,
                defenses: current
                  ? w.defenses.map((x) => (x.id === item.id ? item : x))
                  : [...w.defenses, item],
              }),
              message: "Defense session saved.",
            })
          )
            p.close();
        })}
      >
        <Field label="Project">
          <select name="project" defaultValue={current?.projectId}>
            {p.projects.map((x) => (
              <option value={x.id} key={x.id}>
                {x.title}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Session name">
          <input name="title" defaultValue={current?.title ?? "Final project defense"} required />
        </Field>
        <div className="form-columns">
          <Field label="Date">
            <input name="date" type="date" defaultValue={current?.date} required />
          </Field>
          <Field label="Time">
            <input name="time" type="time" defaultValue={current?.time} required />
          </Field>
        </div>
        <Field label="Defense room">
          <input name="room" defaultValue={current?.room} required />
        </Field>
        <Field label="Examiner">
          <select name="examiner" defaultValue={current?.examinerId ?? ""} required>
            <option value="" disabled>
              Select examiner
            </option>
            {p.w.people
              .filter((x) => x.role === "examiner" && x.active)
              .map((x) => (
                <option value={x.id} key={x.id}>
                  {x.name}
                </option>
              ))}
          </select>
        </Field>
        <FormFooter close={p.close}>Save session</FormFooter>
      </form>,
    );
  }
  function evaluate(d: Defense) {
    p.open(
      "Evaluate defense",
      <form
        className="form-stack"
        onSubmit={submitForm(async (f) => {
          const scores = rubric.map((_, i) => Number(f.get(`score${i}`)));
          const comments = text(f, "comments");
          if (
            await p.mutate({
              path: "/evaluations",
              body: { defenseId: d.id, scores, comments },
              apply: (w) => ({
                ...w,
                defenses: w.defenses.map((x) => (x.id === d.id ? { ...x, scores, comments } : x)),
              }),
              message: "Evaluation submitted for coordinator review.",
            })
          )
            p.close();
        })}
      >
        {!live && (
          <p className="info-note">
            Illustrative rubric for the demo, not an official MWU grading policy. Each criterion is
            scored out of 100.
          </p>
        )}
        {rubric.map(([name, weight], index) => (
          <Field key={name} label={`${name} (${weight}%)`}>
            <input
              type="number"
              min={0}
              max={100}
              step={1}
              name={`score${index}`}
              defaultValue={d.scores?.[index]}
              required
            />
          </Field>
        ))}
        <Field label="Comments and recommendations">
          <textarea name="comments" rows={3} required defaultValue={d.comments} />
        </Field>
        <FormFooter close={p.close}>Submit evaluation</FormFooter>
      </form>,
    );
  }
  function detail(d: Defense) {
    const maySee = d.published || p.person.role === "examiner" || scheduler;
    p.open(
      d.title,
      <div className="form-stack">
        <h3>{p.projects.find((x) => x.id === d.projectId)?.title}</h3>
        <dl className="detail-grid">
          <div>
            <dt>Date and time</dt>
            <dd>
              {dateLabel(d.date)} · {timeLabel(d.time)}
            </dd>
          </div>
          <div>
            <dt>Location</dt>
            <dd>{d.room}</dd>
          </div>
          <div>
            <dt>Examiner</dt>
            <dd>{p.w.people.find((x) => x.id === d.examinerId)?.name ?? "Assigned examiner"}</dd>
          </div>
          <div>
            <dt>Outcome</dt>
            <dd>{d.published ? "Published" : "Not published"}</dd>
          </div>
        </dl>
        {maySee && d.scores && (
          <p className="info-note">
            <strong>Weighted assessment: {scoreOf(d.scores)} / 100.</strong>
            <br />
            {d.comments}
          </p>
        )}
        <div className="form-footer">
          {scheduler && !d.published && (
            <button className="btn outline" onClick={() => schedule(d)}>
              Edit schedule
            </button>
          )}
          {p.person.role === "student" && (
            <button
              className="btn outline"
              onClick={() => uploadDocument(p, undefined, "Defense slides", d.projectId)}
            >
              Upload slides
            </button>
          )}
          {p.person.role === "examiner" && d.examinerId === p.person.id && !d.published && (
            <button className="btn dark" onClick={() => evaluate(d)}>
              {d.scores ? "Update evaluation" : "Evaluate defense"}
            </button>
          )}
          {scheduler && d.scores && !d.published && (
            <button
              className="btn dark"
              onClick={async () => {
                if (
                  await p.mutate({
                    path: `/defenses/${d.id}/publish`,
                    body: {},
                    apply: (w) => ({
                      ...w,
                      defenses: w.defenses.map((x) =>
                        x.id === d.id ? { ...x, published: true } : x,
                      ),
                    }),
                    message: "Defense outcome published.",
                  })
                )
                  p.close();
              }}
            >
              Publish outcome
            </button>
          )}
        </div>
      </div>,
    );
  }
  return (
    <>
      <PageTitle
        title={
          scheduler
            ? "Defense planning"
            : p.person.role === "examiner"
              ? "Defense & assessment"
              : "Defense schedule"
        }
        text="View defense sessions, assigned examiners, and published outcomes."
        action={
          scheduler && (
            <button className="btn dark" onClick={() => schedule()}>
              <Plus size={17} />
              Schedule defense
            </button>
          )
        }
      />
      <Panel title="Defense sessions" subtitle="Select a session to see its details.">
        {defenses.length ? (
          defenses
            .slice()
            .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`))
            .map((x) => (
              <Row
                key={x.id}
                icon={CalendarDays}
                tone="amber"
                title={x.title}
                subtitle={`${dateLabel(x.date)} · ${timeLabel(x.time)} · ${x.room}`}
                end={<Badge>{x.published ? "Published" : "Scheduled"}</Badge>}
                onClick={() => detail(x)}
              />
            ))
        ) : (
          <Empty text="No defense sessions are scheduled for your workspace." />
        )}
      </Panel>
    </>
  );
}

export function Assignments(p: WorkProps) {
  const [selected, setSelected] = useState("");
  const project = p.projects.find((x) => x.id === selected) ?? p.projects[0];
  const candidates = p.w.supervisors
    .map((s) => {
      const person = p.w.people.find((x) => x.id === s.personId);
      const load = p.w.projects.filter(
        (x) => x.supervisorId === s.personId && !["Completed", "Archived"].includes(x.status),
      ).length;
      const capacityScore = Math.max(0, (s.capacity - load) / Math.max(1, s.capacity)) * 100;
      const area = project?.area.toLowerCase() === s.specialty.toLowerCase() ? 100 : 0;
      return {
        ...s,
        person,
        load,
        score: Math.round(0.5 * area + 0.3 * capacityScore + 0.2 * s.qualification),
      };
    })
    .filter((x) => x.person?.active)
    .sort((a, b) => b.score - a.score);
  return (
    <>
      <PageTitle
        title="Supervisor assignments"
        text="Review expertise and capacity before confirming an assignment."
      />
      <Panel
        title="Assignment candidates"
        subtitle="Ranked by research fit, availability, and expertise. The coordinator makes the final decision."
      >
        <div className="filters">
          <select
            aria-label="Project to assign"
            value={project?.id ?? ""}
            onChange={(e) => setSelected(e.target.value)}
          >
            {p.projects.map((x) => (
              <option value={x.id} key={x.id}>
                {x.title}
              </option>
            ))}
          </select>
        </div>
        {project && candidates.length ? (
          candidates.map((x) => (
            <Row
              key={x.personId}
              icon={Users}
              title={x.person?.name ?? "Supervisor"}
              subtitle={`${x.specialty} · ${x.load} of ${x.capacity} assignments`}
              end={
                <Badge tone={project.supervisorId === x.personId ? "green" : "blue"}>
                  {project.supervisorId === x.personId ? "Assigned" : `${x.score} / 100`}
                </Badge>
              }
              onClick={() =>
                p.open(
                  "Review supervisor assignment",
                  <div className="form-stack">
                    <h3>{x.person?.name}</h3>
                    <p>{project.title}</p>
                    <p className="info-note">
                      Research-area fit (50%), available capacity (30%), and qualification
                      compatibility (20%). This score does not assign the supervisor automatically.
                    </p>
                    {!["Approved", "In progress"].includes(project.status) ? (
                      <p className="muted">
                        Approve the project topic before assigning a supervisor.
                      </p>
                    ) : project.supervisorId === x.personId ? (
                      <p className="muted">This supervisor is already assigned.</p>
                    ) : x.load >= x.capacity ? (
                      <p className="muted">This supervisor is at capacity.</p>
                    ) : (
                      <button
                        className="btn dark self-start"
                        onClick={async () => {
                          if (
                            await p.mutate({
                              path: "/assignments",
                              body: { projectId: project.id, supervisorId: x.personId },
                              apply: (w) => ({
                                ...w,
                                projects: w.projects.map((y) =>
                                  y.id === project.id
                                    ? { ...y, supervisorId: x.personId, status: "In progress" }
                                    : y,
                                ),
                              }),
                              message: "Supervisor assignment confirmed.",
                            })
                          )
                            p.close();
                        }}
                      >
                        Confirm assignment
                      </button>
                    )}
                  </div>,
                )
              }
            />
          ))
        ) : (
          <Empty text="No project or supervisor candidates are available." />
        )}
      </Panel>
    </>
  );
}

export function Analytics(p: WorkProps) {
  const [year, setYear] = useState("All academic years");
  const [department, setDepartment] = useState("All departments");
  const projects = p.projects.filter(
    (x) =>
      (year === "All academic years" || x.year === year) &&
      (department === "All departments" || x.department === department),
  );
  const completed = projects.filter((x) => ["Completed", "Archived"].includes(x.status)).length;
  const percent = projects.length ? Math.round((completed / projects.length) * 100) : 0;
  const ids = new Set(projects.map((x) => x.id));
  const pending = projects.filter((x) => x.status === "Submitted").length;
  const bars = [...new Set(projects.map((x) => x.department))].map((department) => ({
    department,
    count: projects.filter((x) => x.department === department).length,
  }));
  const baseline = live ? today() : "2026-10-26";
  const overdue = p.w.milestones.filter(
    (x) => ids.has(x.projectId) && x.due && x.due < baseline && x.state !== "Approved",
  ).length;
  function exportCSV() {
    const safe = (value: string) =>
      `"${(/^[=+@\-\t\r]/.test(value) ? "'" + value : value).replace(/"/g, '""')}"`;
    downloadText(
      "researchhub-projects.csv",
      [
        ["Project", "Department", "Academic year", "Status"].join(","),
        ...projects.map((x) => [x.title, x.department, x.year, x.status].map(safe).join(",")),
      ].join("\n"),
      "text/csv",
    );
  }
  return (
    <>
      <PageTitle
        title="Analytics & reports"
        text={
          live
            ? "Explore research activity and export filtered project records."
            : "Figures are calculated from synthetic demo records, not MWU statistics."
        }
        action={
          <button className="btn dark" onClick={exportCSV}>
            <ArrowDownToLine size={17} />
            Export CSV
          </button>
        }
      />
      <div className="filters standalone">
        <select aria-label="Academic year" value={year} onChange={(e) => setYear(e.target.value)}>
          {["All academic years", ...p.w.years].map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
        <select
          aria-label="Department"
          value={department}
          onChange={(e) => setDepartment(e.target.value)}
        >
          {["All departments", ...p.w.departments].map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
      </div>
      <div className="stats-grid">
        {[
          ["Registered projects", projects.length],
          ["Pending review", pending],
          ["Completion rate", `${percent}%`],
          ["Overdue milestones", overdue],
        ].map(([label, count]) => (
          <div className="stat-card" key={label}>
            <IconTile icon={BarChart3} />
            <span className="stat-label">{label}</span>
            <strong className="stat-value">{count}</strong>
          </div>
        ))}
      </div>
      <Panel title="Projects by department" subtitle="Project counts reflect the current filters.">
        {bars.length ? (
          <div className="bars">
            {bars.map((x) => (
              <div key={x.department}>
                <span>{x.department}</span>
                <span className="progress-track">
                  <i style={{ width: `${(x.count / projects.length) * 100}%` }} />
                </span>
                <strong>{x.count}</strong>
              </div>
            ))}
          </div>
        ) : (
          <Empty text="No projects match the current filters." />
        )}
      </Panel>
      <Panel title="Project report">
        {projects.length ? (
          projects.map((x) => (
            <Row
              key={x.id}
              icon={FolderOpen}
              title={x.title}
              subtitle={`${x.department} · ${x.year}`}
              end={<Badge>{x.status}</Badge>}
            />
          ))
        ) : (
          <Empty text="No project records to report." />
        )}
      </Panel>
    </>
  );
}

export function ArchivePage(p: WorkProps) {
  const [query, setQuery] = useState("");
  const librarian = p.person.role === "librarian";
  const records = p.w.archive.filter(
    (x) =>
      (librarian || x.visibility === "Public") &&
      `${x.title} ${x.year} ${x.visibility}`.toLowerCase().includes(query.toLowerCase()),
  );
  const eligible = p.projects.filter(
    (x) =>
      x.status === "Completed" &&
      !p.w.archive.some((a) => a.projectId === x.id) &&
      p.w.submissions.some(
        (d) => d.projectId === x.id && d.chapter === "Final report" && d.status === "Approved",
      ),
  );
  function archive(old?: Archive) {
    if (!old && !eligible.length)
      return p.notify(
        "No completed project with an approved final report is available to archive.",
      );
    p.open(
      old ? "Archive visibility" : "Archive a completed project",
      <form
        className="form-stack"
        onSubmit={submitForm(async (f) => {
          const project = p.projects.find((x) => x.id === text(f, "project"));
          if (!old && !project) return;
          const item: Archive = {
            id: old?.id ?? id(),
            title: old?.title ?? project!.title,
            projectId: old?.projectId ?? project!.id,
            year: old?.year ?? project!.year,
            visibility: text(f, "visibility"),
          };
          if (
            await p.mutate({
              path: old ? `/archive/${old.id}` : "/archive",
              method: old ? "PATCH" : "POST",
              body: item,
              apply: (w) => ({
                ...w,
                archive: old
                  ? w.archive.map((x) => (x.id === old.id ? item : x))
                  : [...w.archive, item],
                projects: w.projects.map((x) =>
                  x.id === item.projectId ? { ...x, status: "Archived" } : x,
                ),
              }),
              message: "Archive record saved.",
            })
          )
            p.close();
        })}
      >
        {old ? (
          <h3>{old.title}</h3>
        ) : (
          <Field label="Completed project">
            <select name="project">
              {eligible.map((x) => (
                <option value={x.id} key={x.id}>
                  {x.title}
                </option>
              ))}
            </select>
          </Field>
        )}
        <Field label="Visibility">
          <select name="visibility" defaultValue={old?.visibility ?? "Restricted"}>
            <option>Restricted</option>
            <option>Public</option>
            <option>Embargoed</option>
          </select>
        </Field>
        <p className="info-note">
          Publish only after confirming that the institution has approved public access.
        </p>
        <FormFooter close={p.close}>Save archive record</FormFooter>
      </form>,
    );
  }
  return (
    <>
      <PageTitle
        title="Research archive"
        text="Discover research approved for archiving and publication."
        action={
          librarian && (
            <button className="btn dark" onClick={() => archive()}>
              <Plus size={16} />
              Archive project
            </button>
          )
        }
      />
      <Panel title="Archived projects">
        <div className="filters">
          <input
            aria-label="Search archive"
            placeholder="Search the archive…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        {records.length ? (
          records.map((x) => (
            <Row
              key={x.id}
              icon={ArchiveIcon}
              title={x.title}
              subtitle={`Academic year ${x.year}`}
              end={<Badge>{x.visibility}</Badge>}
              onClick={
                librarian
                  ? () => archive(x)
                  : () =>
                      p.open(
                        x.title,
                        <div className="form-stack">
                          <Badge>{x.visibility}</Badge>
                          <p>Academic year {x.year}</p>
                          <button
                            className="btn outline self-start"
                            onClick={() =>
                              downloadText(
                                "citation.txt",
                                `${x.title}. (${x.year}). MWU ResearchHub project archive.`,
                              )
                            }
                          >
                            Download citation metadata
                          </button>
                        </div>,
                      )
              }
            />
          ))
        ) : (
          <Empty
            icon={ArchiveIcon}
            title="No archive records to show"
            text="Only authorized, published records are listed for general access."
          />
        )}
      </Panel>
    </>
  );
}

export function UsersPage(p: WorkProps) {
  const [query, setQuery] = useState("");
  const [role, setRole] = useState("All roles");
  const admin = p.person.role === "admin";
  const people = p.w.people.filter(
    (x) =>
      `${x.name} ${x.department} ${x.email}`.toLowerCase().includes(query.toLowerCase()) &&
      (role === "All roles" || x.role === role) &&
      (admin || ["student", "supervisor", "examiner"].includes(x.role)),
  );
  function edit(old?: Person) {
    p.open(
      old ? "Manage account" : "Add authorized account",
      <form
        className="form-stack"
        onSubmit={submitForm(async (f) => {
          const user: Person = {
            id: old?.id ?? id(),
            name: text(f, "name"),
            email: text(f, "email"),
            role: (old?.id === p.person.id ? old.role : text(f, "role")) as Person["role"],
            department: text(f, "department"),
            active: old?.id === p.person.id || text(f, "status") === "Active",
          };
          if (
            p.w.people.some(
              (x) => x.id !== user.id && x.email.toLowerCase() === user.email.toLowerCase(),
            )
          )
            return p.notify("An account already uses this email.");
          if (
            await p.mutate({
              path: old ? `/users/${old.id}` : "/users",
              method: old ? "PATCH" : "POST",
              body: user,
              apply: (w) => ({
                ...w,
                people: old
                  ? w.people.map((x) => (x.id === old.id ? user : x))
                  : [...w.people, user],
              }),
              message: "Account record saved.",
            })
          )
            p.close();
        })}
      >
        <Field label="Full name">
          <input required name="name" defaultValue={old?.name} />
        </Field>
        <Field label="Email">
          <input required type="email" name="email" defaultValue={old?.email} />
        </Field>
        <Field label="Department">
          <input required name="department" defaultValue={old?.department} />
        </Field>
        <div className="form-columns">
          <Field label="Role">
            <select
              name="role"
              defaultValue={old?.role ?? "student"}
              disabled={old?.id === p.person.id}
            >
              {roles.map((x) => (
                <option key={x} value={x}>
                  {roleNames[x]}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Status">
            <select
              name="status"
              defaultValue={old?.active === false ? "Suspended" : "Active"}
              disabled={old?.id === p.person.id}
            >
              <option>Active</option>
              <option>Suspended</option>
            </select>
          </Field>
        </div>
        <FormFooter close={p.close}>Save account</FormFooter>
      </form>,
    );
  }
  return (
    <>
      <PageTitle
        title={admin ? "User management" : "People directory"}
        text="Find authorized users and view their academic roles."
        action={
          admin && (
            <button className="btn dark" onClick={() => edit()}>
              <Plus size={17} />
              Add account
            </button>
          )
        }
      />
      <Panel title="Workspace accounts">
        <div className="filters">
          <input
            aria-label="Search people"
            placeholder="Search by name or email…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <select aria-label="Role" value={role} onChange={(e) => setRole(e.target.value)}>
            <option>All roles</option>
            {roles
              .filter((x) => admin || ["student", "supervisor", "examiner"].includes(x))
              .map((x) => (
                <option key={x} value={x}>
                  {roleNames[x]}
                </option>
              ))}
          </select>
        </div>
        {people.length ? (
          people.map((x) => (
            <Row
              key={x.id}
              icon={UserRound}
              title={x.name}
              subtitle={`${roleNames[x.role]} · ${x.department}`}
              end={<Badge>{x.active ? "Active" : "Suspended"}</Badge>}
              onClick={admin ? () => edit(x) : undefined}
            />
          ))
        ) : (
          <Empty text="No accounts match your search." />
        )}
      </Panel>
    </>
  );
}

export function Configuration(p: WorkProps) {
  function add(key: "years" | "departments") {
    const label = key === "years" ? "Academic year" : "Department";
    p.open(
      `Add ${label.toLowerCase()}`,
      <form
        className="form-stack"
        onSubmit={submitForm(async (f) => {
          const name = text(f, "name");
          if (!name || p.w[key].some((x) => x.toLowerCase() === name.toLowerCase()))
            return p.notify(`Enter a new ${label.toLowerCase()}.`);
          if (
            await p.mutate({
              path: key === "years" ? "/academic-years" : "/departments",
              body: { name },
              apply: (w) => ({ ...w, [key]: [...w[key], name] }),
              message: `${label} added.`,
            })
          )
            p.close();
        })}
      >
        <Field label={label}>
          <input
            name="name"
            required
            placeholder={key === "years" ? "2027/28" : "Department name"}
          />
        </Field>
        <FormFooter close={p.close}>Save</FormFooter>
      </form>,
    );
  }
  return (
    <>
      <PageTitle
        title="System configuration"
        text="Manage the academic calendar and department options."
      />
      <div className="dashboard-grid">
        <Panel
          title="Departments"
          action={
            <button className="btn outline" onClick={() => add("departments")}>
              <Plus size={16} />
              Add department
            </button>
          }
        >
          {p.w.departments.map((x) => (
            <Row key={x} icon={Users} title={x} />
          ))}
        </Panel>
        <Panel
          title="Academic years"
          action={
            <button className="btn outline" onClick={() => add("years")}>
              <Plus size={16} />
              Add year
            </button>
          }
        >
          {p.w.years.map((x) => (
            <Row key={x} icon={CalendarDays} title={x} />
          ))}
        </Panel>
      </div>
      <Panel title="Audit trail" subtitle="Recent recorded workflow actions.">
        {p.w.audit.length ? (
          [...p.w.audit]
            .reverse()
            .map((x) => (
              <Row key={x.id} icon={ShieldCheck} title={x.action} subtitle={dateLabel(x.date)} />
            ))
        ) : (
          <Empty icon={ClipboardCheck} text="Workflow changes will appear here." />
        )}
      </Panel>
    </>
  );
}
