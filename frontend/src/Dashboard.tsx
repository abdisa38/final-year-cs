import {
  ArrowDownToLine,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  Check,
  ChevronRight,
  CircleHelp,
  ClipboardCheck,
  FileText,
  Flag,
  FolderOpen,
  GraduationCap,
  MessageSquare,
  Plus,
  Sparkles,
  UploadCloud,
} from "lucide-react";
import type { WorkProps } from "./types";
import { createProject, uploadDocument } from "./ProjectPages";
import { approvedProgress, dateLabel, initials, timeLabel } from "./workspace";
import { Badge, Empty, IconTile, LinkButton, PageTitle, Panel, Row } from "./ui";

function HeroGraphic() {
  return (
    <svg className="hero-graphic" viewBox="0 0 580 290" fill="none" aria-hidden="true">
      <defs>
        <pattern id="grid" width="30" height="30" patternUnits="userSpaceOnUse">
          <path d="M30 0H0v30" stroke="#6481ab" strokeOpacity=".17" />
        </pattern>
        <linearGradient id="gridFade">
          <stop stopColor="white" stopOpacity="0" />
          <stop offset=".64" stopColor="white" />
        </linearGradient>
        <mask id="gridMask">
          <path fill="url(#gridFade)" d="M0 0h580v290H0z" />
        </mask>
        <linearGradient id="book" x1="265" y1="82" x2="432" y2="183" gradientUnits="userSpaceOnUse">
          <stop stopColor="#336e62" />
          <stop offset="1" stopColor="#245046" />
        </linearGradient>
        <linearGradient
          id="layer"
          x1="250"
          y1="153"
          x2="452"
          y2="204"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#387c6b" />
          <stop offset="1" stopColor="#123d34" />
        </linearGradient>
        <radialGradient id="hero-light">
          <stop stopColor="#7eae94" stopOpacity=".37" />
          <stop offset="1" stopColor="#206355" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="orb">
          <stop stopColor="#80a495" stopOpacity=".05" />
          <stop offset=".5" stopColor="#b5dfc5" stopOpacity=".75" />
          <stop offset="1" stopColor="#6caaa0" stopOpacity=".15" />
        </linearGradient>
      </defs>
      <path fill="url(#grid)" mask="url(#gridMask)" d="M0 0h580v290H0z" />
      <ellipse cx="373" cy="145" rx="231" ry="143" fill="url(#hero-light)" />
      <g transform="rotate(-21 370 150)">
        <ellipse cx="370" cy="150" rx="200" ry="77" stroke="url(#orb)" />
        <ellipse cx="370" cy="150" rx="228" ry="102" stroke="#7898b2" strokeOpacity=".18" />
        <ellipse
          cx="370"
          cy="150"
          rx="158"
          ry="57"
          stroke="#7898b2"
          strokeOpacity=".27"
          strokeDasharray="3 6"
        />
      </g>
      <path d="M256 174 356 120l104 52-105 57-99-47v-8Z" fill="#184c41" stroke="#4a6884" />
      <path d="m255 174 98 46 107-48" stroke="#6687a2" strokeOpacity=".56" />
      <path d="M256 153 357 100l103 51-106 57-98-46v-9Z" fill="url(#layer)" stroke="#56718d" />
      <path d="m255 153 99 47 105-49" stroke="#7f9db3" strokeOpacity=".6" />
      <path d="m251 127 106-55 113 56v12l-114 59-105-54v-18Z" fill="#134137" stroke="#809cb1" />
      <path
        d="M251 127c38-21 83-22 105 6 27-35 66-31 114-5l-114 58-105-59Z"
        fill="url(#book)"
        stroke="#b2c4d2"
        strokeLinejoin="round"
      />
      <path
        d="M356 133v53m-88-58c28-11 61-13 80 7m-67 0c22-7 49-8 66 5m-53 2c19-4 36-2 53 4m18-12c21-22 54-24 87-9m-86 17c21-17 43-18 70-10m-70 18c15-12 34-15 54-12"
        stroke="#a8beca"
        strokeOpacity=".59"
        strokeLinecap="round"
      />
      <path
        d="M376 45v12m-6-6h12M492 73v14m-7-7h14M224 159v10m-5-5h10m240 47v12m-6-6h12"
        stroke="#cef3db"
        strokeLinecap="round"
      />
      <circle cx="491" cy="119" r="4" fill="#d9f6df" />
      <circle cx="491" cy="119" r="9" stroke="#d9f6df" strokeOpacity=".28" />
      <circle cx="270" cy="194" r="3" fill="#c5eedb" />
      <circle cx="270" cy="194" r="7" stroke="#c5eedb" strokeOpacity=".28" />
      <circle cx="523" cy="169" r="2" fill="#7eabc6" />
      <circle cx="304" cy="70" r="2" fill="#87aaad" />
      <circle cx="436" cy="54" r="2" fill="#bfe8cd" />
    </svg>
  );
}

