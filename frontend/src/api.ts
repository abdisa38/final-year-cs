import type { Person, Workspace } from "./workspace";

const base = import.meta.env.VITE_API_BASE_URL?.trim().replace(/\/+$/, "");
export const live = Boolean(base);
export type Source = {
  title: string;
  author?: string;
  year?: string;
  section?: string;
  url?: string;
};
export type Answer = { answer: string; sources: Source[] };

export async function request<T>(path: string, method = "GET", body?: unknown): Promise<T> {
  const response = await fetch(`${base || ""}/api${path}`, {
    method,
    credentials: "include",
    headers: {
      Accept: "application/json",
      ...(body && !(body instanceof FormData) ? { "Content-Type": "application/json" } : {}),
    },
    body: body instanceof FormData ? body : body === undefined ? undefined : JSON.stringify(body),
  });
  if (response.status === 401) throw new Error("Please sign in to continue.");
  if (response.status === 403) throw new Error("You do not have permission for this action.");
  if (!response.ok)
    throw new Error(
      `The server could not complete this request (${response.status}). Please try again.`,
    );
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

export const api = {
  workspace: () => request<Workspace>("/workspace"),
  profile: () => request<Person>("/users/me"),
  login: (body: { email: string; password: string }) => request<void>("/auth/login", "POST", body),
  logout: () => request<void>("/auth/logout", "POST"),
  chat: (
    body: {
      question: string;
      mode: string;
      projectId?: string;
      history: { role: "user" | "assistant"; text: string }[];
    },
    file?: File,
  ) => {
    if (!file) return request<Answer>("/ai/chat", "POST", body);
    const form = new FormData();
    form.set("context", JSON.stringify(body));
    form.set("file", file);
    return request<Answer>("/ai/analyze-document", "POST", form);
  },
};
