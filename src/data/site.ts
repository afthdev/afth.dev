export const site = {
  name: "Akbar Maulana Alfatih",
  shortName: "Akbar Alfatih",
  initials: "AA",
  role: "Software Engineer",
  title: "Software Engineer  |  Mobile · Flutter · React Native · Kotlin · Swift",
  blurb:
    "Software engineer focused on mobile app development — four years building production iOS and Android apps for banking, fintech, and government with security and reliability baked in.",
  email: "akbarma2002@gmail.com",
  github: "https://github.com/afthdev",
  githubLabel: "github.com/afthdev",
  linkedin: "https://www.linkedin.com/in/akbar-alfatih",
  linkedinLabel: "linkedin.com/in/akbar-alfatih",
  location: "Jakarta, Indonesia",
  availability: "Open to new opportunities",
} as const;

export type TechStack = "flutter" | "react-native" | "react";

export type StatDetailLink = {
  label: string;
  href: string;
};

export type StatDetailItem = {
  name: string;
  href?: string;
  links?: StatDetailLink[];
  meta?: string;
  tech?: TechStack;
};

export type StatItem = {
  value: string;
  label: string;
  popover?: {
    heading: string;
    items: StatDetailItem[];
    footer?: {
      label: string;
      href?: string;
    };
  };
};

export const stats: StatItem[] = [
  { value: "4+", label: "Years of experience" },
  {
    value: "12+",
    label: "Apps in production",
    popover: {
      heading: "Shipped to production",
      items: [
        {
          name: "Raya Apps",
          href: "#exp-bank-raya",
          tech: "flutter",
        },
        {
          name: "WTRGo Mobile",
          href: "#exp-waskita",
          tech: "react-native",
        },
        {
          name: "Asset Tools Mobile",
          href: "#exp-amanah-karya",
          tech: "flutter",
        },
        {
          name: "Propertree, RoastKuy & GetHome",
          href: "#exp-propertree",
          tech: "flutter",
        },
        {
          name: "Jualanku, Bisatopup & Berbagi.link",
          href: "#exp-amanah-karya",
          tech: "flutter",
        },
        {
          name: "AMSKu & E-SAROPS",
          links: [
            { label: "AMSKu", href: "#exp-karya-tetangga-tuku" },
            { label: "E-SAROPS", href: "#exp-damkar-dki" },
          ],
          tech: "react",
        },
      ],
      footer: {
        label: "Plus 8 live web apps",
        href: "/project",
      },
    },
  },
  {
    value: "3",
    label: "Sectors",
    popover: {
      heading: "Core industries",
      items: [
        { name: "Banking", meta: "PT Bank Raya Indonesia Tbk" },
        { name: "Fintech", meta: "Propertree · Bisatopup" },
        { name: "Government", meta: "Damkar DKI Jakarta" },
      ],
    },
  },
];

export const about = [
  "I'm a software engineer based in Jakarta, specializing in mobile app development. Over the last four years I've built and shipped production iOS and Android apps in Flutter and React Native — plus React web platforms when the product calls for it — for a national bank, fintech teams, retail operations, and government agencies.",
  "On Raya Apps at Bank Raya I own core authentication — biometric login, PIN management, OTP, and shortcut payment login — plus the security layer around it: VIDA facial recognition, emulator detection, and FraudShield device-level fraud checks. That work taught me the part of mobile that doesn't show up in screenshots: token refresh that survives, error handling that doesn't scare users, and flows that fail closed.",
  "I care about code that other people can pick up. I've led code reviews, mentored 30+ students through Kampus Merdeka, and architected BLoC/Cubit and Redux setups that stayed modular after the first sprint. I work in Scrum, in Jira, next to PMs, designers, backend engineers, and QA.",
];

export const skills = [
  {
    label: "Languages & Frameworks",
    items: [
      "Dart",
      "JavaScript",
      "Flutter",
      "React Native",
      "Kotlin",
      "Swift",
      "ReactJS",
    ],
  },
  {
    label: "State Management",
    items: [
      "BLoC / Cubit",
      "Stacked",
      "GetX",
      "Provider",
      "React Redux",
      "Zustand",
    ],
  },
  {
    label: "Mobile & DevOps",
    items: [
      "Firebase Crashlytics",
      "Firebase Analytics",
      "FCM",
      "REST API",
      "Git",
      "CI/CD",
    ],
  },
  {
    label: "Tools",
    items: [
      "VS Code",
      "Android Studio",
      "Xcode",
      "GitHub",
      "GitLab",
      "Jira",
      "Confluence",
      "Postman",
    ],
  },
];