export default function Dashboard(p: WorkProps & { live: boolean }) {
  const { w, person, projects, go, live } = p;
  const upload = () => uploadDocument(p);
  const create = () => createProject(p);
  const project = projects[0];
  const mids = w.milestones.filter((m) => m.projectId === project?.id);
  const documents = w.submissions.filter((m) => m.projectId === project?.id);
  const pending = documents.filter((x) => x.status === "In review").length;
  const done = mids.filter((m) => m.state === "Approved").length;
  const progress = approvedProgress(mids);
  const phase = mids.find((m) => m.state === "In progress" || m.state === "Submitted");
  const supervisor = w.people.find((p) => p.id === project?.supervisorId);
  const date = live ? new Date() : new Date("2026-10-26T12:00:00");
  const deadline = [
    ...mids
      .filter(
        (m) =>
          m.state !== "Approved" &&
          m.due &&
          !w.defenses.some(
            (d) => d.projectId === m.projectId && d.date === m.due && /defense/i.test(m.title),
          ),
      )
      .map((m) => ({
        date: m.due,
        title: m.title,
        desc: m.detail,
        page: "milestones",
        tone: "amber",
      })),
    ...w.meetings
      .filter((m) => m.projectId === project?.id)
      .map((m) => ({
        date: m.date,
        title: m.title,
        desc: timeLabel(m.time) + " · Supervision",
        page: "supervision",
        tone: "blue",
      })),
    ...w.defenses
      .filter((m) => m.projectId === project?.id)
      .map((m) => ({
        date: m.date,
        title: m.title,
        desc: timeLabel(m.time) + " · " + m.room,
        page: "defense",
        tone: "green",
      })),
  ]
    .filter(
      (item) =>
        item.date >=
        `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`,
    )
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 3);
  return (
    <>
      <PageTitle
        eyebrow="STUDENT WORKSPACE"
        title={`Welcome back, ${person.name.split(" ")[0]}.`}
        text="Here’s what’s happening with your final-year research project."
        action={
          <span className="date-pill">
            <CalendarDays size={16} />
            {date.toLocaleDateString("en-US", {
              weekday: "short",
              month: "short",
              day: "numeric",
              year: "numeric",
            })}
          </span>
        }
      />
      <section className="hero">
        <HeroGraphic />
        <div className="hero-body">
          <div className="hero-kicker">
            <span className="hero-tag">
              <FolderOpen size={13} /> ACTIVE PROJECT
            </span>
            {project && <span className="hero-id">{project.id}</span>}
          </div>
          <h2>{project?.title ?? "Start your research project"}</h2>
          <p>
            {project
              ? `${project.department}  ·  Academic Year ${project.year}`
              : "Register a topic and begin your final-year research journey."}
          </p>
          <button className="btn lime" onClick={project ? () => go("projects") : create}>
            {project ? "View my project" : "Register a project"}
            <ArrowRight size={16} />
          </button>
        </div>
        {project && (
          <span className="hero-status">
            <i />
            {project.status}
          </span>
        )}
      </section>
      <div className="stats-grid">
        <Stat
          label="Overall progress"
          value={`${progress}%`}
          hint={phase?.title ?? "Project milestones"}
          icon={Flag}
          tone="green"
          progress={progress}
          onClick={() => go("milestones")}
        />
        <Stat
          label="Milestones approved"
          value={String(done)}
          total={` / ${mids.length}`}
          hint="Approved milestones"
          icon={ClipboardCheck}
          onClick={() => go("milestones")}
        />
        <Stat
          label="Documents submitted"
          value={String(documents.length).padStart(2, "0")}
          hint={pending ? `${pending} awaiting review` : "No pending reviews"}
          icon={FileText}
          tone="violet"
          onClick={() => go("documents")}
        />
        <Stat
          label="Next deadline"
          value={deadline.length ? dateLabel(deadline[0].date) : "—"}
          hint={deadline[0]?.title ?? "No deadlines scheduled"}
          icon={CalendarDays}
          tone="amber"
          onClick={() => go(deadline[0]?.page ?? "milestones")}
        />
      </div>
      <div className="dashboard-grid">
        <Panel
          title="Project milestones"
          subtitle="Track your progress from topic selection to defense."
          action={<LinkButton onClick={() => go("milestones")}>View all</LinkButton>}
          className="timeline-panel"
        >
          {mids.length ? (
            <ol className="timeline">
              {mids.slice(-4).map((m) => (
                <TimelineRow key={m.id} {...m} go={() => go("milestones")} />
              ))}
            </ol>
          ) : (
            <Empty text="Milestones will appear after your project is set up." />
          )}
        </Panel>
        <Panel
          title="Upcoming deadlines"
          subtitle="Dates to keep on your radar."
          action={
            <button
              className="icon-button panel-icon"
              onClick={() => go("defense")}
              aria-label="Open defense schedule"
            >
              <CalendarDays size={17} />
            </button>
          }
          className="deadlines-panel"
        >
          {deadline.length ? (
            <div className="deadline-list">
              {deadline.map((d, index) => (
                <button className="deadline-row" key={d.title + index} onClick={() => go(d.page)}>
                  <span className={`date-tile ${d.tone}`}>
                    <span>{dateLabel(d.date).split(" ")[0]}</span>
                    <strong>{dateLabel(d.date).split(" ")[1]}</strong>
                  </span>
                  <span className="row-text">
                    <strong>{d.title}</strong>
                    <small>{d.desc}</small>
                  </span>
                  <ChevronRight size={15} className="row-chevron" />
                </button>
              ))}
            </div>
          ) : (
            <Empty text="Upcoming events will appear here." />
          )}
        </Panel>
      </div>
      <div className="dashboard-grid bottom-grid">
        <Panel title="Quick actions" subtitle="Get back to the work that matters.">
          <div className="quick-grid">
            <button onClick={project ? upload : create}>
              <IconTile icon={project ? UploadCloud : Plus} />
              <strong>{project ? "Submit a document" : "Register a project"}</strong>
              <ArrowUpRight size={15} />
            </button>
            <button onClick={() => go("assistant")}>
              <IconTile icon={Sparkles} tone="green" />
              <strong>Open AI assistant</strong>
              <ArrowUpRight size={15} />
            </button>
            <button onClick={() => go("library")}>
              <IconTile icon={BookOpen} tone="violet" />
              <strong>Browse library</strong>
              <ArrowUpRight size={15} />
            </button>
          </div>
        </Panel>
        <Panel title="Your supervisor" subtitle="Academic support for your project.">
          {supervisor ? (
            <button
              className="data-row clickable supervision-link"
              onClick={() => go("supervision")}
            >
              <span className="avatar secondary-avatar">{initials(supervisor.name)}</span>
              <span className="row-text">
                <strong>{supervisor.name}</strong>
                <small>{supervisor.department}</small>
              </span>
              <MessageSquare size={17} className="row-chevron" />
            </button>
          ) : (
            <Empty icon={CircleHelp} text="A supervisor has not been assigned yet." />
          )}
        </Panel>
      </div>
      {documents.length > 0 && (
        <Panel
          title="Recent submissions"
          subtitle="Your latest document activity."
          action={<LinkButton onClick={() => go("documents")}>All submissions</LinkButton>}
        >
          {[...documents]
            .reverse()
            .slice(0, 2)
            .map((d) => (
              <Row
                key={d.id}
                title={d.chapter}
                subtitle={`${d.fileName} · v${d.version}`}
                icon={ArrowDownToLine}
                end={<Badge>{d.status}</Badge>}
                onClick={() => go("documents")}
              />
            ))}
        </Panel>
      )}
    </>
  );
}
function TimelineRow({
  title,
  detail,
  state,
  due,
  go,
}: {
  title: string;
  detail: string;
  state: string;
  due: string;
  go: () => void;
}) {
  return (
    <li>
      <button className="timeline-row" onClick={go}>
        <span
          className={`timeline-dot ${state === "Approved" ? "done" : state === "Upcoming" ? "later" : "active"}`}
        >
          {state === "Approved" ? <Check size={15} strokeWidth={2.4} /> : <i />}
        </span>
        <span className="row-text">
          <strong>{title}</strong>
          <small>{detail}</small>
        </span>
        <span className="timeline-date">{dateLabel(due)}</span>
        <Badge>{state}</Badge>
      </button>
    </li>
  );
}
function Stat({
  label,
  value,
  hint,
  icon,
  tone,
  total,
  progress,
  onClick,
}: {
  label: string;
  value: string;
  hint: string;
  icon: typeof Flag;
  tone?: string;
  total?: string;
  progress?: number;
  onClick?: () => void;
}) {
  const content = (
    <>
      <span className="stat-top">
        <IconTile icon={icon} tone={tone} />
        {onClick && <ArrowUpRight size={15} className="stat-arrow" />}
      </span>
      <span className="stat-label">{label}</span>
      <strong className="stat-value">
        {value}
        <small>{total}</small>
      </strong>
      {typeof progress === "number" ? (
        <span className="stat-foot">
          <span className="progress-track">
            <i style={{ width: `${progress}%` }} />
          </span>
        </span>
      ) : (
        <small className="stat-hint">{hint}</small>
      )}
    </>
  );
  return onClick ? (
    <button className="stat-card" onClick={onClick}>
      {content}
    </button>
  ) : (
    <div className="stat-card">{content}</div>
  );
}
