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
  linkedin: "https://linkedin.com/in/mostafagaberahmed",
};

export type Project = {
  title: string;
  description: string;
  highlight: string;
  stack: string[];
  link?: string;
  note?: string;
  tone: "accent" | "accent-2" | "ok" | "mix";
};

export const projects: Project[] = [
  {
    title: "Sakan",
    description:
      "Full-stack building & compound management: dues, expenses, maintenance, polls, announcements and real-time resident chat, with roles for admins, treasurers, residents and staff.",
    highlight: "Append-only ledger · ~900 ms → ~200 ms · 600+ Vitest & 30+ Playwright tests",
    stack: ["Next.js", "TypeScript", "Prisma", "PostgreSQL", "Pusher", "Claude API"],
    link: "https://sakan-chi.vercel.app",
    tone: "accent-2",
  },
  {
    title: "PentaFlow · PentaValue",
    description:
      "Production frontend of a 50+ module project-management platform: sprints, boards, KPIs, HR requests, test management, releases and video meetings.",
    highlight: "Two-layer RBAC: company feature permissions + per-project roles",
    stack: ["React", "Redux Toolkit", "MUI", "Vite", "Vitest"],
    note: "Internal platform · not public",
    tone: "accent",
  },
  {
    title: "CodeMap",
    description:
      "Developer learning platform with 20+ structured roadmaps and curated resources in Arabic and English.",
    highlight: "SSG with the App Router for fast, SEO-friendly pages",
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
  { group: "Core", items: [["TypeScript", "typed"], ["JavaScript", "ES6+"], ["HTML5", "semantic"], ["CSS3", "responsive"], ["Accessibility", "a11y"]] },
  { group: "Frameworks", items: [["React", "hooks"], ["Next.js", "SSR · SSG"], ["Redux Toolkit", "state"], ["React Router", "routing"], ["Tailwind · MUI", "UI"]] },
  { group: "Backend & APIs", items: [["Node.js · Express", "server"], ["Prisma · Sequelize", "ORM"], ["PostgreSQL", "SQL"], ["Supabase · Firebase", "BaaS"], ["Pusher · Claude API", "realtime · AI"]] },
  { group: "Testing & Tools", items: [["Vitest · Jest", "unit"], ["Playwright", "e2e"], ["Git & GitHub", "VCS"], ["Vite", "build"], ["Vercel · Netlify", "ship"]] },
];

export const experience = [
  {
    when: "Jan 2026 — now",
    title: "Frontend Developer · PentaValue",
    text: "Build and maintain PentaFlow (React, Redux Toolkit, MUI, Vite). Enforce two-layer RBAC across navigation, views and actions; owned the Employee Requests module end to end (Draft → Submitted → Approved/Rejected, reviewer routing, comments, audit history). Shipped full-stack features on Node.js/Express + Sequelize, including ERP/HR integration; fixed 40+ production bugs (incl. an IDOR flaw) and wrote 45+ Vitest suites. Intern Jan–Mar 2026, full-time since Apr 2026.",
  },
  {
    when: "Nov 2025 — Mar 2026",
    title: "Frontend Intern · Beetleware (remote)",
    text: "Built 10+ reusable React and Tailwind components, translated Figma designs into responsive, accessible interfaces, and reviewed teammates' pull requests in two-week sprints.",
  },
  {
    when: "Aug — Sep 2025",
    title: "Frontend Developer · PassAhead (freelance)",
    text: "Built an exam-prep platform in Next.js and Tailwind for 100+ users and 1,000+ questions, cutting initial load by 30% with lazy loading and API pagination.",
  },
  {
    when: "Dec 2024 — Apr 2025",
    title: "Front-End & Cross-Platform Mobile · ITI",
    text: "Four-month intensive program covering React, Next.js (SSR/SSG), TypeScript and cross-platform mobile.",
  },
  {
    when: "2020 — 2024",
    title: "B.Sc. Computers & IT · Egyptian E-Learning University",
    text: "GPA 3.41/4.0 (B+). Graduation project RoadX (A+): a web and mobile learning platform with career roadmaps, leveled skill tests and an AI chatbot.",
  },
];