export type Role = {
  id: string;
  company: string;
  title: string;
  period: string;
  current?: boolean;
  bullets: string[];
};

export const experience: Role[] = [
  {
    id: "exp-bank-raya",
    company: "PT Bank Raya Indonesia Tbk",
    title: "Mobile Developer",
    period: "Apr 2024 — Present",
    current: true,
    bullets: [
      "Engineered and maintained Raya Apps, a cross-platform mobile banking application for iOS and Android built with Flutter, serving retail and SME customers with fund transfers, virtual accounts, and transaction history.",
      "Built and optimized core authentication features — biometric login, PIN management, OTP verification, and shortcut payment login — for seamless user access.",
      "Integrated and enhanced security systems using third-party services and platform-level checks, including VIDA facial recognition, remote customer verification via deeplinks, emulator detection, and VIDA FraudShield for device-level fraud detection and client-side threat mitigation.",
      "Handled development for up to three features per sprint.",
      "Developed self-service and engagement features that let users manage personal data, view visual monthly cashflow summaries, and track physical activity — all connected to their savings goals.",
      "Implemented cross-platform health tracking integrated with Google Health Connect on Android and Apple Health on iOS, alongside an in-app analytics system that logs user behavior to support data-driven product decisions.",
      "Developed MVO (Minimum Viable Onboarding), an in-app guidance experience that improves flow visibility and helps first-time users navigate key features intuitively.",
      "Integrated REST APIs with robust error handling and token-refresh mechanisms, reducing authentication-related session failures.",
      "Collaborated with PMs, UI/UX designers, backend engineers, and QA in a Scrum team, consistently delivering sprint goals on time using Jira.",
    ],
  },
  {
    id: "exp-karya-tetangga-tuku",
    company: "PT Karya Tetangga Tuku",
    title: "Lead Frontend Developer — Freelance",
    period: "Nov 2025 — Mar 2026",
    bullets: [
      "Developed AMSKu (Asset Management System TUKU), a web-based asset management system using ReactJS for monitoring inventory across all TUKU stores.",
      "Built a REST API setup and modelled responses to communicate with backend teams.",
      "Collaborated with the UI/UX designer to implement responsive UI for core features.",
      "Led code reviews to ensure quality and consistency across the development team.",
    ],
  },
  {
    id: "exp-damkar-dki",
    company: "Dinas Pemadam Kebakaran DKI Jakarta",
    title: "Frontend Developer",
    period: "Apr 2024 — Dec 2024",
    bullets: [
      "Developed E-SAROPS, a web-based inventory and logistics management system using ReactJS, enabling supply monitoring across DKI Jakarta fire stations.",
      "Designed responsive UI components and integrated REST APIs for data ingestion from field officers, reducing manual reporting effort.",
    ],
  },
  {
    id: "exp-propertree",
    company: "PT Propertree Investa Cendekia",
    title: "Mobile Developer",
    period: "Dec 2023 — Apr 2024",
    bullets: [
      "Maintained three Flutter mobile applications — Koperasi Digital Propertree (investment), RoastKuy (FnB), and GetHome (property) — for both iOS and Android.",
      "Architected app state using the BLoC/Cubit pattern, improving code modularity.",
      "Integrated Firebase Crashlytics and Analytics to establish performance baselines and guide data-driven UX decisions.",
    ],
  },
  {
    id: "exp-waskita",
    company: "PT Waskita Toll Road",
    title: "Mobile Developer — Freelance",
    period: "Dec 2022 — May 2023",
    bullets: [
      "Developed WTRGo Mobile using React Native, delivering a toll-road information and service app for iOS and Android users.",
      "Implemented React Redux for centralized state management, enabling consistent data flow across complex navigation stacks.",
      "Refactored app base configuration and dependency setup, reducing build time and improving development efficiency.",
    ],
  },
  {
    id: "exp-nurul-fikri",
    company: "PT Nurul Fikri Cipta Inovasi",
    title: "Mobile Developer Mentor",
    period: "Aug 2022 — Dec 2022",
    bullets: [
      "Designed and delivered the Flutter mobile development curriculum for MSIB Batch 3 (Kampus Merdeka), covering Dart fundamentals through production-ready app development.",
      "Mentored 30+ university students from diverse academic backgrounds, conducting code reviews and providing structured feedback on final projects.",
      "Evaluated capstone projects against industry best practices, ensuring students applied proper project structure, state management, and API integration.",
    ],
  },
  {
    id: "exp-amanah-karya",
    company: "PT Amanah Karya Indonesia",
    title: "Mobile Developer",
    period: "Apr 2022 — Jan 2023",
    bullets: [
      "Developed four Flutter mobile applications — Jualanku Mobile, Bisatopup, Berbagi.link Scanner, and Asset Tools Mobile (for PT Toyota Motor Manufacturing Indonesia) — from design handoff through App Store and Play Store deployment.",
      "Applied GetX and Provider state management to support scalable, maintainable feature development across multiple concurrent projects.",
    ],
  },
];

