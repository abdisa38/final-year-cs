export const roles = [
  "student",
  "supervisor",
  "coordinator",
  "examiner",
  "librarian",
  "admin",
] as const;
export type Role = (typeof roles)[number];
export const roleNames: Record<Role, string> = {
  student: "Student",
  supervisor: "Supervisor",
  coordinator: "Coordinator",
  examiner: "Examiner",
  librarian: "Librarian",
  admin: "Administrator",
};
export type Person = {
  id: string;
  name: string;
  email: string;
  role: Role;
  active: boolean;
  department: string;
};
export type Project = {
  id: string;
  title: string;
  abstract: string;
  department: string;
  area: string;
  type: string;
  year: string;
  studentId: string;
  supervisorId?: string;
  status: string;
  problem?: string;
  objectives?: string;
  members?: string;
};
export type Milestone = {
  id: string;
  projectId: string;
  title: string;
  detail: string;
  due: string;
  state: "Approved" | "In progress" | "Submitted" | "Upcoming";
};
export type Submission = {
  id: string;
  projectId: string;
  chapter: string;
  fileName: string;
  version: number;
  date: string;
  status: "Approved" | "In review" | "Revision requested";
  feedback?: string;
  feedbackAuthor?: string;
  url?: string;
};
export type Defense = {
  id: string;
  projectId: string;
  title: string;
  date: string;
  time: string;
  room: string;
  examinerId: string;
  scores?: number[];
  comments?: string;
  published?: boolean;
};
export type Notice = {
  id: string;
  title: string;
  text: string;
  date: string;
  page: string;
  read: boolean;
  recipientId?: string;
};
export type Meeting = {
  id: string;
  projectId: string;
  title: string;
  date: string;
  time: string;
  notes: string;
};
export type Resource = {
  id: string;
  title: string;
  institution: string;
  category: string;
  summary: string;
  url: string;
};
export type Archive = {
  id: string;
  projectId: string;
  title: string;
  year: string;
  visibility: string;
};
export type Workspace = {
  people: Person[];
  projects: Project[];
  milestones: Milestone[];
  submissions: Submission[];
  defenses: Defense[];
  notices: Notice[];
  meetings: Meeting[];
  resources: Resource[];
  archive: Archive[];
  savedResources: string[];
  integrity: string[];
  years: string[];
  departments: string[];
  supervisors: { personId: string; specialty: string; capacity: number; qualification: number }[];
  audit: { id: string; action: string; date: string }[];
};
export const demoPeople: Person[] = [
  {
    id: "student",
    name: "Abdi Fikadu",
    email: "student@example.test",
    role: "student",
    active: true,
    department: "Computer Science",
  },
  {
    id: "supervisor",
    name: "Dr. Hana Bekele",
    email: "supervisor@example.test",
    role: "supervisor",
    active: true,
    department: "Computer Science",
  },
  {
    id: "coordinator",
    name: "Mussa Ahmed",
    email: "coordinator@example.test",
    role: "coordinator",
    active: true,
    department: "Computer Science",
  },
  {
    id: "examiner",
    name: "Dr. Sara Kebede",
    email: "examiner@example.test",
    role: "examiner",
    active: true,
    department: "Computer Science",
  },
  {
    id: "librarian",
    name: "Amina Yusuf",
    email: "librarian@example.test",
    role: "librarian",
    active: true,
    department: "Research Library",
  },
  {
    id: "admin",
    name: "Samuel Alemu",
    email: "admin@example.test",
    role: "admin",
    active: true,
    department: "University Administration",
  },
  {
    id: "student-2",
    name: "Lensa Tadesse",
    email: "lensa@example.test",
    role: "student",
    active: true,
    department: "Computer Science",
  },
  {
    id: "supervisor-2",
    name: "Dr. Yusuf Ali",
    email: "yusuf@example.test",
    role: "supervisor",
    active: true,
    department: "Computer Science",
  },
];
export const publicResources: Resource[] = [
  {
    id: "nadre",
    title: "National Academic Digital Repository of Ethiopia",
    institution: "EthERNet",
    category: "Repository",
    summary: "Explore Ethiopian research outputs and open academic collections.",
    url: "https://nadre.ethernet.edu.et/",
  },
  {
    id: "aau",
    title: "Addis Ababa University ETD",
    institution: "Addis Ababa University",
    category: "Repository",
    summary: "Browse the university’s institutional collection of theses and dissertations.",
    url: "https://etd.aau.edu.et/",
  },
  {
    id: "jimma",
    title: "Jimma University Repository",
    institution: "Jimma University",
    category: "Repository",
    summary: "Discover academic theses and other institutional research outputs.",
    url: "https://repository.ju.edu.et/",
  },
  {
    id: "gondar",
    title: "University of Gondar Research Guidelines",
    institution: "University of Gondar",
    category: "Guide",
    summary: "A comparative resource for institutional research governance, not MWU policy.",
    url: "https://uog.edu.et/research-guidelines/",
  },
  {
    id: "moe",
    title: "Ethiopian education statistics",
    institution: "Ministry of Education",
    category: "Dataset",
    summary: "National context on education. These are not MWU project statistics.",
    url: "https://moe.gov.et/about/fact-sheet",
  },
  {
    id: "worldbank",
    title: "World Bank Open Data · Ethiopia",
    institution: "World Bank",
    category: "Dataset",
    summary: "Explore publicly available development and education indicators.",
    url: "https://data.worldbank.org/country/ethiopia",
  },
];
export const demo: Workspace = {
  people: demoPeople,
  projects: [
    {
      id: "RH-2026-014",
      title: "Smart Agricultural Crop Disease Detection",
      abstract:
        "An applied research project exploring image classification to identify common crop diseases from photographs. This record is synthetic and is not an actual MWU submission.",
      area: "Artificial Intelligence",
      type: "Applied research",
      year: "2026/27",
      department: "Computer Science",
      studentId: "student",
      supervisorId: "supervisor",
      status: "In progress",
    },
    {
      id: "RH-2026-021",
      title: "Digital Inventory for Campus Laboratories",
      abstract: "A sample proposal for tracking shared laboratory assets.",
      area: "Software Engineering",
      type: "Software development",
      year: "2026/27",
      department: "Computer Science",
      studentId: "student-2",
      status: "Submitted",
    },
  ],
  milestones: [
    {
      id: "m1",
      projectId: "RH-2026-014",
      title: "Topic selection",
      detail: "Research topic confirmed",
      due: "2026-09-21",
      state: "Approved",
    },
    {
      id: "m2",
      projectId: "RH-2026-014",
      title: "Research proposal",
      detail: "Proposal approved by supervisor",
      due: "2026-10-02",
      state: "Approved",
    },
    {
      id: "m3",
      projectId: "RH-2026-014",
      title: "Literature review",
      detail: "Chapter 2 approved by supervisor",
      due: "2026-10-16",
      state: "Approved",
    },
    {
      id: "m4",
      projectId: "RH-2026-014",
      title: "Research methodology",
      detail: "Prepare and submit Chapter 3",
      due: "2026-10-30",
      state: "In progress",
    },
    {
      id: "m5",
      projectId: "RH-2026-014",
      title: "Final report & defense",
      detail: "Submit final report and present your work",
      due: "2026-11-19",
      state: "Upcoming",
    },
  ],
  submissions: [
    {
      id: "s1",
      projectId: "RH-2026-014",
      chapter: "Research proposal",
      fileName: "research-proposal.pdf",
      version: 1,
      date: "2026-10-02",
      status: "Approved",
    },
    {
      id: "s2",
      projectId: "RH-2026-014",
      chapter: "Chapter 1 · Introduction",
      fileName: "chapter-1.docx",
      version: 1,
      date: "2026-10-07",
      status: "Approved",
      feedback:
        "The research problem is well scoped. Keep the evaluation criteria aligned with your objectives.",
      feedbackAuthor: "Dr. Hana Bekele",
    },
    {
      id: "s3",
      projectId: "RH-2026-014",
      chapter: "Chapter 2 · Literature review",
      fileName: "chapter-2.pdf",
      version: 2,
      date: "2026-10-16",
      status: "Approved",
      feedback:
        "Good synthesis of related work. Carry the identified research gap into your methodology.",
      feedbackAuthor: "Dr. Hana Bekele",
    },
    {
      id: "s4",
      projectId: "RH-2026-014",
      chapter: "Data collection plan",
      fileName: "data-collection-plan.pdf",
      version: 1,
      date: "2026-10-23",
      status: "In review",
    },
  ],
  defenses: [
    {
      id: "d1",
      projectId: "RH-2026-014",
      title: "Final project defense",
      date: "2026-11-19",
      time: "10:00",
      room: "Computing Lab 2",
      examinerId: "examiner",
    },
  ],
  meetings: [
    {
      id: "meeting1",
      projectId: "RH-2026-014",
      title: "Supervisor check-in",
      date: "2026-11-04",
      time: "14:00",
      notes: "Discuss the methodology and project progress.",
    },
  ],
  notices: [
    {
      id: "n1",
      title: "Literature review approved",
      text: "Dr. Hana Bekele approved Chapter 2 and added feedback.",
      date: "2026-10-16",
      page: "documents",
      read: false,
      recipientId: "student",
    },
    {
      id: "n2",
      title: "Defense date confirmed",
      text: "Your final project defense is scheduled for November 19.",
      date: "2026-10-21",
      page: "defense",
      read: false,
      recipientId: "student",
    },
    {
      id: "n3",
      title: "New document for review",
      text: "A data collection plan has been submitted.",
      date: "2026-10-23",
      page: "documents",
      read: false,
      recipientId: "supervisor",
    },
  ],
  resources: publicResources,
  archive: [],
  savedResources: [],
  integrity: [],
  years: ["2026/27"],
  departments: ["Computer Science", "Information Science", "Information Technology"],
  supervisors: [
    {
      personId: "supervisor",
      specialty: "Artificial Intelligence",
      capacity: 5,
      qualification: 90,
    },
    { personId: "supervisor-2", specialty: "Software Engineering", capacity: 4, qualification: 85 },
  ],
  audit: [],
};
export const empty: Workspace = {
  people: [],
  projects: [],
  submissions: [],
  milestones: [],
  defenses: [],
  notices: [],
  meetings: [],
  resources: [],
  archive: [],
  savedResources: [],
  integrity: [],
  departments: [],
  years: [],
  supervisors: [],
  audit: [],
};
export const rubric = [
  ["Problem identification", 10],
  ["Literature review", 15],
  ["Research methodology", 15],
  ["Research execution", 25],
  ["Results and discussion", 15],
  ["Presentation and defense", 15],
  ["Documentation quality", 5],
] as const;
export const chapters = [
  "Project concept",
  "Research proposal",
  "Chapter 1 · Introduction",
  "Chapter 2 · Literature review",
  "Chapter 3 · Methodology",
  "Chapter 4 · Results",
  "Chapter 5 · Conclusion",
  "Data collection plan",
  "Final report",
  "Defense slides",
];
export const scoreOf = (scores: number[]) =>
  Math.round(scores.reduce((sum, score, index) => sum + (score * rubric[index][1]) / 100, 0) * 10) /
  10;
