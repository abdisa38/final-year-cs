# MWU ResearchHub frontend

A React and TypeScript workspace for final-year research at Madda Walabu University. The app opens on the public ResearchHub homepage, with an overview of the project lifecycle, academic resource links, and help. Choose **Explore the demo** to enter a role-specific workspace. Use **Demo workspace → Switch role** to try the other roles, or **Public website** in the sidebar to return home.

The demo uses synthetic names, project records, dates, and assessment criteria. Records and uploaded files are held in memory in the current tab and reset on reload. The public research links are institutional links, not copies of restricted content. The demo assistant returns example academic guidance without a model or retrieved citations.

## Try a cross-role workflow

1. In **Student**, open **My project** and register a draft. Open the draft and submit it for approval.
2. Switch to **Coordinator**, open **Research projects**, and approve the submitted topic. In **Supervisor assignments**, choose that project and confirm a candidate.
3. Return to **Student** and submit a document. Switch to the assigned **Supervisor** to review it. Return to **Student** to see feedback or upload a new version.
4. Schedule a defense as **Coordinator**. As the assigned **Examiner**, submit a rubric assessment. The Coordinator publishes the outcome; the Student can then view it.
5. When the Coordinator records the project as complete and its final report has been approved, the **Librarian** can create a restricted archive record and later publish it if authorized.

## Connect an Express backend

Set `VITE_API_BASE_URL` to the public Express origin without `/api`, e.g. `https://research-api.example.edu`, in the Vite environment. An unset value starts demo mode. The frontend never includes database connection strings or provider keys. Requests are made with `credentials: 'include'`; implement an appropriate secure cookie session, CSRF protection for writes, and a strict CORS allowlist. Use authorized records only. There is no fallback to demo data when the configured backend fails.

`src/api.ts` is the fetch entry point. `src/workspace.ts` defines the frontend DTOs. The app expects plain JSON data or a `204` for write-only responses. Add an Express adapter that maps canonical database records and backend status enums to these DTOs. For example, an Express `under-review` submission can map to the UI's `In review` label. Do not send data outside the signed-in user's permissions to populate a snapshot; UI visibility is not authorization. `src/access.ts` defines the frontend navigation and applies additional display filters (e.g. examiner materials are limited to approved final reports and defense slides). This is not a substitute for the backend’s role- and record-level checks. IDs in paths must be stable URL-safe identifiers.

| Route                                                                                                             | Use                                                                                                                                                                  |
| ----------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `POST /api/auth/login`, `POST /api/auth/logout`                                                                   | Establish and end a user session                                                                                                                                     |
| `POST /api/auth/register`, `POST /api/auth/forgot-password`                                                       | Student registration request and reset email request                                                                                                                 |
| `GET /api/users/me`, `PATCH /api/users/me`                                                                        | Read the signed-in `Person` DTO and update their name                                                                                                                |
| `GET /api/workspace`                                                                                              | Return the role-scoped `Workspace` DTO. The UI refreshes this snapshot after writes.                                                                                 |
| `POST /api/projects`, `PATCH /api/projects/:id`, `POST /api/projects/:id/submit`, `POST /api/projects/:id/review` | Project drafts, approval and completion transitions                                                                                                                  |
| `POST /api/assignments`, `POST /api/meetings`, `PATCH /api/meetings/:id`                                          | Assign supervisors and update supervision meetings                                                                                                                   |
| `POST /api/submissions`, `POST /api/submissions/:id/feedback`                                                     | Multipart `file`, `chapter`, and `projectId`; feedback writes have `status` and `feedback`. Return authorized absolute or short-lived download URLs in the snapshot. |
| `POST /api/projects/:id/milestones`, `PATCH /api/projects/:id/milestones/:milestoneId`                            | Create or update milestones. Only authorized staff may approve.                                                                                                      |
| `POST /api/defenses`, `PATCH /api/defenses/:id`, `POST /api/evaluations`, `POST /api/defenses/:id/publish`        | Scheduling, evaluation, and outcome publication                                                                                                                      |
| `POST /api/research/resources`, `POST` or `DELETE /api/research/resources/:id/bookmark`                           | Resource records and bookmarks                                                                                                                                       |
| `POST /api/archive`, `PATCH /api/archive/:id`                                                                     | Archive eligible projects and manage access                                                                                                                          |
| `PATCH /api/notifications/:id/read`, `PATCH /api/notifications/read-all`                                          | Read state; generate real reminders and delivery records on the backend                                                                                              |
| `PATCH /api/integrity/checklist`                                                                                  | Store the signed-in user's declaration items                                                                                                                         |
| `POST /api/users`, `PATCH /api/users/:id`, `POST /api/academic-years`, `POST /api/departments`                    | Authorized account and academic configuration changes                                                                                                                |
| `POST /api/ai/chat`, `POST /api/ai/analyze-document`                                                              | Answer shape: `{ answer, sources: [{ title, author?, year?, section?, url? }] }`. Document analysis uses multipart `file` and JSON-encoded `context`.                |

The backend remains responsible for session and object-level authorization, storage and file scanning, policy-approved rubrics, email delivery, retrieval and citation validation, semantic similarity, audit integrity, and analytics across authorized data. The demo's title overlap, weighted supervisor suggestions, metadata comparison, and reports are illustrative; they do not test plagiarism, compare document contents, or represent institutional findings.

## Verification

- `pnpm build` — production bundle
- `pnpm exec tsc --noEmit` — TypeScript checks
- `node --experimental-strip-types --test tests/access.test.mjs` — frontend permissions and record visibility