export type FeaturedProject = {
  slug: string;
  name: string;
  url: string;
  domain: string;
  year: string;
  category: string;
  summary: string;
  description: string;
  highlights: string[];
  previewImage: string;
  previewAlt: string;
  tags: string[];
};

export type ArchiveProject = {
  name: string;
  year: string;
  role: string;
  description: string;
  tags: string[];
};

export const featuredProjects: FeaturedProject[] = [
  {
    slug: "playrubik",
    name: "PlayRubik",
    url: "https://rubik-solver-xi.vercel.app/",
    domain: "rubik-solver-xi.vercel.app",
    year: "2026",
    category: "3D Interactive Web App",
    summary:
      "Mobile-first 3D Rubik's Cube scanner, solver, algorithm trainer, and speedcubing timer.",
    description:
      "Interactive 3D cube simulator supporting 2×2 through 5×5 puzzles. Features camera OCR sticker scanning, a zoomed single-face sticker editor, interactive 3D scramble and twist controls, algorithm practice drills, a WCA speedcubing timer, and step-by-step 3D solving guidance.",
    highlights: [
      "Supports 2×2, 3×3, 4×4, and 5×5 cubes with camera OCR scanning and zoomed single-face editing",
      "Interactive 3D cube player with step-by-step solver, Scramble & Twist controls, and algorithm trainer",
      "Built-in speedcubing timer with solve history, +2/DNF penalties, and dark/light themes",
    ],
    previewImage: "/projects/playrubik.png",
    previewAlt:
      "PlayRubik web app preview showing an interactive 3D Rubik's Cube and 2x2 to 5x5 scanner controls",
    tags: ["React", "3D Cube", "Camera OCR", "Solver"],
  },
  {
    slug: "emaskuid",
    name: "EmasKu.id",
    url: "https://emaskuid.vercel.app/",
    domain: "emaskuid.vercel.app",
    year: "2026",
    category: "Gold Savings & Price Tracker",
    summary:
      "Indonesian gold savings portfolio tracker and multi-store price comparison.",
    description:
      "Mobile-first Progressive Web App for tracking personal gold holdings, profit/loss, and average buy cost alongside live buy and buyback price comparisons across Indonesian gold retailers—plus curated market news.",
    highlights: [
      "Live buy, buyback, and spread comparison across Indonesian gold stores by weight",
      "Personal gold savings ledger with average buy price, current value, and P/L tracking",
      "Store watchlist, privacy balance toggle, and curated gold market news feed",
    ],
    previewImage: "/projects/emaskuid.png",
    previewAlt:
      "EmasKu.id web app preview showing the gold savings balance card, quick actions, and store watchlist",
    tags: ["Web App", "FinTech", "Price Tracker", "Portfolio"],
  },
  {
    slug: "catscan",
    name: "CATscan",
    url: "https://catscan-xi.vercel.app/",
    domain: "catscan-xi.vercel.app",
    year: "2026",
    category: "AI Vision Web App",
    summary:
      "Browser-based AI cat breed and coat identifier with smart camera capture and a personal library.",
    description:
      "Camera and photo upload identifier that recognizes 32 cat breeds, coat patterns, and white-balanced coat colors using client-side CLIP vision inference. Pairs 3-frame sharpest micro-burst capture, live viewfinder zoom and torch controls, 5-view test-time augmentation, and temporal frame smoothing with a local saved collection.",
    highlights: [
      "Smart camera scanner with 3-frame sharpness burst, 1×–2× zoom, torch toggle, and live temporal smoothing",
      "5-view test-time augmentation fused with white-balanced coat color profiling across 32 breeds",
      "Personal saved cat library stored directly in the browser",
    ],
    previewImage: "/projects/catscan.png",
    previewAlt:
      "CATscan web app preview showing camera and photo upload controls for cat breed identification",
    tags: ["React", "CLIP Vision", "WebAssembly", "Camera"],
  },
  {
    slug: "ilcode",
    name: "ILCode",
    url: "https://il-code.vercel.app/",
    domain: "il-code.vercel.app",
    year: "2026",
    category: "Interactive Learning Platform",
    summary:
      "Learn JavaScript, Python, and Git by typing in a live browser sandbox.",
    description:
      "Hands-on coding platform with 52 lessons and 63 exercises across JavaScript, Python, and Git. Pairs a real code editor and Git terminal with automated in-browser checks—zero setup or account required.",
    highlights: [
      "Live code editor for JavaScript and Python exercises",
      "Interactive Git terminal with commit and status checks",
      "Sandboxed in-browser runner with local progress tracking",
    ],
    previewImage: "/projects/ilcode.png",
    previewAlt:
      "ILCode web app preview showing the interactive JavaScript editor, Git terminal, and lesson metrics",
    tags: ["Next.js", "JavaScript", "Python", "Git"],
  },
  {
    slug: "memo-it",
    name: "Memo-It",
    url: "https://memo-it-indol.vercel.app/",
    domain: "memo-it-indol.vercel.app",
    year: "2026",
    category: "Daily Brain Training",
    summary:
      "Editorial minimalist daily brain training with 122 interactive cognitive mini-games across six domains.",
    description:
      "Offline-ready Progressive Web App pairing warm editorial typography with 122 interactive cognitive mini-games across Memory, Math, Focus, Logic, Speed, and Language. Features curated 6-game daily circuits, interactive radar and trend charts, tactile feedback, synthesized sound cues, and WCAG AA light & dark themes.",
    highlights: [
      "122 interactive cognitive mini-games with bespoke vector artwork and tactile interaction",
      "Curated 6-category daily circuit with visual constellation tracker, streaks, and Total Brain Score",
      "Accessible interactive Radar & Daily Category charts (7D, 14D, 30D) with full offline PWA support",
    ],
    previewImage: "/projects/memo-it.png",
    previewAlt:
      "Memo-It web app preview showing the redesigned warm editorial Today's Mind Workout hero, daily constellation, and animated vector game cards",
    tags: ["Web App", "Editorial UI", "122 Games", "Charts"],
  },
  {
    slug: "humanitor",
    name: "Humanitor",
    url: "https://humanitor.vercel.app/",
    domain: "humanitor.vercel.app",
    year: "2026",
    category: "3D Interactive Anatomy Atlas",
    summary:
      "Photorealistic interactive 3D human anatomy atlas powered by medically accurate BodyParts3D & HuBMAP models, PBR tissue shading, and linked symptoms.",
    description:
      "Installable Progressive Web App for exploring 77 male and 78 female anatomical structures and 46 linked symptoms across 10 body layers. Renders high-detail medically accurate 3D GLB anatomy with layer-specific MeshPhysicalMaterial tissue shading (wet serous organs, striated fascia muscles, porous bone, velvety skin), Studio Softbox HDRI lighting, ACES filmic tone mapping, translucent-aware GTAO depth, physiological animations, and a live Rest/Active ECG vitals HUD.",
    highlights: [
      "Medically accurate male & female 3D GLB anatomy (BodyParts3D & HuBMAP) with PBR normal/roughness maps, Studio Softbox HDRI, and GTAO depth",
      "Phase-continuous organ & body flow animations — Wiggers cardiac systole, cascading breathing, visceral peristalsis, and arterial, venous & neural streamlines",
      "Real-time ECG Vitals HUD (Rest 72 BPM / Active 118 BPM), 7 layer presets, 3D part focus, and searchable bilingual EN/ID directory",
    ],
    previewImage: "/projects/humanitor.png",
    previewAlt:
      "Humanitor web app preview showing the photorealistic 3D human anatomy model with medically accurate organs, muscles, vessels, live ECG vitals HUD, and searchable anatomy directory",
    tags: ["Three.js PBR", "3D GLB Atlas", "Live Vitals", "Bilingual"],
  },
  {
    slug: "langlen",
    name: "LangLen",
    url: "https://langlen.vercel.app/",
    domain: "langlen.vercel.app",
    year: "2026",
    category: "Language Learning",
    summary:
      "Interactive, animation-rich language learning for Japanese and English with cultural vector art, Kana tracing, and 3D flashcards.",
    description:
      "Playful Zero-to-Hero language starring Lenny the animated raccoon mascot. Brings Japanese and English learning to life with animated cultural panoramas, custom unit & story chapter vector postcards, an interactive Hiragana/Katakana calligraphy tracing canvas, 3D flip flashcards, Word Blitz, and audio pronunciation.",
    highlights: [
      "Animated cultural vector panoramas, bespoke unit emblems, and 12 illustrated Story chapter postcards",
      "Interactive tappable Lenny mascot with live bilingual pep-talks, plus reactive combo & XP feedback",
      "Hands-on Hiragana/Katakana calligraphy tracing pad, 3D flip-card phrasebook, and offline support",
    ],
    previewImage: "/projects/langlen.png",
    previewAlt:
      "LangLen web app preview showing the animated Japanese Mt. Fuji and Torii panorama, interactive Lenny raccoon mascot, Zero-to-Hero roadmap, and illustrated lesson units",
    tags: ["Web App", "Animated Vectors", "Kana Tracing", "EdTech"],
  },
  {
    slug: "futura",
    name: "Futura",
    url: "https://futura-sable.vercel.app/",
    domain: "futura-sable.vercel.app",
    year: "2026",
    category: "Wedding Planner",
    summary:
      "Pixelated minimalist wedding planner with countdown, checklist, calendar, budget, and vendor tracking.",
    description:
      "Offline-ready Progressive Web App that pairs a customizable animated pixel art wedding scene with practical planning tools. Keeps wedding countdowns, starter checklist packs, schedule events, multi-currency budget caps, and vendor follow-ups organized locally with backup support.",
    highlights: [
      "Customizable animated pixel art couple scene with four selectable backdrops and live D-Day countdown",
      "Starter checklist packs with due dates and priority filters alongside an interactive event calendar",
      "Multi-currency budget cap & deposit tracker, vendor status directory, and offline-first local storage",
    ],
    previewImage: "/projects/futura.png",
    previewAlt:
      "Futura web app preview showing the animated pixel art wedding countdown hero, checklist and budget cards, and navigation bar",
    tags: ["Web App", "Pixel Art", "Wedding Planner", "Offline-First"],
  },
];

