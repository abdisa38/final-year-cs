import { useEffect, useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Compass,
  FileCheck2,
  Files,
  GraduationCap,
  Landmark,
  LibraryBig,
  LockKeyhole,
  Plus,
  ShieldCheck,
  UsersRound,
} from "lucide-react";
import { api, live, request } from "./api";
import { Field, Mark, Modal, submitForm, text } from "./ui";
import { publicResources, roleNames, roles } from "./workspace";
import type { Person, Role } from "./workspace";

export const publicPages = ["home", "platform", "resources", "support", "access"];
const roleIcons = {
  student: GraduationCap,
  supervisor: FileCheck2,
  coordinator: UsersRound,
  examiner: Files,
  librarian: LibraryBig,
  admin: ShieldCheck,
};
const work = {
  student: "Build your project, submit chapters, and track feedback.",
  supervisor: "Review chapters, approve milestones, and guide students.",
  coordinator: "Approve topics, allocate supervisors, and arrange defenses.",
  examiner: "Access assigned materials and submit defense assessments.",
  librarian: "Curate academic resources and manage archive publication.",
  admin: "Manage user access, academic settings, and audit records.",
};
const stages = [
  {
    icon: Compass,
    number: "01",
    title: "Define your research",
    text: "Register a topic, set objectives, and submit your proposal for review.",
  },
  {
    icon: BookOpen,
    number: "02",
    title: "Develop your project",
    text: "Work with your supervisor, submit chapters, and track revisions and milestones.",
  },
  {
    icon: GraduationCap,
    number: "03",
    title: "Defend and publish",
    text: "Prepare for your defense and make approved work discoverable through the library.",
  },
];
const faq = [
  [
    "Who can use ResearchHub?",
    "The public site is open to everyone. Authenticated workspaces are intended for authorized students, supervisors, department coordinators, examiners, librarians, and administrators.",
  ],
  [
    "What can I try in the demo?",
    "Choose any of the six roles, then test how topic approvals, submissions, assessments, and the archive fit together. Demo records are synthetic and reset when the page reloads.",
  ],
  [
    "Can I read research without an account?",
    "Yes. The resources on this page link to public institutional repositories and datasets. Each institution sets its own access rules.",
  ],
  [
    "Who can see my project documents?",
    "Project work is intended for authorized participants only. In demo mode, use sample files and never upload confidential or personal records.",
  ],
];

