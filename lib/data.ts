export const site = {
  url: "https://mostafagaberahmed.site",
  name: "Mostafa Gaber Ahmed",
  shortName: "Mostafa Gaber",
  role: "Frontend Developer",
  title: "Mostafa Gaber Ahmed — Frontend Developer (React, Next.js, TypeScript)",
  description:
    "Frontend Developer in Egypt building production React, Next.js and TypeScript apps — owning features end to end, from RBAC and approval workflows to API integration, testing and production fixes.",
  email: "mostafagaber1234560@gmail.com",
  phone: "+20 102 823 7890",
  location: "Egypt",
  github: "https://github.com/MostafaGaber135",
  linkedin: "https://www.linkedin.com/in/mostafagaberahmed",
};

export type Project = {
  title: string;
  description: string;
  highlight: string;
  points?: string[];
  stack: string[];
  link?: string;
  note?: string;
  tone: "accent" | "accent-2" | "ok" | "mix";
};

export const projects: Project[] = [
  {
    title: "Sakan",
    description: "Full-stack building & compound management platform.",
    highlight: "Server response ~900 ms → ~200 ms",
    points: [
      "Dues, expenses, maintenance requests, polls, announcements and resident chat, with role-based access for admins, treasurers, residents and staff.",
      "Append-only financial ledger: monthly charges, expense splitting (by area, occupants or equally) and cancellation through reversing entries — balances matched QA calculations to the piaster.",
      "Real-time chat with Pusher (read receipts, typing indicators, media, location sharing) and web push, with full Arabic/English and RTL support.",
      "Read-only AI assistant on the Claude API with tool use, answering from building data within the signed-in user's permissions.",
      "600+ Vitest tests and 30+ Playwright end-to-end tests covering the business logic.",
    ],
    stack: ["Next.js", "React", "TypeScript", "Prisma", "PostgreSQL", "Tailwind CSS", "Pusher", "Claude API", "Vitest", "Playwright"],
    link: "https://sakan-chi.vercel.app",
    tone: "accent-2",
  },
  {
    title: "PentaFlow · PentaValue",
    description: "Production frontend of an internal project-management platform with 50+ modules.",
    highlight: "Two-layer RBAC across navigation, views and actions",
    points: [
      "Sprints, boards, KPIs, HR requests, test management, releases and video meetings.",
      "Company-level feature permissions + per-project role permissions enforced on the frontend.",
      "Employee Requests workflow: Draft → Submitted → Approved/Rejected, reviewer routing, comments and audit history.",
    ],
    stack: ["React", "Redux Toolkit", "MUI", "Vite", "Vitest", "Node.js", "Sequelize"],
    note: "Internal platform · not public",
    tone: "accent",
  },
  {
    title: "CodeMap",
    description: "Developer learning roadmap platform.",
    highlight: "SSG with the App Router for fast, SEO-friendly pages",
    points: [
      "20+ structured developer learning roadmaps built with the Next.js App Router.",
      "Curated learning resources in both Arabic and English.",
      "Supabase stores and serves roadmap content, so content updates don't need a code deploy.",
    ],
    stack: ["Next.js", "Material UI", "Supabase"],
    link: "https://code-map-psi.vercel.app/",
    tone: "ok",
  },
  {
    title: "Veritas",
    description:
      "Real-time news aggregator for browsing and searching 1,000+ articles with debounced search and category filters.",
    highlight: "Serverless API proxy keeps keys off the client",
    stack: ["React", "TypeScript", "Tailwind", "Vercel"],
    link: "https://veritas-opal.vercel.app/",
    tone: "mix",
  },
];

