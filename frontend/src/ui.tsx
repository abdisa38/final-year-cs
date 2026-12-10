import { useEffect, useRef } from "react";
import type { FormEvent, ReactNode } from "react";
import { ArrowRight, ChevronRight, FolderOpen, X } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { statusTone } from "./workspace";

export function Mark() {
  return (
    <span className="brand-mark">
      <img src="/researchhub-mark.svg" alt="" width="40" height="40" />
    </span>
  );
}
export function Badge({ children, tone }: { children: string; tone?: string }) {
  return (
    <span className={`badge ${tone ?? statusTone(children)}`}>
      <i />
      {children}
    </span>
  );
}
export function IconTile({ icon: Icon, tone = "blue" }: { icon: LucideIcon; tone?: string }) {
  return (
    <span className={`icon-tile ${tone}`}>
      <Icon size={19} strokeWidth={1.8} />
    </span>
  );
}
export function Empty({
  title = "Nothing here yet",
  text,
  icon: Icon = FolderOpen,
}: {
  title?: string;
  text: string;
  icon?: LucideIcon;
}) {
  return (
    <div className="empty">
      <IconTile icon={Icon} />
      <strong>{title}</strong>
      <p>{text}</p>
    </div>
  );
}
export function Panel({
  title,
  subtitle,
  action,
  children,
  className = "",
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`panel ${className}`}>
      <div className="panel-head">
        <div>
          <h2>{title}</h2>
          {subtitle && <p>{subtitle}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}
export function PageTitle({
  title,
  text,
  action,
  eyebrow = "RESEARCH WORKSPACE",
}: {
  title: string;
  text: string;
  action?: ReactNode;
  eyebrow?: string;
}) {
  return (
    <div className="page-heading">
      <div>
        <span className="eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        <p>{text}</p>
      </div>
      {action}
    </div>
  );
}
export function LinkButton({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <button className="link-button" onClick={onClick}>
      {children}
      <ArrowRight size={15} />
    </button>
  );
}
export function Row({
  icon,
  tone,
  title,
  subtitle,
  end,
  onClick,
}: {
  icon: LucideIcon;
  tone?: string;
  title: string;
  subtitle?: string;
  end?: ReactNode;
  onClick?: () => void;
}) {
  const inner = (
    <>
      <IconTile icon={icon} tone={tone} />
      <span className="row-text">
        <strong>{title}</strong>
        {subtitle && <small>{subtitle}</small>}
      </span>
      {end}
      {onClick && <ChevronRight className="row-chevron" size={16} />}
    </>
  );
  return onClick ? (
    <button type="button" className="data-row clickable" onClick={onClick}>
      {inner}
    </button>
  ) : (
    <div className="data-row">{inner}</div>
  );
}
export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
    </label>
  );
}
export function Modal({
  title,
  children,
  close,
}: {
  title: string;
  children: ReactNode;
  close: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
    return () => {
      if (dialog?.open) dialog.close();
    };
  }, []);
  return (
    <dialog
      className="modal"
      ref={ref}
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.currentTarget === e.target) close();
      }}
      aria-label={title}
    >
      <div className="modal-inner">
        <div className="modal-head">
          <h2>{title}</h2>
          <button className="icon-button" aria-label="Close dialog" onClick={close}>
            <X size={20} />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
export function downloadText(name: string, body: string, type = "text/plain") {
  const url = URL.createObjectURL(new Blob([body], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export const submitForm =
  (fn: (data: FormData) => Promise<unknown> | void) => async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    await fn(new FormData(e.currentTarget));
  };
export const text = (form: FormData, key: string) => String(form.get(key) ?? "").trim();
export function FormFooter({ close, children }: { close: () => void; children: ReactNode }) {
  return (
    <div className="form-footer">
      <button type="button" className="btn outline" onClick={close}>
        Cancel
      </button>
      <button className="btn dark" type="submit">
        {children}
      </button>
    </div>
  );
}