type Props = {
  page: string;
  person?: Person | null;
  go: (page: string) => void;
  choose: (r: Role) => void;
  onLogin: (p: Person) => Promise<void>;
};
export default function PublicSite({ page, person, go, choose, onLogin }: Props) {
  useEffect(() => {
    if (["platform", "resources", "support"].includes(page))
      document.getElementById(page)?.scrollIntoView({ block: "start" });
    else if (page === "home") window.scrollTo(0, 0);
  }, [page]);
  const access = () => go(person && live ? "overview" : "access");
  return (
    <div className="public-site">
      <a
        className="skip-link"
        href="#public-main"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById("public-main")?.focus();
        }}
      >
        Skip to content
      </a>
      <header className="public-header">
        <div className="public-wrap public-header-inner">
          <a className="brand" href="#home" aria-label="ResearchHub home">
            <Mark />
            <span>
              <strong>
                Research<span>Hub</span>
              </strong>
              <small>MADDA WALABU UNIVERSITY</small>
            </span>
          </a>
          <nav aria-label="Public navigation">
            <a href="#platform">Platform</a>
            <a href="#resources">Resources</a>
            <a href="#support">Help</a>
          </nav>
          <button className="btn public-nav-cta" onClick={access}>
            {person && live ? "Open workspace" : live ? "Sign in" : "Enter workspace"}
            <ArrowUpRight size={15} />
          </button>
        </div>
      </header>
      <main id="public-main" tabIndex={-1}>
        <section className="public-hero public-wrap">
          <div className="public-hero-copy">
            <div className="public-kicker">
              <Landmark size={15} /> MADDA WALABU UNIVERSITY
            </div>
            <h1>
              From the first
              <br className="public-hero-break" /> question to the
              <br className="public-hero-break" /> <em>final defense.</em>
            </h1>
            <p>
              One research workspace for final-year students and the people who guide, review, and
              publish their work.
            </p>
            <div className="public-actions">
              <button className="btn public-primary" onClick={access}>
                {live ? "Open workspace" : "Explore the demo"}
                <ArrowRight size={18} />
              </button>
              <a className="btn public-secondary" href="#platform">
                How it works
                <ArrowDown size={15} />
              </a>
            </div>
            <div className="public-meta">
              <span>
                <LockKeyhole size={14} /> Role-based workspace
              </span>
              <span>
                <BookOpen size={15} /> Open research resources
              </span>
            </div>
          </div>
          <figure className="public-figure">
            <img
              src="/campus-aerial.webp"
              fetchPriority="high"
              width="738"
              height="414"
              alt="Aerial view of a university campus and its curved central building with a teal dome"
            />
            <figcaption>
              <span className="public-caption-icon">
                <Landmark size={20} />
              </span>
              <span>
                <strong>Campus view</strong>
              </span>
            </figcaption>
          </figure>
        </section>
        <section className="public-lifecycle" id="platform">
          <div className="public-wrap">
            <div className="public-section-head">
              <div>
                <span className="public-eyebrow">THE RESEARCH JOURNEY</span>
                <h2>A clear path through your project.</h2>
              </div>
              <p>See what’s due, who needs to review it, and what happens next.</p>
            </div>
            <div className="stage-grid">
              {stages.map(({ icon: Icon, number, title, text }) => (
                <article className="stage-card" key={number}>
                  <div className="stage-top">
                    <span>
                      <Icon size={24} />
                    </span>
                    <i>{number}</i>
                  </div>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
        <section className="public-roles public-wrap">
          <div className="public-section-head">
            <div>
              <span className="public-eyebrow">ONE CONNECTED PLATFORM</span>
              <h2>Different roles. Clear responsibilities.</h2>
            </div>
            <p>Each workspace shows the tasks and records that belong to that role.</p>
          </div>
          <div className="public-role-grid">
            {roles.map((r) => {
              const Icon = roleIcons[r];
              return (
                <article className="public-role" key={r}>
                  <span>
                    <Icon size={21} />
                  </span>
                  <div>
                    <h3>{roleNames[r]}</h3>
                    <p>{work[r]}</p>
                  </div>
                  {!live && (
                    <button
                      className="icon-button"
                      aria-label={`Open ${roleNames[r]} demo`}
                      onClick={() => choose(r)}
                    >
                      <ArrowUpRight size={17} />
                    </button>
                  )}
                </article>
              );
            })}
          </div>
        </section>
        <section className="public-library" id="resources">
          <div className="public-wrap">
            <div className="public-section-head">
              <div>
                <span className="public-eyebrow">OPEN ACADEMIC RESOURCES</span>
                <h2>Start with a trusted source.</h2>
              </div>
              <p>
                Explore Ethiopian academic repositories, research guides, and public datasets. No
                sign-in required.
              </p>
            </div>
            <div className="public-source-grid">
              {publicResources.map((source) => (
                <a
                  className="public-source"
                  key={source.id}
                  href={source.url}
                  target="_blank"
                  rel="noreferrer"
                >
                  <span className="public-source-tag">
                    <LibraryBig size={15} />
                    {source.category}
                  </span>
                  <h3>{source.title}</h3>
                  <p>{source.summary}</p>
                  <span className="public-source-link">
                    Visit source
                    <ArrowUpRight size={15} />
                  </span>
                </a>
              ))}
            </div>
          </div>
        </section>
        <section className="public-help public-wrap" id="support">
          <div>
            <span className="public-eyebrow">HELP CENTER</span>
            <h2>Before you get started.</h2>
            <p>Learn who can use the platform and what the demo includes.</p>
          </div>
          <div>
            {faq.map(([question, answer]) => (
              <details key={question}>
                <summary>
                  {question}
                  <Plus size={19} />
                </summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </section>
        <section className="public-wrap public-final">
          <div>
            <span className="public-eyebrow">YOUR NEXT STEP</span>
            <h2>Find your workspace.</h2>
            <p>
              {live
                ? "Sign in to see the tools and records available to you."
                : "Try one of six workspaces with sample data. No account needed."}
            </p>
          </div>
          <button className="btn public-primary" onClick={access}>
            {live ? "Open workspace" : "Explore the demo"}
            <ArrowRight size={17} />
          </button>
        </section>
      </main>
      <footer className="public-footer">
        <div className="public-wrap">
          <div>
            <a className="brand" href="#home">
              <Mark />
              <span>
                <strong>
                  Research<span>Hub</span>
                </strong>
                <small>MADDA WALABU UNIVERSITY</small>
              </span>
            </a>
            <p>A final-year research management platform concept.</p>
          </div>
          <nav aria-label="Footer navigation">
            <a href="#platform">Platform</a>
            <a href="#resources">Resources</a>
            <a href="#support">Help</a>
          </nav>
        </div>
      </footer>
      {page === "access" && (
        <AccessDialog choose={choose} onLogin={onLogin} close={() => go("home")} />
      )}
    </div>
  );
}

function AccessDialog({
  choose,
  onLogin,
  close,
}: Pick<Props, "choose" | "onLogin"> & { close: () => void }) {
  const [mode, setMode] = useState<"login" | "register" | "reset">("login");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const goMode = (m: typeof mode) => {
    setMessage("");
    setMode(m);
  };
  return (
    <Modal
      title={
        !live
          ? "Choose your demo workspace"
          : mode === "register"
            ? "Student registration"
            : mode === "reset"
              ? "Reset your password"
              : "Sign in to ResearchHub"
      }
      close={close}
    >
      <div className="form-stack">
        <p className="muted">
          {live
            ? "Use your authorized university account."
            : "Try a role with synthetic data. No credentials are required."}
        </p>
        {!live ? (
          <div className="access-role-grid">
            {roles.map((r) => {
              const Icon = roleIcons[r];
              return (
                <button key={r} onClick={() => choose(r)}>
                  <span className="access-role-icon">
                    <Icon size={20} />
                  </span>
                  <span>
                    <strong>{roleNames[r]}</strong>
                    <small>{work[r]}</small>
                  </span>
                  <ArrowRight size={16} />
                </button>
              );
            })}
          </div>
        ) : (
          <>
            <form
              className="form-stack"
              onSubmit={submitForm(async (f) => {
                if (busy) return;
                setBusy(true);
                setMessage("");
                try {
                  const email = text(f, "email");
                  const password = String(f.get("password") ?? "");
                  if (mode === "login") {
                    await api.login({ email, password });
                    await onLogin(await api.profile());
                  } else if (mode === "register") {
                    await request("/auth/register", "POST", {
                      email,
                      password,
                      name: text(f, "name"),
                      universityId: text(f, "universityId"),
                    });
                    setMessage("Registration submitted for authorized review.");
                  } else {
                    await request("/auth/forgot-password", "POST", { email });
                    setMessage(
                      "If an authorized account exists, password reset instructions will be sent.",
                    );
                  }
                } catch (e) {
                  setMessage(e instanceof Error ? e.message : "The request failed.");
                } finally {
                  setBusy(false);
                }
              })}
            >
              {mode === "register" && (
                <>
                  <Field label="Full name">
                    <input name="name" autoComplete="name" required />
                  </Field>
                  <Field label="University student ID">
                    <input name="universityId" placeholder="e.g. UGRR/50002/15" required />
                  </Field>
                </>
              )}
              <Field label="University email">
                <input autoComplete="email" name="email" type="email" required />
              </Field>
              {mode !== "reset" && (
                <Field label="Password">
                  <input
                    autoComplete={mode === "login" ? "current-password" : "new-password"}
                    name="password"
                    type="password"
                    minLength={mode === "register" ? 8 : undefined}
                    required
                  />
                </Field>
              )}
              <button className="btn dark" disabled={busy}>
                {busy
                  ? "Please wait…"
                  : mode === "register"
                    ? "Request access"
                    : mode === "reset"
                      ? "Send reset instructions"
                      : "Sign in"}
              </button>
              {message && (
                <p role="status" className="info-note">
                  {message}
                </p>
              )}
            </form>
            <div className="login-links">
              {mode === "login" ? (
                <>
                  <button className="link-button" onClick={() => goMode("reset")}>
                    Forgot password?
                  </button>
                  <button className="link-button" onClick={() => goMode("register")}>
                    Student registration
                  </button>
                </>
              ) : (
                <button className="link-button" onClick={() => goMode("login")}>
                  Back to sign in
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </Modal>
  );
}