export const stack: { group: string; items: [string, string][] }[] = [
  { group: "Core", items: [["JavaScript", "ES6+"], ["TypeScript", "typed"], ["HTML5", "semantic"], ["CSS3", "styling"], ["Responsive Design", "mobile-first"], ["Accessibility", "a11y"]] },
  { group: "Frameworks & Libraries", items: [["React", "hooks"], ["Next.js", "SSR · SSG"], ["Redux Toolkit", "state"], ["React Router", "routing"], ["Context API", "state"]] },
  { group: "UI Systems", items: [["Tailwind CSS", "utility"], ["Material UI", "MUI"], ["DaisyUI", "themes"], ["Sass", "SCSS"], ["Bootstrap", "grid"]] },
  { group: "Backend & APIs", items: [["Node.js · Express", "server"], ["Sequelize · Prisma", "ORM"], ["PostgreSQL", "SQL"], ["RESTful APIs", "integration"], ["Firebase · Supabase", "BaaS"], ["Pusher · Claude API", "realtime · AI"]] },
  { group: "Testing & Tools", items: [["Vitest · Jest", "unit"], ["Playwright", "e2e"], ["Git · GitHub", "VCS"], ["Vite", "build"], ["Vercel · Netlify", "deploy"], ["Postman", "API"]] },
  { group: "Practices", items: [["Agile / Scrum", "sprints"], ["Code Reviews", "PRs"], ["RBAC", "permissions"], ["Debugging", "prod support"]] },
  { group: "Soft Skills", items: [["Communication", ""], ["Teamwork", ""], ["Problem-Solving", ""], ["Ownership", ""], ["Attention to Detail", ""], ["Time Management", ""], ["Adaptability", ""]] },
  { group: "Languages", items: [["Arabic", "native"], ["English", "B2 · upper-int."]] },
];

export type Experience = { when: string; title: string; text?: string; roles?: [string, string][]; points?: string[] };

export const experience: Experience[] = [
  {
    when: "Jan 2026 — now",
    title: "PentaValue",
    roles: [["Frontend Developer", "Apr 2026 — Present"], ["Frontend Developer Intern", "Jan 2026 — Mar 2026"]],
    points: [
      "Build and maintain the production frontend of PentaFlow, an internal project-management platform with 50+ modules (sprints, boards, KPIs, HR requests, test management, releases, video meetings), using React, Redux Toolkit, MUI and Vite.",
      "Implemented frontend enforcement of a two-layer RBAC model (company-level feature permissions + per-project role permissions), gating navigation, views and actions across the platform.",
      "Owned the Employee Requests module end to end: a Draft → Submitted → Approved/Rejected workflow with reviewer routing chosen by the requester, comment threads and a full audit history.",
      "Delivered full-stack features across React and the Node.js/Express + Sequelize backend, including ERP/HR system integration and a weekly working-hours cap on time logging.",
      "Resolved 40+ production bugs with QA and users, including an authorization flaw (IDOR) in the task-access API, incorrect report filtering and broken task share links.",
      "Wrote 45+ unit test suites with Vitest covering reducers, services, permission logic and business rules.",
    ],
  },
  {
    when: "Nov 2025 — Mar 2026",
    title: "Beetleware · Frontend Developer Intern (remote)",
    points: [
      "Developed 10+ reusable UI components with React and Tailwind CSS, reused across pages and features to cut duplicated UI code and keep the interface consistent.",
      "Translated Figma designs into responsive, accessible interfaces using semantic HTML, matching layout specs closely.",
      "Reviewed teammates' pull requests, fixed UI bugs and shipped assigned features on schedule in two-week sprints.",
    ],
  },
  {
    when: "Aug — Sep 2025",
    title: "PassAhead · Frontend Developer (freelance)",
    points: [
      "Built the frontend of an exam-preparation platform with Next.js and Tailwind CSS, used by 100+ active users practicing from a bank of 1,000+ questions.",
      "Cut initial page load time by 30% for large question sets with lazy loading and API pagination.",
      "Designed a fully responsive, mobile-first interface with intuitive navigation and dynamic filtering.",
    ],
  },
  {
    when: "Dec 2024 — Apr 2025",
    title: "ITI · Front-End & Cross-Platform Mobile Track",
    text: "4-month intensive program covering React, Next.js (SSR/SSG), TypeScript and cross-platform mobile.",
  },
  {
    when: "2020 — 2024",
    title: "B.Sc. Computers & Information Technology",
    text: "Egyptian E-Learning University, Faculty of IT, Asyut · GPA 3.41/4.0 (B+).",
    points: [
      "Graduation project RoadX (A+): a web and mobile learning platform that guides beginners into programming through career roadmaps, curated resources and leveled skill tests, with an AI-powered chatbot.",
    ],
  },
];
