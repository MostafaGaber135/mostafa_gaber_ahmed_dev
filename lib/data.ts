export const site = {
  url: "https://mostafagaberahmed.site",
  name: "Mostafa Gaber Ahmed",
  shortName: "Mostafa Gaber",
  role: "Frontend Developer",
  title: "Mostafa Gaber Ahmed — Frontend Developer (React, Next.js, TypeScript)",
  description:
    "Frontend Developer in Egypt building production React, Next.js and TypeScript apps — role-based access control, approval workflows, and fast, accessible interfaces.",
  email: "mostafagaber1234560@gmail.com",
  phone: "+20 102 823 7890",
  location: "Egypt",
  github: "https://github.com/MostafaGaber135",
  linkedin: "https://linkedin.com/in/mostafagaber135",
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
    title: "PentaFlow · PentaValue",
    description:
      "Production frontend of a 48-module project-management platform: sprints, boards, KPIs, HR requests, test cases and releases.",
    highlight: "2-tier RBAC: 3 company roles + per-project permissions",
    stack: ["React", "Redux", "Vite", "RBAC"],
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
    tone: "accent-2",
  },
  {
    title: "MovieFlix",
    description:
      "Movie discovery SPA on the TMDb API with 500+ movies, detail routes, and saved favorites.",
    highlight: "Optimistic UI updates for an app-like feel",
    stack: ["React", "Context API", "React Router", "DaisyUI"],
    link: "https://movie-flix-bice-pi.vercel.app/",
    tone: "mix",
  },
];

export const stack: { group: string; items: [string, string][] }[] = [
  { group: "Core", items: [["TypeScript", "typed"], ["JavaScript", "ES6+"], ["HTML5", "semantic"], ["CSS3", "responsive"]] },
  { group: "Frameworks", items: [["React", "hooks"], ["Next.js", "SSR · SSG"], ["Redux Toolkit", "state"], ["React Router", "routing"]] },
  { group: "UI Systems", items: [["Tailwind CSS", "utility"], ["Material UI", "MUI"], ["DaisyUI", "themes"], ["Sass", "SCSS"]] },
  { group: "Data & Tools", items: [["REST APIs", "integration"], ["Supabase", "BaaS"], ["Firebase", "BaaS"], ["Git & Vercel", "ship"]] },
];

export const experience = [
  {
    when: "Apr 2026 — now",
    title: "Frontend Developer · PentaValue",
    text: "Build PentaFlow in React and Redux. Own the Employee Requests approval pipeline end to end: Draft → Submitted → Review → Approved/Rejected, with audit history and comments. Joined as an intern in Jan 2026.",
  },
  {
    when: "Nov 2025 — Mar 2026",
    title: "Frontend Intern · Beetleware",
    text: "Built 10+ reusable React and Tailwind components and turned Figma mockups into accessible, pixel-perfect interfaces.",
  },
  {
    when: "Aug — Sep 2025",
    title: "Frontend Developer · PassAhead (freelance)",
    text: "Built an exam-prep platform in Next.js for 100+ users and 1,000+ questions, cutting initial load by 30% with lazy loading and pagination.",
  },
  {
    when: "Dec 2024 — Apr 2025",
    title: "Front-End & Cross-Platform · ITI",
    text: "Four-month intensive program: advanced React patterns, Next.js SSR/SSG, TypeScript, and team Git workflows.",
  },
  {
    when: "2020 — 2024",
    title: "B.Sc. Computers & IT · Egyptian E-Learning University",
    text: "GPA 3.41/4.0. Graduation project RoadX, graded A+.",
  },
];
