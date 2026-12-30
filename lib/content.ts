export type Locale = "en" | "ar";

/** The one real address: without www, which does not exist. */
export const ADDRESS = "https://mostafagaberahmed.com";

export const links = {
  email: "mostafagaber1234560@gmail.com",
  linkedin: "https://www.linkedin.com/in/mostafagaberahmed",
  github: "https://github.com/MostafaGaber135",
  cvFullStack: "/cv/Mostafa_Gaber_Ahmed_CV_FullStack.pdf",
  cvFrontend: "/cv/Mostafa_Gaber_Ahmed_CV_Frontend.pdf",
};

export const pathOf = (locale: Locale) => (locale === "ar" ? "/ar/" : "/");
export const localeOf = (path: string): Locale => (/^\/ar(\/|$)/.test(path) ? "ar" : "en");

export type ProjectId = "sakan" | "hrflow" | "codemap";
export const PROJECTS: readonly ProjectId[] = ["sakan", "hrflow", "codemap"];

export type Project = {
  name: string;
  line: string;
  hard: string;
  facts: string[];
  note: string;
  /** What the two screenshots show. */
  desktop: string;
  phone: string;
};

/** The same in both languages. */
export const projectInfo: Record<ProjectId, { url: string; stack: string[] }> = {
  sakan: { url: "https://sakan-chi.vercel.app", stack: ["Next.js", "TypeScript", "Prisma", "PostgreSQL", "Pusher", "Claude API"] },
  hrflow: { url: "https://hrflow-pi.vercel.app", stack: ["React", "NestJS", "TypeScript", "Prisma", "PostgreSQL", "Redis", "Docker"] },
  codemap: { url: "https://code-map-psi.vercel.app", stack: ["Next.js", "TypeScript", "Tailwind CSS", "Supabase"] },
};

export const skills = {
  backend: ["Node.js", "NestJS", "Express", "REST APIs", "PostgreSQL", "MySQL", "Prisma", "Sequelize", "Redis", "Supabase"],
  frontend: ["React", "Next.js", "TypeScript", "JavaScript", "Redux", "TanStack Query", "Tailwind CSS", "MUI"],
  tools: ["Vitest", "Jest", "Playwright", "Git", "GitHub Actions", "Docker", "Vite", "Vercel", "Postman"],
};

export type Job = { company: string; role?: string; when: string; done: string[] };

const en = {
  title: "Mostafa Gaber Ahmed, Full-Stack Developer",
  description: "I build web systems in Arabic and English, from the database to the screen.",
  name: "Mostafa Gaber Ahmed",
  skip: "Skip to projects",
  nav: { label: "Main", projects: "Projects", experience: "Experience", contact: "Contact" },
  role: "Full-Stack Developer",
  lead: "I build web systems in Arabic and English, from the database to the screen.",
  status: "At PentaValue, promoted twice within 6\u00a0months. Open to full-time roles and freelance work.",
  seeProjects: "See my projects",
  downloadCv: "Download CV",
  city: "A model city made of my three projects",
  hardPart: "The hard part",
  builtWith: "Built with",
  openDemo: "Open live demo",
  newTab: "opens in a new tab",
  screens: "See the real screens",
  projects: {
    sakan: {
      name: "Sakan",
      line: "Building and compound management",
      hard: "A payment can never be edited or deleted. The database refuses it, and a mistake is corrected with a linked reversal.",
      facts: [
        "4 user roles",
        "Real-time chat",
        "An AI assistant that sees only what the signed-in user may see",
        "1,000+ Vitest tests and 65+ Playwright end-to-end tests",
      ],
      note: "Try it as an admin or a resident, no account needed.",
      desktop: "Sakan on a desktop: the statement of one apartment, with its monthly charges, a payment and the balance after each entry",
      phone: "Sakan on a phone: the building's fund balance, what the units owe, the month's expenses and the payments collected",
    },
    hrflow: {
      name: "HRFlow",
      line: "HR, attendance and payroll",
      hard: "An approved payroll month is locked in the database itself, and salaries stay private through role-based access.",
      facts: ["Attendance, leave approvals and payroll", "PDF payslips and Excel export", "120+ REST endpoints", "1,300+ unit and API tests"],
      note: "Open the demo company as an owner, a manager or an employee.",
      desktop: "HRFlow on a desktop: the approved and locked payroll of November 2026, with totals and the net pay of each employee",
      phone: "HRFlow on a phone: an employee's home screen with the time now and a large check-in button",
    },
    codemap: {
      name: "CodeMap",
      line: "JavaScript and React interview practice",
      hard: "Visitors run their own code in the browser, inside a sandbox with no network access and a 2-second limit.",
      facts: ["60 questions and 15 coding challenges", "Works without an account", "Google sign-in syncs progress between devices"],
      note: "",
      desktop: "CodeMap on a desktop: a coding challenge, with the task on one side and the code editor, the run button and the test list on the other",
      phone: "CodeMap on a phone: an interview question about comparing values in JavaScript, with its code",
    },
  } satisfies Record<ProjectId, Project>,
  experience: "Experience",
  promoted: "Promoted",
  steps: [
    { role: "Frontend Intern", when: "Jan to Mar 2026" },
    { role: "Frontend Developer", when: "Apr to Jun 2026" },
    { role: "Full-Stack Developer", when: "Jul 2026 to present" },
  ],
  jobs: [
    {
      company: "PentaValue",
      when: "Jan 2026 to present",
      done: [
        "Build PentaFlow, an internal Jira-like platform with 40+ modules, using React, Node.js and TypeScript.",
        "Worked on ERP/HR integration in Node.js and MySQL, and built an Employee Requests module that replaced Excel.",
        "Applied 2-layer role-based access on the frontend: company features and per-project roles.",
        "Fixed 60+ bugs, including a broken access control flaw, and wrote 45+ unit test suites.",
      ],
    },
    {
      company: "Beetleware",
      role: "Frontend Developer Intern (remote)",
      when: "Nov 2025 to Mar 2026",
      done: ["Built 10+ reusable, responsive, accessible React and Tailwind components from Figma designs."],
    },
    {
      company: "PassAhead",
      role: "Frontend Developer (freelance)",
      when: "Aug to Sep 2025",
      done: ["Built a live Arabic (RTL) exam-prep frontend in Next.js and TypeScript, with paginated question banks."],
    },
  ] as Job[],
  skills: { title: "Skills", backend: "Backend", frontend: "Frontend", tools: "Testing and tools" },
  education: {
    title: "Education",
    items: [
      { name: "Front-End and Cross-Platform Mobile Track", place: "ITI", when: "Dec 2024 to Apr 2025", more: "" },
      { name: "Bachelor of Computers and Information Technology", place: "Egyptian E-Learning University", when: "2020 to 2024", more: "GPA 3.41/4.0. Graduation project: A+" },
    ],
    languages: "Languages",
    spoken: "Arabic (native), English (B2)",
  },
  contact: {
    title: "Contact",
    copy: "Copy email",
    copied: "Copied",
    failed: "Select the address to copy it",
    cv: "Download my CV",
    fullStack: "Full-stack CV",
    frontend: "Frontend CV",
  },
  noCookies: "This site counts visits and records how its pages are used, without cookies or names.",
  lost: { title: "This page does not exist", text: "The address may have changed. The projects are on the first page.", back: "Go to the first page" },
  names: { sakan: "Sakan", hrflow: "HRFlow", codemap: "CodeMap" } satisfies Record<ProjectId, string>,
};

