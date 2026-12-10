import { useRef, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Bell,
  BookOpen,
  Bookmark,
  Check,
  Database,
  FileText,
  LibraryBig,
  Paperclip,
  Plus,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import type { WorkProps } from "./types";
import { api, live } from "./api";
import type { Source } from "./api";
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
import { dateLabel, id, safeUrl } from "./workspace";

export function Library(p: WorkProps) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All resources");
  const [saved, setSaved] = useState(false);
  const list = p.w.resources.filter(
    (x) =>
      `${x.title} ${x.institution} ${x.category} ${x.summary}`
        .toLowerCase()
        .includes(query.toLowerCase()) &&
      (filter === "All resources" || x.category === filter) &&
      (!saved || p.w.savedResources.includes(x.id)),
  );
  function add() {
    p.open(
      "Add research resource",
      <form
        className="form-stack"
        onSubmit={submitForm(async (f) => {
          const url = safeUrl(text(f, "url"));
          if (!url) return p.notify("Enter a valid HTTP or HTTPS source URL.");
          const item = {
            id: id(),
            title: text(f, "title"),
            institution: text(f, "institution"),
            category: text(f, "category"),
            summary: text(f, "summary"),
            url,
          };
          if (
            await p.mutate({
              path: "/research/resources",
              body: item,
              apply: (w) => ({ ...w, resources: [...w.resources, item] }),
              message: "Research resource added.",
            })
          )
            p.close();
        })}
      >
        <Field label="Resource title">
          <input name="title" required />
        </Field>
        <Field label="Institution or author">
          <input name="institution" required />
        </Field>
        <Field label="Category">
          <select name="category">
            <option>Repository</option>
            <option>Guide</option>
            <option>Dataset</option>
            <option>Publication</option>
          </select>
        </Field>
        <Field label="Official source URL">
          <input type="url" name="url" required />
        </Field>
        <Field label="Summary">
          <textarea name="summary" rows={3} required />
        </Field>
        <FormFooter close={p.close}>Add resource</FormFooter>
      </form>,
    );
  }
  return (
    <>
      <PageTitle
        title={p.person.role === "librarian" ? "Resource catalog" : "Research library"}
        text="Search academic resources and Ethiopian institutional repositories."
        action={
          p.person.role === "librarian" ? (
            <button className="btn dark" onClick={add}>
              <Plus size={16} />
              Add resource
            </button>
          ) : undefined
        }
      />
      <div className="filters standalone">
        <input
          placeholder="Search research resources…"
          aria-label="Search resources"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <select
          aria-label="Resource category"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          {["All resources", ...new Set(p.w.resources.map((x) => x.category))].map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
        <button
          className={`btn ${saved ? "dark" : "outline"}`}
          aria-pressed={saved}
          onClick={() => setSaved(!saved)}
        >
          <Bookmark size={16} />
          Saved
        </button>
      </div>
      {list.length ? (
        <div className="library-grid">
          {list.map((x) => {
            const isSaved = p.w.savedResources.includes(x.id);
            const href = safeUrl(x.url);
            return (
              <article className="resource-card panel" key={x.id}>
                <div className="resource-top">
                  <IconTile
                    icon={
                      x.category === "Dataset"
                        ? Database
                        : x.category === "Guide"
                          ? FileText
                          : LibraryBig
                    }
                    tone={
                      x.category === "Dataset"
                        ? "green"
                        : x.category === "Guide"
                          ? "violet"
                          : "blue"
                    }
                  />
                  <button
                    className={`icon-button ${isSaved ? "is-saved" : ""}`}
                    aria-label={isSaved ? "Remove bookmark" : "Bookmark resource"}
                    aria-pressed={isSaved}
                    onClick={() =>
                      void p.mutate({
                        path: `/research/resources/${x.id}/bookmark`,
                        method: isSaved ? "DELETE" : "POST",
                        apply: (w) => ({
                          ...w,
                          savedResources: isSaved
                            ? w.savedResources.filter((y) => y !== x.id)
                            : [...new Set([...w.savedResources, x.id])],
                        }),
                        message: isSaved ? "Bookmark removed." : "Resource saved.",
                      })
                    }
                  >
                    <Bookmark size={18} fill={isSaved ? "currentColor" : "none"} />
                  </button>
                </div>
                <span className="resource-category">
                  {x.category} · {x.institution}
                </span>
                <h2>{x.title}</h2>
                <p>{x.summary}</p>
                {href && (
                  <a target="_blank" rel="noreferrer" className="link-button" href={href}>
                    Open source
                    <ArrowUpRight size={15} />
                  </a>
                )}
              </article>
            );
          })}
        </div>
      ) : (
        <Panel title="Research resources">
          <Empty
            icon={BookOpen}
            title="No matching resources"
            text="Try another search or clear your filters."
          />
        </Panel>
      )}
    </>
  );
}

type Message = { role: "user" | "assistant"; text: string; sources?: Source[] };
const modes = [
  "Research questions",
  "Methodology",
  "Literature review",
  "Topic exploration",
  "Academic writing",
  "Citations",
  "Defense preparation",
  "Document analysis",
];
const starters = [
  {
    mode: "Methodology",
    title: "Choose a methodology",
    prompt: "How should I choose a methodology for my project?",
  },
  {
    mode: "Literature review",
    title: "Plan a literature review",
    prompt: "How can I structure my literature review?",
  },
  {
    mode: "Citations",
    title: "Check my citations",
    prompt: "How can I verify and organize my citations?",
  },
  {
    mode: "Defense preparation",
    title: "Prepare for defense",
    prompt: "What questions should I practice before my defense?",
  },
];
const guidance: Record<string, string> = {
  "Research questions":
    "Turn the research problem into one focused question. Identify the population or system, the outcome you can measure, and the available data. Ask your supervisor whether the scope fits the semester.",
  Methodology:
    "Start with your research question and define the outcome you want to measure. Compare methods by data availability, ethics requirements, cost, and evaluation criteria. Document limitations and review your choice with your supervisor.",
  "Literature review":
    "Define search terms and inclusion criteria before reading. Record each source’s method, key findings, and limitations. Organize the review around themes and contrast studies instead of listing summaries.",
  "Topic exploration":
    "List the problem, the population it affects, candidate datasets, and a feasible outcome. Use institutionally approved repositories to look for related work before finalizing the scope.",
  "Academic writing":
    "Give each paragraph one central claim. Introduce the claim, support it with evidence, and explain how it relates to your research question. Be explicit about uncertainty.",
  Citations:
    "Check author, year, title, and publication details against the original source. Record a DOI or stable URL when the publisher supplies one. Use one citation style consistently and cross-check every in-text citation against the reference list.",
  "Defense preparation":
    "Practice explaining your research problem, your choice of method, how you validated your results, and where the evidence is limited. Be ready to name one improvement you would make with more time.",
  "Document analysis":
    "A connected research service is required to analyze documents. You can prepare by identifying the sections you want to examine and which claims need supporting sources.",
};
export function Assistant(p: WorkProps) {
  const [mode, setMode] = useState(modes[0]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [question, setQuestion] = useState("");
  const [file, setFile] = useState<File>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const field = useRef<HTMLTextAreaElement>(null);
  const fileField = useRef<HTMLInputElement>(null);
  async function send(value = question, chosen = mode) {
    const q = value.trim();
    if (!q || busy) return;
    setBusy(true);
    setError("");
    const history = messages.map(({ role, text }) => ({ role, text }));
    const existing = [
      ...messages,
      { role: "user", text: file ? `${q}\nAttachment: ${file.name}` : q } as Message,
    ];
    setMessages(existing);
    try {
      const payload = live
        ? await api.chat({ question: q, mode: chosen, projectId: p.projects[0]?.id, history }, file)
        : { answer: `Demo guidance · no sources retrieved\n\n${guidance[chosen]}`, sources: [] };
      setMessages([
        ...existing,
        { role: "assistant", text: payload.answer, sources: payload.sources },
      ]);
      setQuestion("");
      setFile(undefined);
      if (fileField.current) fileField.current.value = "";
    } catch (e) {
      setMessages(messages);
      setQuestion(q);
      setError(e instanceof Error ? e.message : "Could not get a response. Try again.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <PageTitle
        eyebrow="RESEARCH SUPPORT"
        title="AI research assistant"
        text="Explore research questions, refine your methodology, and work with sources."
        action={
          <button
            className="btn outline"
            disabled={busy}
            onClick={() => {
              setMessages([]);
              setError("");
              setQuestion("");
              setFile(undefined);
              if (fileField.current) fileField.current.value = "";
            }}
          >
            <RotateCcw size={16} />
            New chat
          </button>
        }
      />
      <section className="panel assistant-panel">
        <div className="assistant-toolbar">
          <div className="detail-inline">
            <IconTile icon={Sparkles} tone="green" />
            <span>
              <strong>Research assistant</strong>
              <small>
                {live ? "Connected to research service" : "Demo mode · No model connected"}
              </small>
            </span>
          </div>
          <select
            aria-label="Assistant mode"
            value={mode}
            onChange={(e) => setMode(e.target.value)}
          >
            {modes.map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </div>
        <div className="thread" aria-live="polite">
          {!messages.length ? (
            <div className="assistant-intro">
              <IconTile icon={Sparkles} tone="green" />
              <h2>What are you researching?</h2>
              <p>Use the assistant to develop your own work, not to replace it.</p>
              <div className="starter-grid">
                {starters.map((s) => (
                  <button
                    className="btn outline"
                    key={s.mode}
                    onClick={() => {
                      setMode(s.mode);
                      setQuestion(s.prompt);
                      field.current?.focus();
                    }}
                  >
                    {s.title}
                    <ArrowRight size={15} />
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((m, index) => (
              <article className={`message ${m.role}`} key={index}>
                <strong>{m.role === "user" ? "You" : "Research assistant"}</strong>
                <p>{m.text}</p>
                {m.sources && m.sources.length > 0 && (
                  <div className="sources">
                    <strong>Retrieved sources</strong>
                    {m.sources.map((s, i) => {
                      const href = safeUrl(s.url ?? "");
                      const label = [s.title, s.author, s.year, s.section]
                        .filter(Boolean)
                        .join(" · ");
                      return href ? (
                        <a
                          className="link-button"
                          key={i}
                          href={href}
                          target="_blank"
                          rel="noreferrer"
                        >
                          {label}
                          <ArrowUpRight size={14} />
                        </a>
                      ) : (
                        <span key={i}>{label}</span>
                      );
                    })}
                  </div>
                )}
              </article>
            ))
          )}
          {busy && (
            <p className="muted" role="status">
              Preparing a response…
            </p>
          )}
        </div>
        {error && (
          <p role="alert" className="info-note inset">
            {error}
          </p>
        )}
        <form
          className="chat-form"
          onSubmit={(e) => {
            e.preventDefault();
            void send();
          }}
        >
          <textarea
            ref={field}
            rows={2}
            aria-label="Research question"
            placeholder="Ask a research question…"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                void send();
              }
            }}
          />
          {file && (
            <button
              className="link-button"
              type="button"
              onClick={() => {
                setFile(undefined);
                if (fileField.current) fileField.current.value = "";
              }}
            >
              {file.name}
              <X size={14} />
            </button>
          )}
          <div className="chat-controls">
            <input
              hidden
              ref={fileField}
              type="file"
              accept=".pdf,.docx"
              onChange={(e) => {
                const value = e.target.files?.[0];
                if (
                  value &&
                  (!/\.(pdf|docx)$/i.test(value.name) ||
                    value.size > 25 * 1024 * 1024 ||
                    !value.size)
                ) {
                  setError("Choose a PDF or DOCX file up to 25 MB.");
                  e.target.value = "";
                  return;
                }
                setFile(value);
                setError("");
                if (value) setMode("Document analysis");
              }}
            />
            <button
              type="button"
              className="btn outline"
              onClick={() =>
                live
                  ? fileField.current?.click()
                  : setError(
                      "Document analysis requires a connected research service. No file is sent in demo mode.",
                    )
              }
            >
              <Paperclip size={16} />
              Attach document
            </button>
            <button className="btn dark" disabled={!question.trim() || busy}>
              <Send size={16} />
              Send
            </button>
          </div>
        </form>
        <p className="assistant-foot">
          Verify sources and discuss academic decisions with your supervisor.
        </p>
      </section>
    </>
  );
}

const checklist = [
  "Cited all sources used in my work",
  "Checked references against original sources",
  "Disclosed any use of AI research tools",
  "Reviewed research ethics and data permissions",
];
export function Integrity(p: WorkProps) {
  const [author, setAuthor] = useState("");
  const [year, setYear] = useState("");
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [citation, setCitation] = useState("");
  return (
    <>
      <PageTitle
        title="Academic integrity"
        text="Review ethical research practices and format references."
      />
      <div className="dashboard-grid">
        <Panel
          title="Citation formatter"
          subtitle="Create a basic APA-style reference using verified details."
        >
          <form
            className="form-stack inset"
            onSubmit={(e) => {
              e.preventDefault();
              if (!author.trim() || !title.trim() || !year) return;
              const link = url.trim() ? safeUrl(url.trim()) : "";
              if (url.trim() && !link) return p.notify("Enter a valid source URL.");
              setCitation(`${author.trim()} (${year}). ${title.trim()}.${link ? ` ${link}` : ""}`);
            }}
          >
            <Field label="Author or organization">
              <input required value={author} onChange={(e) => setAuthor(e.target.value)} />
            </Field>
            <Field label="Year">
              <input
                type="number"
                min="1000"
                max="2100"
                required
                value={year}
                onChange={(e) => setYear(e.target.value)}
              />
            </Field>
            <Field label="Title">
              <input required value={title} onChange={(e) => setTitle(e.target.value)} />
            </Field>
            <Field label="Source URL (optional)">
              <input type="url" value={url} onChange={(e) => setUrl(e.target.value)} />
            </Field>
            <button className="btn dark self-start">Format citation</button>
            {citation && (
              <div className="info-note">
                <p>{citation}</p>
                <button
                  type="button"
                  className="link-button"
                  onClick={() => downloadText("citation.txt", citation)}
                >
                  Download citation
                  <ArrowRight size={16} />
                </button>
              </div>
            )}
          </form>
        </Panel>
        <Panel
          title="Integrity checklist"
          subtitle="A self-review, not an official ethics or plagiarism determination."
        >
          <div className="checklist">
            {checklist.map((x) => {
              const checked = p.w.integrity.includes(x);
              return (
                <label key={x}>
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() =>
                      void p.mutate({
                        path: "/integrity/checklist",
                        method: "PATCH",
                        body: { item: x, checked: !checked },
                        apply: (w) => ({
                          ...w,
                          integrity: checked
                            ? w.integrity.filter((y) => y !== x)
                            : [...new Set([...w.integrity, x])],
                        }),
                        message: "Checklist updated.",
                      })
                    }
                  />
                  {x}
                </label>
              );
            })}
          </div>
          <p className="info-note inset">
            Similarity scores do not prove plagiarism. This workspace does not run plagiarism
            detection.
          </p>
        </Panel>
      </div>
    </>
  );
}
export function Notifications(p: WorkProps) {
  const notices = p.w.notices.filter((x) => !x.recipientId || x.recipientId === p.person.id);
  const unread = notices.filter((x) => !x.read);
  async function mark(itemId?: string) {
    return p.mutate({
      path: itemId ? `/notifications/${itemId}/read` : "/notifications/read-all",
      method: "PATCH",
      body: {},
      apply: (w) => ({
        ...w,
        notices: w.notices.map((x) =>
          (!x.recipientId || x.recipientId === p.person.id) && (!itemId || x.id === itemId)
            ? { ...x, read: true }
            : x,
        ),
      }),
      message: itemId ? "Notification read." : "Notifications marked as read.",
    });
  }
  return (
    <>
      <PageTitle
        title="Notifications"
        text="Stay current on project reviews, deadlines, and assignments."
        action={
          <button className="btn outline" disabled={!unread.length} onClick={() => void mark()}>
            <Check size={16} />
            Mark all as read
          </button>
        }
      />
      <Panel title="Inbox" subtitle={`${unread.length} unread`}>
        {notices.length ? (
          notices.map((n) => (
            <Row
              key={n.id}
              icon={Bell}
              tone={n.read ? "neutral" : "blue"}
              title={n.title}
              subtitle={`${n.text} · ${dateLabel(n.date)}`}
              end={!n.read && <Badge tone="blue">New</Badge>}
              onClick={async () => {
                if (n.read || (await mark(n.id))) p.go(n.page);
              }}
            />
          ))
        ) : (
          <Empty icon={Bell} text="You’re all caught up." />
        )}
      </Panel>
    </>
  );
}
