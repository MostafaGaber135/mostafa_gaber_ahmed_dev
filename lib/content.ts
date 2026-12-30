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
export const projectInfo: Record<"sakan", { url: string; stack: string[] }> = {
  sakan: { url: "https://sakan-chi.vercel.app", stack: ["Next.js", "TypeScript", "Prisma", "PostgreSQL", "Pusher", "Claude API"] },
};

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
    } satisfies Project,
  },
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
  },
  names: { sakan: "سكن", hrflow: "HRFlow", codemap: "CodeMap" },
};

export const content = { en, ar };
export type Text = typeof en;
