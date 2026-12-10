import { lazy, Suspense, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import {
  Archive,
  ArrowRight,
  BarChart3,
  Bell,
  BookOpen,
  CalendarDays,
  ChevronDown,
  ChevronRight,
  ChevronsUpDown,
  CircleHelp,
  Command,
  Globe2,
  FileText,
  Flag,
  FolderOpen,
  GraduationCap,
  LayoutGrid,
  LogOut,
  Menu,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  UserRound,
  Users,
  X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { api, live, request } from "./api";
import { canAccessPage, pageLabel, scopeWorkspace } from "./access";
import PublicSite, { publicPages } from "./PublicSite";
import { Badge, Empty, Field, Mark, Modal, PageTitle, Panel, Row, submitForm, text } from "./ui";
import type { Mutation, WorkProps } from "./types";
import { demo, empty, id, initials, roleNames, roles, today } from "./workspace";
import type { Person, Role, Workspace } from "./workspace";

const nav: {
  key: string;
  label: string;
  icon: LucideIcon;
  section: "Workspace" | "Research tools" | "Account";
}[] = [
  { key: "overview", label: "Overview", icon: LayoutGrid, section: "Workspace" },
  {
    key: "projects",
    label: "Research projects",
    icon: FolderOpen,
    section: "Workspace",
  },
  {
    key: "documents",
    label: "Submissions",
    icon: FileText,
    section: "Workspace",
  },
  {
    key: "milestones",
    label: "Milestones",
    icon: Flag,
    section: "Workspace",
  },
  {
    key: "supervision",
    label: "Supervision",
    icon: Users,
    section: "Workspace",
  },
  {
    key: "assignments",
    label: "Supervisor assignments",
    icon: Users,
    section: "Workspace",
  },
  {
    key: "defense",
    label: "Defense schedule",
    icon: CalendarDays,
    section: "Workspace",
  },
  {
    key: "users",
    label: "People & accounts",
    icon: UserRound,
    section: "Workspace",
  },
  {
    key: "analytics",
    label: "Analytics & reports",
    icon: BarChart3,
    section: "Workspace",
  },
  {
    key: "configuration",
    label: "System configuration",
    icon: Settings,
    section: "Workspace",
  },
  { key: "assistant", label: "AI research assistant", icon: Sparkles, section: "Research tools" },
  { key: "library", label: "Research library", icon: BookOpen, section: "Research tools" },
  { key: "integrity", label: "Academic integrity", icon: ShieldCheck, section: "Research tools" },
  {
    key: "archive",
    label: "Research archive",
    icon: Archive,
    section: "Research tools",
  },
  { key: "settings", label: "Settings", icon: Settings, section: "Account" },
  { key: "help", label: "Help & support", icon: CircleHelp, section: "Account" },
];
function readPage() {
  return location.hash.slice(1) || "home";
}
const RoleDashboard = lazy(() => import("./RoleDashboard"));
const Dashboard = lazy(() => import("./Dashboard"));
const projectPages = () => import("./ProjectPages");
const operations = () => import("./Operations");
const research = () => import("./ResearchPages");
const components = {
  projects: lazy(() => projectPages().then((m) => ({ default: m.Projects }))),
  documents: lazy(() => projectPages().then((m) => ({ default: m.Documents }))),
  milestones: lazy(() => projectPages().then((m) => ({ default: m.Milestones }))),
  supervision: lazy(() => projectPages().then((m) => ({ default: m.Supervision }))),
  assignments: lazy(() => operations().then((m) => ({ default: m.Assignments }))),
  defense: lazy(() => operations().then((m) => ({ default: m.Defenses }))),
  users: lazy(() => operations().then((m) => ({ default: m.UsersPage }))),
  analytics: lazy(() => operations().then((m) => ({ default: m.Analytics }))),
  configuration: lazy(() => operations().then((m) => ({ default: m.Configuration }))),
  assistant: lazy(() => research().then((m) => ({ default: m.Assistant }))),
  library: lazy(() => research().then((m) => ({ default: m.Library }))),
  integrity: lazy(() => research().then((m) => ({ default: m.Integrity }))),
  archive: lazy(() => operations().then((m) => ({ default: m.ArchivePage }))),
  notifications: lazy(() => research().then((m) => ({ default: m.Notifications }))),
  settings: SettingsPage,
  help: HelpPage,
};

export default function App() {
  const [w, setW] = useState<Workspace>(live ? empty : demo);
  const [bookmarks, setBookmarks] = useState<Record<string, string[]>>({});
  const [personId, setPersonId] = useState<string | null>(live ? null : "student");
  const [livePerson, setLivePerson] = useState<Person | null>(null);
  const [page, setPage] = useState(readPage);
  const [drawer, setDrawer] = useState(false);
  const [profile, setProfile] = useState(false);
  const [dialog, setDialog] = useState<{ title: string; content: ReactNode } | null>(null);
  const [search, setSearch] = useState(false);
  const [toast, setToast] = useState("");
  const [loading, setLoading] = useState(live);
  const [workspaceError, setWorkspaceError] = useState("");
  const timer = useRef<number | undefined>(undefined);
  const saving = useRef(false);
  const profileRef = useRef<HTMLDivElement>(null);
  const person = live ? livePerson : w.people.find((x) => x.id === personId && x.active);
  const main = useRef<HTMLElement>(null);

  const notify = (message: string) => {
    setToast(message);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setToast(""), 4300);
  };
  async function loadWorkspace() {
    try {
      setW(await api.workspace());
      setWorkspaceError("");
    } catch (e) {
      setWorkspaceError(e instanceof Error ? e.message : "Could not load the workspace.");
    }
  }
  useEffect(() => {
    if (!live) return;
    let active = true;
    api
      .profile()
      .then(async (user) => {
        if (!active) return;
        setLivePerson(user);
        try {
          const data = await api.workspace();
          if (active) setW(data);
        } catch (e) {
          if (active)
            setWorkspaceError(e instanceof Error ? e.message : "Could not load the workspace.");
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);
  useEffect(() => {
    const update = () => {
      setPage(readPage());
      setDrawer(false);
    };
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, []);
  useEffect(() => {
    const listener = (e: KeyboardEvent) => {
      if (
        (e.metaKey || e.ctrlKey) &&
        e.key.toLowerCase() === "k" &&
        person &&
        !dialog &&
        !publicPages.includes(page)
      ) {
        e.preventDefault();
        setSearch((x) => !x);
      }
      if (e.key === "Escape") {
        setProfile(false);
        setDrawer(false);
      }
    };
    document.addEventListener("keydown", listener);
    return () => document.removeEventListener("keydown", listener);
  }, [person, dialog, page]);
  useEffect(() => {
    if (!profile) return;
    const outside = (e: PointerEvent) => {
      if (e.target instanceof Node && !profileRef.current?.contains(e.target)) setProfile(false);
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [profile]);
  const go = (next: string) => {
    setPage(next);
    if (readPage() !== next) location.hash = next;
    setDrawer(false);
    setProfile(false);
    window.scrollTo({ top: 0 });
  };
  const close = () => setDialog(null);
  const open = (title: string, content: ReactNode) => {
    setSearch(false);
    setToast("");
    setDialog({ title, content });
  };
  const choose = (r: Role) => {
    const user = w.people.find((x) => x.role === r && x.active);
    if (!user) return notify("No active demo account for this role.");
    setPersonId(user.id);
    close();
    go("overview");
  };
  async function logout() {
    try {
      if (live) {
        await api.logout();
        setLivePerson(null);
        setW(empty);
        setWorkspaceError("");
      } else setPersonId(null);
      go("home");
    } catch (e) {
      notify(e instanceof Error ? e.message : "Could not sign out.");
    }
  }
  async function mutate(action: Mutation) {
    if (saving.current) return false;
    saving.current = true;
    try {
      if (live) {
        await request(action.path, action.method ?? "POST", action.body);
        if (action.path === "/users/me") setLivePerson(await api.profile());
        await loadWorkspace();
      } else if (person && /^\/research\/resources\/[^/]+\/bookmark$/.test(action.path)) {
        const userId = person.id;
        setBookmarks((old) => ({
          ...old,
          [userId]: action.apply({ ...w, savedResources: old[userId] ?? [] }).savedResources,
        }));
      } else
        setW((current) => {
          const updated = action.apply(current);
          if (/^\/(notifications|integrity|research\/resources\/.*\/bookmark)/.test(action.path))
            return updated;
          const audit = [...updated.audit, { id: id(), action: action.message, date: today() }];
          const notices = [...updated.notices];
          const projectId =
            action.body instanceof FormData
              ? String(action.body.get("projectId") ?? "")
              : undefined;
          const doc = action.path.match(/^\/submissions\/([^/]+)\/feedback$/)?.[1];
          const project = updated.projects.find(
            (x) => x.id === (projectId || updated.submissions.find((s) => s.id === doc)?.projectId),
          );
          if (action.path === "/submissions" && project?.supervisorId)
            notices.unshift({
              id: id(),
              title: "New document for review",
              text: project.title,
              date: today(),
              page: "documents",
              read: false,
              recipientId: project.supervisorId,
            });
          if (doc && project)
            notices.unshift({
              id: id(),
              title: "New supervisor feedback",
              text: project.title,
              date: today(),
              page: "documents",
              read: false,
              recipientId: project.studentId,
            });
          return { ...updated, audit, notices };
        });
      notify(action.message);
      return true;
    } catch (e) {
      notify(e instanceof Error ? e.message : "The change could not be saved.");
      return false;
    } finally {
      saving.current = false;
    }
  }
  if (loading)
    return (
      <div className="loading-page">
        <Mark />
        <p>Loading ResearchHub…</p>
      </div>
    );
  if (!person || publicPages.includes(page))
    return (
      <>
        <PublicSite
          page={publicPages.includes(page) ? page : "access"}
          person={person}
          go={go}
          choose={choose}
          onLogin={async (user) => {
            setLivePerson(user);
            await loadWorkspace();
            go("overview");
          }}
        />
        {toast && (
          <div className="toast" role="status">
            {toast}
          </div>
        )}
      </>
    );
  const allowed = nav
    .filter((x) => canAccessPage(person.role, x.key))
    .map((x) => ({ ...x, label: pageLabel(person.role, x.key, x.label) }));
  const current = canAccessPage(person.role, page) ? page : "overview";
  const label = allowed.find((x) => x.key === current)?.label ?? "Notifications";
  const scoped = scopeWorkspace(
    live ? w : { ...w, savedResources: bookmarks[person.id] ?? [] },
    person,
    live,
  );
  const projects = scoped.projects;
  const unread = scoped.notices.filter((x) => !x.read).length;
  const props: WorkProps = {
    w: scoped,
    person,
    projects,
    go: (next) => {
      if (canAccessPage(person.role, next)) go(next);
    },
    mutate,
    open,
    close,
    notify,
  };
  const Current = current === "overview" ? null : components[current as keyof typeof components];
  return (
    <div className="app-shell">
      <a
        className="skip-link"
        href="#main-content"
        onClick={(e) => {
          e.preventDefault();
          main.current?.focus();
        }}
      >
        Skip to content
      </a>
      {drawer && (
        <button
          className="drawer-backdrop"
          aria-label="Close navigation"
          onClick={() => setDrawer(false)}
        />
      )}
      <aside className={`sidebar ${drawer ? "drawer-open" : ""}`}>
        <button className="brand" onClick={() => go("overview")}>
          <Mark />
          <span>
            <strong>
              Research<span>Hub</span>
            </strong>
            <small>MADDA WALABU UNIVERSITY</small>
          </span>
        </button>
        <button
          className="icon-button mobile-close"
          aria-label="Close navigation"
          onClick={() => setDrawer(false)}
        >
          <X size={20} />
        </button>
        <div className="workspace-card">
          <span className="workspace-icon">
            <GraduationCap size={19} />
          </span>
          <span>
            <strong>{roleNames[person.role]} portal</strong>
            <small>{person.department}</small>
          </span>
        </div>
        <nav className="navigation" aria-label="Main navigation">
          {(["Workspace", "Research tools", "Account"] as const)
            .filter((section) => allowed.some((x) => x.section === section))
            .map((section) => (
              <div
                className={`nav-group ${section === "Account" ? "account-nav" : ""}`}
                key={section}
              >
                {section !== "Account" && allowed.some((x) => x.section === section) && (
                  <span className="nav-heading">{section}</span>
                )}
                {allowed
                  .filter((x) => x.section === section)
                  .map(({ icon: Icon, key, label }) => (
                    <button
                      key={key}
                      className={`nav-link ${current === key ? "selected" : ""}`}
                      aria-current={current === key ? "page" : undefined}
                      onClick={() => go(key)}
                    >
                      <Icon size={18} strokeWidth={1.8} />
                      <span>{label}</span>
                      {key === "assistant" && <span className="ai-chip">AI</span>}
                    </button>
                  ))}
              </div>
            ))}
        </nav>
        <div className="side-bottom">
          {!live ? (
            <button
              className="demo-switch"
              onClick={() =>
                open(
                  "Switch demo workspace",
                  <div className="form-stack">
                    <p className="info-note">
                      Explore each role with synthetic data. Demo changes last until you reload.
                    </p>
                    <div className="role-grid">
                      {roles.map((r) => (
                        <button
                          className={`btn ${r === person.role ? "dark" : "outline"}`}
                          key={r}
                          onClick={() => choose(r)}
                        >
                          {roleNames[r]}
                        </button>
                      ))}
                    </div>
                  </div>,
                )
              }
            >
              <span className="demo-mark">
                <i />
              </span>
              <span>
                <strong>Demo workspace</strong>
                <small>Switch role</small>
              </span>
              <ChevronsUpDown size={16} />
            </button>
          ) : (
            <span className="live-indicator">
              <i /> Connected workspace
            </span>
          )}
          <button className="sidebar-public" onClick={() => go("home")}>
            <Globe2 size={16} />
            Public website
            <ChevronRight size={14} />
          </button>
        </div>
      </aside>
      <div className="shell-main">
        <header className="topbar">
          <div className="breadcrumbs">
            <button
              className="icon-button mobile-menu"
              aria-label="Open navigation"
              onClick={() => setDrawer(true)}
            >
              <Menu size={21} />
            </button>
            <button className="breadcrumb-home" onClick={() => go("overview")}>
              Workspace
            </button>
            <ChevronRight size={14} />
            <span>{label}</span>
          </div>
          <div className="top-actions">
            <button
              onClick={() => {
                setProfile(false);
                setSearch(true);
              }}
              className="search-button"
              aria-label="Search workspace"
            >
              <Search size={17} />
              <span>Search anything...</span>
              <kbd>
                <Command size={12} /> K
              </kbd>
            </button>
            <button
              className={`icon-button bell-button ${current === "notifications" ? "is-saved" : ""}`}
              aria-label={unread ? `Notifications, ${unread} unread` : "Notifications"}
              onClick={() => go("notifications")}
            >
              <Bell size={20} />
              {unread > 0 && <i />}
            </button>
            <div className="header-divider" />
            <div className="profile-control" ref={profileRef}>
              <button
                className="profile-button"
                aria-label="Profile menu"
                aria-expanded={profile}
                onClick={() => setProfile(!profile)}
              >
                <span className="avatar">{initials(person.name)}</span>
                <span className="header-person">
                  <strong>{person.name}</strong>
                  <small>{roleNames[person.role]}</small>
                </span>
                <ChevronDown className="profile-chevron" size={15} />
              </button>
              {profile && (
                <div className="profile-menu">
                  <button onClick={() => go("settings")}>
                    <UserRound size={16} />
                    Your profile
                  </button>
                  <button onClick={() => go("home")}>
                    <Globe2 size={16} />
                    Public website
                  </button>
                  <button onClick={() => void logout()}>
                    <LogOut size={16} />
                    {live ? "Sign out" : "Exit demo"}
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>
        <main className="content" id="main-content" ref={main} tabIndex={-1}>
          {workspaceError ? (
            <Panel
              title="Could not load the workspace"
              subtitle={workspaceError}
              action={
                <button className="btn outline" onClick={() => void loadWorkspace()}>
                  Retry
                </button>
              }
            >
              <Empty text="Reconnect to your research workspace to continue." />
            </Panel>
          ) : Current ? (
            <Suspense
              fallback={
                <p className="muted" role="status">
                  Loading workspace page…
                </p>
              }
            >
              <Current key={`${person.id}-${current}`} {...props} />
            </Suspense>
          ) : (
            <Suspense
              fallback={
                <p className="muted" role="status">
                  Loading your dashboard…
                </p>
              }
            >
              {person.role === "student" ? (
                <Dashboard {...props} live={live} />
              ) : (
                <RoleDashboard {...props} />
              )}
            </Suspense>
          )}
          <footer className="main-footer">
            <span>MWU ResearchHub</span>
            <span>
              {live ? "Research workspace" : "Demo data · Not official university records"}
            </span>
          </footer>
        </main>
      </div>
      {dialog && (
        <Modal title={dialog.title} close={close}>
          {dialog.content}
          {toast && (
            <p className="info-note dialog-notice" role="status">
              {toast}
            </p>
          )}
        </Modal>
      )}
      {search && (
        <SearchDialog
          close={() => setSearch(false)}
          items={allowed}
          person={person}
          go={(next) => {
            setSearch(false);
            go(next);
          }}
        />
      )}
      {toast && !dialog && (
        <div className="toast" role="status">
          <span>{toast}</span>
          <button className="icon-button" aria-label="Dismiss message" onClick={() => setToast("")}>
            <X size={16} />
          </button>
        </div>
      )}
    </div>
  );
}
function SearchDialog({
  items,
  person,
  go,
  close,
}: {
  items: typeof nav;
  person: Person;
  go: (page: string) => void;
  close: () => void;
}) {
  const [q, setQ] = useState("");
  const results = items
    .map((x) => ({
      ...x,
      label: x.key === "projects" && person.role === "student" ? "My project" : x.label,
    }))
    .filter((x) => x.label.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <Modal title="Search workspace" close={close}>
      <div className="form-stack">
        <input
          className="search-field"
          autoFocus
          placeholder="Search workspace pages…"
          aria-label="Search pages"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && results[0]) go(results[0].key);
          }}
        />
        <div className="search-results">
          {results.length ? (
            results.map((x) => (
              <Row
                key={x.key}
                icon={x.icon}
                title={x.label}
                subtitle={x.section}
                onClick={() => go(x.key)}
              />
            ))
          ) : (
            <Empty title="No matching pages" text="Try another search." />
          )}
        </div>
      </div>
    </Modal>
  );
}
function SettingsPage(p: WorkProps) {
  return (
    <>
      <PageTitle title="Settings" text="View your account and manage your profile." />
      <Panel
        title="Your profile"
        subtitle="Your academic role is assigned by an authorized administrator."
      >
        <form
          className="form-stack inset settings-form"
          onSubmit={submitForm(async (f) => {
            const name = text(f, "name");
            if (!name) return p.notify("Enter your full name.");
            await p.mutate({
              path: "/users/me",
              method: "PATCH",
              body: { name },
              apply: (w) => ({
                ...w,
                people: w.people.map((x) => (x.id === p.person.id ? { ...x, name } : x)),
              }),
              message: "Profile updated.",
            });
          })}
        >
          <Field label="Full name">
            <input name="name" required defaultValue={p.person.name} />
          </Field>
          <Field label="Email">
            <input value={p.person.email} readOnly />
          </Field>
          <Field label="Department">
            <input value={p.person.department} readOnly />
          </Field>
          <div>
            <Badge tone="blue">{roleNames[p.person.role]}</Badge>
          </div>
          <button className="btn dark self-start">Save profile</button>
        </form>
      </Panel>
    </>
  );
}
function HelpPage(p: WorkProps) {
  return (
    <>
      <PageTitle title="Help & support" text="Learn your way around the research workspace." />
      <Panel title="Getting started">
        {[
          [
            "How do I submit a chapter?",
            "Open Submissions, select a project and chapter, and choose a supported file. After review, feedback and versions stay with the submission.",
          ],
          [
            "Who approves milestones?",
            "Students can submit milestones for approval. Authorized staff record the approval separately.",
          ],
          [
            "How does the AI assistant use sources?",
            "In live mode the assistant displays retrieved sources supplied by the research service. Demo mode returns general guidance with no sources or AI model.",
          ],
          [
            "Are demo records official?",
            "No. The example projects, people, dates, and rubric are synthetic. Public library links point to external institutions.",
          ],
        ].map(([q, a]) => (
          <details className="faq" key={q}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
      </Panel>
      {canAccessPage(p.person.role, "library") && (
        <Panel
          title="Research resources"
          action={
            <button className="link-button" onClick={() => p.go("library")}>
              Open the library
              <ArrowRight size={16} />
            </button>
          }
        >
          <p className="muted inset">
            Explore the institutional links in the research library for methodology and policy
            references.
          </p>
        </Panel>
      )}
    </>
  );
}
