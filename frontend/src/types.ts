import type { ReactNode } from "react";
import type { Person, Project, Workspace } from "./workspace";
export type Mutation = {
  path: string;
  method?: string;
  body?: unknown;
  apply: (current: Workspace) => Workspace;
  message: string;
};
export type WorkProps = {
  w: Workspace;
  person: Person;
  projects: Project[];
  go: (page: string) => void;
  mutate: (action: Mutation) => Promise<boolean>;
  open: (title: string, content: ReactNode) => void;
  close: () => void;
  notify: (message: string) => void;
};
