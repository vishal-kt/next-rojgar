const rawSiteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : "http://localhost:3000");

const siteUrl = rawSiteUrl.replace(/\/+$/, "");

export const siteConfig = {
  name: "NextRojgar",
  description:
    "An independent India-focused portal for government recruitment notifications, admit cards, exam results, answer keys, syllabus, and candidate resources.",
  url: siteUrl,
  tagline: "Your verified portal for government jobs and exam information",
  disclaimer:
    "NextRojgar is an independent information portal and is not affiliated with any government agency or recruiting board. All notifications, admit cards, results, and answer keys are curated directly from authorized government department releases. Candidates are strongly advised to verify all terms, eligibility, and dates with the respective official notifications.",
  navLinks: [
    { label: "Jobs", href: "/jobs" },
    { label: "Admit Card", href: "/admit-card" },
    { label: "Results", href: "/results" },
    { label: "Answer Key", href: "/answer-key" },
    { label: "Syllabus", href: "/syllabus" },
    { label: "Admissions", href: "/admissions" },
    { label: "Current Affairs", href: "/current-affairs" },
    { label: "Study Material", href: "/study-material" },
    { label: "Tools", href: "/tools" },
  ],
  footerLinks: {
    company: [
      { label: "About", href: "/about" },
      { label: "Contact", href: "/contact" },
    ],
    resources: [
      { label: "Study Material", href: "/study-material" },
      { label: "Current Affairs", href: "/current-affairs" },
      { label: "Candidate Tools", href: "/tools" },
    ],
    exams: [
      { label: "Government Jobs", href: "/jobs" },
      { label: "Admit Cards", href: "/admit-card" },
      { label: "Results", href: "/results" },
      { label: "Answer Keys", href: "/answer-key" },
      { label: "Syllabus", href: "/syllabus" },
    ],
  },
} as const;

export type NavLink = (typeof siteConfig.navLinks)[number];