export const dateLabel = (value: string) =>
  value
    ? new Date(`${value.slice(0, 10)}T12:00:00`).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      })
    : "Not scheduled";
export const timeLabel = (value: string) =>
  value
    ? new Date(`2000-01-01T${value}`).toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
      })
    : "";
export const initials = (name: string) =>
  (name.replace(/^Dr\. /, "").match(/\b\p{L}/gu) ?? []).slice(0, 2).join("").toUpperCase();
export const statusTone = (status: string) =>
  ["Approved", "Completed", "Active", "Public", "Published"].includes(status)
    ? "green"
    : ["In progress", "Revision requested", "Revision required", "Pending"].includes(status)
      ? "amber"
      : ["In review", "Submitted", "Scheduled", "Restricted"].includes(status)
        ? "blue"
        : "neutral";
export const today = () => new Date().toISOString().slice(0, 10);
export const id = () => crypto.randomUUID();
export const approvedProgress = (milestones: Milestone[]) =>
  milestones.length
    ? Math.round(
        (milestones.filter((m) => m.state === "Approved").length / milestones.length) * 100,
      )
    : 0;
export const safeUrl = (value: string) => {
  try {
    const url = new URL(value);
    return ["https:", "http:"].includes(url.protocol) ? url.href : undefined;
  } catch {
    return undefined;
  }
};