const ar: typeof en = {
  title: "مصطفى جابر أحمد، مطوّر Full-Stack",
  description: "أبني أنظمة ويب بالعربية والإنجليزية، من قاعدة البيانات إلى الشاشة.",
  name: "مصطفى جابر أحمد",
  skip: "انتقل إلى المشاريع",
  nav: { label: "القائمة الرئيسية", projects: "المشاريع", experience: "الخبرة", contact: "التواصل" },
  role: "مطوّر Full-Stack",
  lead: "أبني أنظمة ويب بالعربية والإنجليزية، من قاعدة البيانات إلى الشاشة.",
  status: "أعمل في PentaValue، وترقّيت فيها مرتين خلال 6\u00a0أشهر. متاح للعمل بدوام كامل وللعمل الحر.",
  seeProjects: "شاهد مشاريعي",
  downloadCv: "حمّل السيرة الذاتية",
  city: "مدينة مصغّرة من مشاريعي الثلاثة",
  hardPart: "الجزء الصعب",
  builtWith: "التقنيات",
  openDemo: "افتح النسخة التجريبية",
  newTab: "يُفتح في تبويب جديد",
  screens: "شاهد الشاشات الحقيقية",
  projects: {
    sakan: {
      name: "سكن",
      line: "إدارة العمارات والمجمّعات السكنية",
      hard: "أي دفعة تُسجَّل لا يمكن تعديلها ولا حذفها، فقاعدة البيانات نفسها ترفض ذلك. وإذا حدث خطأ، يُصحَّح بقيد عكسي مرتبط بالدفعة.",
      facts: [
        "4 أدوار للمستخدمين",
        "محادثات فورية",
        "مساعد ذكاء اصطناعي لا يرى إلا ما يحق للمستخدم الحالي رؤيته",
        "أكثر من 1,000 اختبار بـ Vitest، وأكثر من 65 اختبارًا شاملًا بـ Playwright",
      ],
      note: "جرّبه كمدير أو كساكن، بدون إنشاء حساب.",
      desktop: "سكن على الكمبيوتر: كشف حساب شقة، فيه الرسوم الشهرية ودفعة والرصيد بعد كل قيد",
      phone: "سكن على الموبايل: رصيد صندوق العمارة، والمستحق على الوحدات، ومصروفات الشهر، والمبالغ المحصّلة",
    },
    hrflow: {
      name: "HRFlow",
      line: "الموارد البشرية والحضور والمرتبات",
      hard: "بعد اعتماد مرتبات أي شهر، يُقفل الشهر داخل قاعدة البيانات نفسها. وتبقى المرتبات سرية، لأن كل مستخدم يرى ما تسمح به صلاحياته فقط.",
      facts: ["الحضور واعتماد الإجازات والمرتبات", "قسائم مرتبات PDF وتصدير إلى Excel", "أكثر من 120 نقطة REST API", "أكثر من 1,300 اختبار للوحدات ولـ API"],
      note: "افتح الشركة التجريبية كمالك أو مدير أو موظف.",
      desktop: "HRFlow على الكمبيوتر: مرتبات نوفمبر 2026 بعد اعتمادها وقفلها، فيها الإجماليات وصافي مرتب كل موظف",
      phone: "HRFlow على الموبايل: الصفحة الرئيسية للموظف، فيها الوقت الآن وزر كبير لتسجيل الحضور",
    },
    codemap: {
      name: "CodeMap",
      line: "تدريب على مقابلات JavaScript وReact",
      hard: "الزائر يشغّل الكود الذي يكتبه داخل المتصفح، في بيئة معزولة بلا اتصال بالشبكة، وبحد أقصى ثانيتين.",
      facts: ["60 سؤالًا و15 تحديًا برمجيًا", "يعمل بدون حساب", "تسجيل الدخول بحساب Google يزامن التقدّم بين الأجهزة"],
      note: "",
      desktop: "CodeMap على الكمبيوتر: تحدٍّ برمجي، المطلوب في جانب، ومحرر الكود وزر التشغيل وقائمة الاختبارات في الجانب الآخر",
      phone: "CodeMap على الموبايل: سؤال مقابلة عن مقارنة القيم في JavaScript ومعه الكود",
    },
  },
  experience: "الخبرة",
  promoted: "ترقية",
  steps: [
    { role: "متدرب Frontend", when: "يناير إلى مارس 2026" },
    { role: "مطوّر Frontend", when: "أبريل إلى يونيو 2026" },
    { role: "مطوّر Full-Stack", when: "من يوليو 2026 حتى الآن" },
  ],
  jobs: [
    {
      company: "PentaValue",
      when: "من يناير 2026 حتى الآن",
      done: [
        "أعمل على بناء PentaFlow، منصة داخلية تشبه Jira فيها أكثر من 40 وحدة، باستخدام React وNode.js وTypeScript.",
        "شاركت في الربط بين ERP وHR باستخدام Node.js وMySQL، وبنيت وحدة لطلبات الموظفين حلّت محل Excel.",
        "طبّقت صلاحيات من مستويين في الواجهة: مزايا الشركة، ودور المستخدم في كل مشروع.",
        "أصلحت أكثر من 60 خطأ، منها ثغرة في صلاحيات الوصول، وكتبت أكثر من 45 مجموعة اختبارات للوحدات.",
      ],
    },
    {
      company: "Beetleware",
      role: "متدرب تطوير Frontend (عن بُعد)",
      when: "نوفمبر 2025 إلى مارس 2026",
      done: ["بنيت أكثر من 10 مكوّنات بـ React وTailwind من تصميمات Figma، قابلة لإعادة الاستخدام ومتجاوبة وسهلة الوصول."],
    },
    {
      company: "PassAhead",
      role: "مطوّر Frontend (عمل حر)",
      when: "أغسطس إلى سبتمبر 2025",
      done: ["بنيت واجهة عربية (RTL) منشورة للتحضير للامتحانات بـ Next.js وTypeScript، فيها بنوك أسئلة مقسّمة على صفحات."],
    },
  ],
  skills: { title: "المهارات", backend: "Backend", frontend: "Frontend", tools: "الاختبار والأدوات" },
  education: {
    title: "التعليم",
    items: [
      { name: "مسار Front-End and Cross-Platform Mobile", place: "معهد تكنولوجيا المعلومات (ITI)", when: "ديسمبر 2024 إلى أبريل 2025", more: "" },
      { name: "بكالوريوس الحاسبات وتكنولوجيا المعلومات", place: "الجامعة المصرية للتعلم الإلكتروني", when: "2020 إلى 2024", more: "المعدل التراكمي 3.41 من 4.0. مشروع التخرج: A+" },
    ],
    languages: "اللغات",
    spoken: "العربية (اللغة الأم)، الإنجليزية (B2)",
  },
  contact: {
    title: "التواصل",
    copy: "انسخ البريد",
    copied: "تم النسخ",
    failed: "حدّد العنوان لنسخه",
    cv: "حمّل سيرتي الذاتية",
    fullStack: "سيرة Full-Stack",
    frontend: "سيرة Frontend",
  },
  noCookies: "يحسب هذا الموقع الزيارات ويسجّل طريقة استخدام صفحاته، بدون ملفات تعريف الارتباط (cookies) وبدون أسماء.",
  lost: { title: "هذه الصفحة غير موجودة", text: "ربما تغيّر العنوان. المشاريع في الصفحة الأولى.", back: "اذهب إلى الصفحة الأولى" },
  names: { sakan: "سكن", hrflow: "HRFlow", codemap: "CodeMap" },
};

export const content = { en, ar };
export type Text = typeof en;
