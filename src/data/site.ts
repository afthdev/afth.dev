export const site = {
  name: "Akbar Maulana Alfatih",
  shortName: "Akbar Alfatih",
  initials: "AA",
  role: "Mobile Developer",
  title: "Mobile Developer  |  Flutter · React Native · Kotlin · Swift",
  blurb:
    "I build production iOS and Android apps for banking, fintech, and government — four years of shipping Flutter and React Native at scale, with security and detail baked in.",
  email: "akbarma2002@gmail.com",
  github: "https://github.com/afthdev",
  githubLabel: "github.com/afthdev",
  linkedin: "https://www.linkedin.com/in/akbar-alfatih",
  linkedinLabel: "linkedin.com/in/akbar-alfatih",
  cvUrl:
    "https://drive.google.com/file/d/1_CUm7wPVdn8thTYfTa2FoGFjGmhC6Z3i/view?usp=sharing",
  location: "Jakarta, Indonesia",
  availability: "Open to new opportunities",
} as const;

export const stats = [
  { value: "4+", label: "Years shipping mobile" },
  { value: "12+", label: "Apps in production" },
  { value: "3", label: "Sectors: banking, fintech, gov" },
  { value: "30+", label: "Developers mentored" },
] as const;

export const about = [
  "I'm a mobile developer based in Jakarta. For the last four years I've been shipping production iOS and Android apps, mostly in Flutter and React Native, for clients where the app carries real money and real data — a national bank, a fintech, a provincial fire service.",
  "On Raya Apps at Bank Raya I own core authentication — biometric login, PIN management, OTP, and shortcut payment login — plus the security layer around it: VIDA facial recognition, emulator detection, and FraudShield device-level fraud checks. That work taught me the part of mobile that doesn't show up in screenshots: token refresh that survives, error handling that doesn't scare users, and flows that fail closed.",
  "I care about code that other people can pick up. I've led code reviews, mentored 30+ students through Kampus Merdeka, and architected BLoC/Cubit and Redux setups that stayed modular after the first sprint. I work in Scrum, in Jira, next to PMs, designers, backend engineers, and QA.",
];

export const skills = [
  {
    label: "Languages & Frameworks",
    items: ["Dart", "JavaScript", "Flutter", "React Native", "Kotlin", "Swift", "ReactJS"],
  },
  {
    label: "State Management",
    items: ["BLoC / Cubit", "Stacked", "GetX", "Provider", "React Redux", "Zustand"],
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
  company: string;
  title: string;
  period: string;
  current?: boolean;
  bullets: string[];
};

export const experience: Role[] = [
  {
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
    company: "Dinas Pemadam Kebakaran DKI Jakarta",
    title: "Frontend Developer",
    period: "Apr 2024 — Dec 2024",
    bullets: [
      "Developed E-SAROPS, a web-based inventory and logistics management system using ReactJS, enabling supply monitoring across DKI Jakarta fire stations.",
      "Designed responsive UI components and integrated REST APIs for data ingestion from field officers, reducing manual reporting effort.",
    ],
  },
  {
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
    company: "PT Amanah Karya Indonesia",
    title: "Mobile Developer",
    period: "Apr 2022 — Jan 2023",
    bullets: [
      "Developed four Flutter mobile applications — Jualanku Mobile, Bisatopup, Berbagi.link Scanner, and Asset Tools Mobile (for PT Toyota Motor Manufacturing Indonesia) — from design handoff through App Store and Play Store deployment.",
      "Applied GetX and Provider state management to support scalable, maintainable feature development across multiple concurrent projects.",
    ],
  },
];

export const projects = [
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
  { label: "About", href: "#about" },
  { label: "Skills", href: "#skills" },
  { label: "Work", href: "#work" },
  { label: "Projects", href: "#projects" },
  { label: "Contact", href: "#contact" },
];