export const projects: ArchiveProject[] = [
  {
    name: "AquaBreeding",
    year: "2023",
    role: "Final thesis",
    description:
      "Full-stack Flutter mobile app with IoT sensor integration for aquaculture monitoring. Reads water quality in real time and surfaces it as actionable thresholds for pond operators.",
    tags: ["Flutter", "IoT", "Full-stack"],
  },
  {
    name: "SecondHand",
    year: "2023",
    role: "Binar Academy capstone",
    description:
      "React Native marketplace app for buying and selling second-hand goods, built as the capstone project for the Binar Academy React Native program.",
    tags: ["React Native", "Marketplace"],
  },
  {
    name: "DevGuide",
    year: "2023",
    role: "Frontend",
    description:
      "ReactJS web application that aggregates developer resources — references, tooling, and learning material — into one browsable place.",
    tags: ["ReactJS", "Web"],
  },
  {
    name: "Braille App",
    year: "2022",
    role: "Accessibility",
    description:
      "Flutter application for learning Braille, built around accessibility-first interaction so the content works for sighted and low-vision learners alike.",
    tags: ["Flutter", "Accessibility"],
  },
];

export const education = {
  degree: "Bachelor of Computer Science",
  school: "Universitas Negeri Jakarta",
  period: "Sep 2019 — Aug 2023",
  gpa: "GPA 3.75 / 4.00",
  coursework: [
    "Mobile Development",
    "Machine Learning",
    "IoT",
    "Project Management",
  ],
};

export const certifications = [
  { name: "Flutter Mobile App Development", issuer: "SanberCode" },
  { name: "React Native", issuer: "Binar Academy" },
  { name: "JavaScript Algorithms and Data Structures", issuer: "freeCodeCamp" },
  {
    name: "Akademi Mobile App Developer Mentor",
    issuer: "PT Nurul Fikri Cipta Inovasi",
    year: "2022",
  },
  {
    name: "Gemastik XV Finalist — Pengembangan Perangkat Lunak",
    issuer: "2023",
  },
];

export const nav = [
  { label: "About", href: "/#about" },
  { label: "Skills", href: "/#skills" },
  { label: "Work", href: "/#work" },
  { label: "Project", href: "/project" },
];
