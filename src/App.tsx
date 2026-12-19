import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import Lenis from "lenis";
import Emblem3D from "./components/Emblem3D";
import EmblemMark from "./components/EmblemMark";
import FluidCursor from "./components/FluidCursor";
import Preloader from "./components/Preloader";
import { createAmbient } from "./lib/ambient";
import { initMotion } from "./lib/motion";
import portrait from "./assets/portrait-cinematic.jpg";
import fireGif from "./assets/fire-reference.gif";
import workQaPlatform from "./assets/work-qa-platform.jpg";
import workQaExtension from "./assets/work-qa-extension.jpg";
import workVendor from "./assets/work-vendor.jpg";
import workDotCom from "./assets/work-dotcom.jpg";
import workBugTracker from "./assets/work-bugtracker.jpg";

const NAME = "Prince Kumar Vishwakarma";
// Prefer setting VITE_FORMSUBMIT_ID (the random alias from FormSubmit after activation) to keep the email out of client code.
const CONTACT_INBOX = import.meta.env.VITE_FORMSUBMIT_ID || "princevishwakarma06224@gmail.com";
const GITHUB = "https://github.com/prince4u07";
const NAV = [
  { label: "Home", id: "home" },
  { label: "About", id: "about" },
  { label: "Skills", id: "services" },
  { label: "Work", id: "work" },
  { label: "Journey", id: "journal" },
  { label: "Contact", id: "contact" },
];
const SOCIAL = [
  { label: "LinkedIn", href: "https://www.linkedin.com/in/prince-vishwakarma-47818a31a" },
  { label: "GitHub", href: GITHUB },
];

const ABOUT_TEXT =
  "I don't just test websites — I build quality into the experiences people use. From the first requirement to the smallest interaction, I care about the details that make software feel smooth, reliable, and worth trusting.";

const FACTS = [
  { value: "8.5", label: "CGPA", text: "B.Sc. Information Technology, University of Mumbai, Jai Hind College." },
  { value: "03", label: "Months of QA internship", text: "Manual testing across functional, UI, and regression cycles at Meta Material Circular Market." },
  { value: "2+", label: "Years of frontend", text: "Building the Dot Com Club website in React.js and Next.js." },
];

const SERVICES = [
  {
    word: "Testing",
    items: ["Manual Testing", "Test Case Design", "Defect Tracking", "Regression Testing"],
  },
  {
    word: "Automation",
    items: ["Playwright E2E", "axe-core Audits", "Form & Link Probes", "Pytest & Vitest"],
  },
  {
    word: "Development",
    items: ["React & TypeScript", "Next.js & Vite", "Flask & FastAPI", "SQL & PostgreSQL"],
  },
];

const TILES = [
  { image: portrait, left: "6%", top: "14%" },
  { image: workQaPlatform, left: "72%", top: "10%" },
  { image: workQaExtension, left: "12%", top: "58%" },
  { image: workVendor, left: "66%", top: "24%" },
  { image: workDotCom, left: "34%", top: "8%" },
  { image: workBugTracker, left: "80%", top: "40%" },
  { image: portrait, left: "2%", top: "36%" },
  { image: workQaExtension, left: "44%", top: "70%" },
];

const FALLERS = [
  { left: "18%", size: "9vw", duration: "7s", delay: "-1s", spin: "-1" },
  { left: "46%", size: "15vw", duration: "5.5s", delay: "-3.4s", spin: "1" },
  { left: "74%", size: "7vw", duration: "8.5s", delay: "-5.2s", spin: "1" },
  { left: "62%", size: "4.5vw", duration: "10s", delay: "-2.2s", spin: "-1" },
  { left: "30%", size: "5.5vw", duration: "9s", delay: "-7s", spin: "1" },
];

type Project = {
  name: string;
  image: string;
  date: string;
  type: string;
  text: string;
  overview: string;
  highlights: { label: string; value: string }[];
  tags: string[];
  roles: string[];
  link?: string;
};

const PROJECTS: Project[] = [
  {
    name: "QA Platform",
    image: workQaPlatform,
    date: "2026 – Ongoing",
    type: "Full-stack QA platform",
    text: "A full-stack application that brings projects, test cases, automated test runs, bug tracking, reports, and AI assistance into one interface.",
    overview:
      "QA Platform manages the whole software quality workflow. Users create a project, write test cases manually or have the AI module suggest them, then run tests by hand or through a Playwright-based runner. Automated runs crawl pages, audit forms without destructive submissions, check security headers and mixed content, probe protected routes for authorization defects, and collect screenshot evidence. Findings become tracked bugs with severity, evidence, and a suggested fix, and dashboards summarize pass rates, trends, and recent runs.",
    highlights: [
      { label: "Architecture", value: "React 19 · Flask · PostgreSQL" },
      { label: "Audit Engine", value: "Playwright · axe-core" },
      { label: "Reporting", value: "Gemini AI · PDF Exports" },
    ],
    tags: ["React 19", "Flask", "PostgreSQL", "Playwright", "axe-core", "Gemini AI"],
    roles: [
      "Playwright runner that crawls pages and collects browser evidence and screenshots",
      "Safe form auditing with invalid email, URL, pattern, and length values, never submitting",
      "axe-core accessibility, security header, and important-page link checks",
      "Bug tracking with AI-assisted analysis powered by Google Gemini",
      "JWT authentication, admin controls, and PDF test reports",
      "Pytest, Vitest, and Testing Library suites across backend and frontend",
    ],
    link: `${GITHUB}/QA-Platform`,
  },
  {
    name: "QA Extension",
    image: workQaExtension,
    date: "v0.3 · 2026",
    type: "VS Code extension · Local QA",
    text: "Run project checks and browser audits against any website straight from VS Code, with no account, backend, or AI key required.",
    overview:
      "QA Platform Local QA is a standalone VS Code extension. It scans source files into the Problems panel, crawls the entered website with Chrome, Edge, or Playwright Chromium, and checks accessibility, links, forms, API responses, browser errors, metadata, security headers, and performance. Results open as a report in VS Code with an optional PDF download. Everything stays on the developer's machine, and audits only visit same-origin pages.",
    highlights: [
      { label: "Crawl Limit", value: "Up to 100 same-origin pages" },
      { label: "Load Guard", value: "Up to 250 localhost VUs" },
      { label: "Distribution", value: "VSIX · GitHub Actions" },
    ],
    tags: ["VS Code API", "JavaScript", "Playwright", "Agent Skills", "GitHub Actions"],
    roles: [
      "Run QA and Test Website commands that crawl up to 100 same-origin pages",
      "Form probe that tests valid and invalid values without submitting forms",
      "Guarded local load tester with up to 250 virtual users, localhost only",
      "Source findings with file and line locations in the Problems panel",
      "Agent Skills plugin so AI agents can run QA and create PDF reports",
      "Tagged releases packaged as a VSIX by a GitHub Actions workflow",
    ],
    link: `${GITHUB}/qa-extension`,
  },
  {
    name: "Vendor Performance",
    image: workVendor,
    date: "Data analysis",
    type: "Python · SQLite · Power BI",
    text: "Analyzed and validated vendor, sales, and inventory data (~1,000 records) to assess profitability, pricing efficiency, and inventory turnover.",
    overview:
      "An end-to-end data analysis project. Vendor, sales, and inventory data was cleansed by identifying and removing inaccurate records (zero-sales and loss-making transactions), improving data reliability before analysis.",
    highlights: [
      { label: "Dataset", value: "~1,000 Validated Records" },
      { label: "Query Layer", value: "SQLite · Python EDA" },
      { label: "Visualization", value: "Power BI Dashboards" },
    ],
    tags: ["Python", "SQLite", "Power BI", "Data Validation"],
    roles: [
      "Cleansed ~1,000 records by removing zero-sales and loss-making transactions",
      "Wrote SQLite queries to aggregate and verify purchase, sales, and vendor data",
      "Surfaced trends and outliers through exploratory analysis in Python",
      "Built interactive Power BI dashboards on vendor contributions and profit margins",
    ],
    link: `${GITHUB}/Vendor-Performance-Project`,
  },
  {
    name: "Dot Com Club",
    image: workDotCom,
    date: "July 2024 – 2026",
    type: "Frontend Developer · Jai Hind College",
    text: "Co-developing the official club website in React.js and Next.js, with responsive UI components verified across devices and browsers.",
    overview:
      "As Frontend Developer for Dot Com Club at Jai Hind College, I co-develop the official club website in React.js and Next.js, building responsive UI components that are verified across devices and browsers.",
    highlights: [
      { label: "Stack", value: "React.js · Next.js" },
      { label: "Tenure", value: "2+ Years · Active" },
      { label: "Verification", value: "Cross-Device & Browser QA" },
    ],
    tags: ["React.js", "Next.js", "Responsive UI", "GitHub"],
    roles: [
      "Built responsive UI components verified across devices and browsers",
      "Managed version control and collaborative workflows through GitHub",
      "Worked across a multi-contributor team",
      "Structured content and navigation to improve usability and clarity",
    ],
  },
  {
    name: "Meta Material",
    image: workBugTracker,
    date: "April 2026 – July 2026",
    type: "Manual Testing Intern · Circular Market",
    text: "Executed manual test cases across functional, UI, and regression testing for web applications spanning multiple release cycles.",
    overview:
      "A 3-month Manual Testing internship at Meta Material Circular Market. I designed and documented test cases and scenarios directly from requirement documents, maximizing coverage and traceability, and partnered with developers in defect triage and status reviews.",
    highlights: [
      { label: "Duration", value: "3 Months (Apr – Jul 2026)" },
      { label: "Coverage", value: "Functional · UI · Regression" },
      { label: "Process", value: "Defect Triage & Sign-off" },
    ],
    tags: ["Manual Testing", "Regression", "Cross-Browser", "Defect Tracking"],
    roles: [
      "Executed functional, UI, and regression test cases across release cycles",
      "Logged defects with clear reproduction steps, severity, and priority",
      "Retested and verified fixes before sign-off",
      "Performed cross-browser and cross-device compatibility testing",
      "Helped the team ship releases on schedule without regressions",
    ],
  },
];

const JOURNAL = [
  {
    title: "Manual Testing Intern",
    date: "April 2026 – July 2026",
    image: workBugTracker,
    body: [
      "Meta Material Circular Market.",
      "Executed manual test cases across functional, UI, and regression testing for web applications spanning multiple release cycles.",
      "Designed and documented test cases and scenarios directly from requirement documents, maximizing coverage and traceability.",
      "Logged and tracked defects with clear reproduction steps, severity, and priority in the bug-tracking tool; retested and verified fixes before sign-off.",
      "Performed cross-browser and cross-device compatibility testing to ensure a consistent experience across environments.",
      "Partnered with developers in defect triage and status reviews, helping the team ship releases on schedule without regressions.",
    ],
  },
  {
    title: "Frontend Developer",
    date: "July 2024 – 2026",
    image: workDotCom,
    body: [
      "Dot Com Club, Jai Hind College.",
      "Co-develop the official club website in React.js and Next.js, building responsive UI components verified across devices and browsers.",
      "Manage version control and collaborative workflows through GitHub across a multi-contributor team.",
      "Structure content and navigation to improve usability and clarity for end users.",
    ],
  },
  {
    title: "B.Sc. Information Technology",
    date: "University of Mumbai · 8.5 CGPA",
    image: portrait,
    body: [
      "Jai Hind College, University of Mumbai.",
      "Courses: DBMS, Software Engineering, Web Development & AI.",
      "Core subject proficiency: Database Management Systems (DBMS), Object-Oriented Programming, Web Technologies, and Software Engineering.",
      "Class XII (CBSE), Kendriya Vidyalaya No. 2, New Navy Nagar, Colaba, Mumbai: Physics, Chemistry, Mathematics, Computer Science.",
    ],
  },
];

const PROCESS = [
  { title: "Requirements", text: "Test cases and scenarios are designed and documented directly from requirement documents, maximizing coverage and traceability." },
  { title: "Execution", text: "Functional, UI, and regression test cases are executed across release cycles, with cross-browser and cross-device compatibility checks." },
  { title: "Defect Tracking", text: "Defects are logged with clear reproduction steps, severity, and priority, then triaged with developers in status reviews." },
  { title: "Sign-off", text: "Fixes are retested and verified before sign-off, helping the team ship releases on schedule without regressions." },
];

const AWARDS = [
  { title: "B.Sc. IT.", date: "8.5 CGPA", badge: "Jai Hind.", issuer: "University of Mumbai · Jai Hind College", tone: "award-ice" },
  { title: "QA Internship.", date: "Apr – Jul 2026", badge: "Circular Market.", issuer: "Meta Material Circular Market", tone: "award-coral" },
  { title: "Class XII.", date: "2024 · 69.6%", badge: "Science & CS.", issuer: "CBSE · Kendriya Vidyalaya No. 2, Colaba", tone: "award-violet" },
  { title: "Class X.", date: "2022 · 81%", badge: "CBSE Board.", issuer: "CBSE · Kendriya Vidyalaya No. 2, Colaba", tone: "award-bone" },
];

function Plus({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 21 21" className={`plus ${className}`} aria-hidden="true">
      <path d="M10.5 0v21M0 10.5h21" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

function seeded(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

function Terrain() {
  const polygons = useMemo(() => {
    const random = seeded(42);
    const cols = 22;
    const rows = 8;
    const points: [number, number][][] = [];
    for (let r = 0; r <= rows; r++) {
      points.push(
        Array.from({ length: cols + 1 }, (_, c) => [
          (c / cols) * 1600 + (c && c < cols ? (random() - 0.5) * 50 : 0),
          (r / rows) * 500 + (r && r < rows ? (random() - 0.5) * 40 : 0) - random() * 26,
        ]),
      );
    }
    const result: { d: string; shade: number }[] = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const [a, b, d, e] = [points[r][c], points[r][c + 1], points[r + 1][c], points[r + 1][c + 1]];
        result.push({ d: `M${a}L${b}L${e}Z`, shade: random() }, { d: `M${a}L${e}L${d}Z`, shade: random() });
      }
    }
    return result;
  }, []);

  return (
    <svg className="terrain" viewBox="0 0 1600 500" preserveAspectRatio="none" aria-hidden="true">
      {polygons.map((polygon, index) => (
        <path
          key={index}
          d={polygon.d}
          fill={`rgb(${40 + polygon.shade * 120}, ${polygon.shade * 8}, ${polygon.shade * 10})`}
          stroke="#ff2a2a"
          strokeOpacity="0.35"
          strokeWidth="0.8"
        />
      ))}
    </svg>
  );
}

function Room() {
  return (
    <svg className="room" viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <g stroke="#9a0000" strokeWidth="0.8" fill="none">
        <rect x="600" y="190" width="720" height="700" />
        <path d="M0 0L600 190M1920 0L1320 190M0 1080L600 890M1920 1080L1320 890" />
        <path d="M0 540H1920M960 0V1080" />
        <path d="M600 190L1320 890M1320 190L600 890" />
        <path d="M960 190L600 540L960 890L1320 540Z" />
        <path d="M0 0L960 540L1920 0M0 1080L960 540L1920 1080" strokeOpacity="0.5" />
      </g>
    </svg>
  );
}

// Procedural barbed "crown of thorns" ring for the closing call to action.
function ThornRing() {
  const { loops, thorns } = useMemo(() => {
    const random = seeded(77);
    const loops = [0, 1, 2].map((loop) => {
      const phase = random() * Math.PI * 2;
      const points = Array.from({ length: 73 }, (_, i) => {
        const a = (i / 72) * Math.PI * 2;
        const r = 78 + Math.sin(a * 3 + phase) * 5 + Math.sin(a * 7 + loop) * 3 + (random() - 0.5) * 2;
        return `${(100 + Math.cos(a) * r).toFixed(1)},${(100 + Math.sin(a) * r).toFixed(1)}`;
      });
      return `M${points.join("L")}Z`;
    });
    const thorns = Array.from({ length: 34 }, (_, i) => {
      const a = (i / 34) * Math.PI * 2 + random() * 0.15;
      const r = 78 + (random() - 0.5) * 8;
      const tilt = a + (random() - 0.5) * 2.4;
      const length = 9 + random() * 13;
      const x = 100 + Math.cos(a) * r;
      const y = 100 + Math.sin(a) * r;
      return `M${(x - Math.cos(tilt) * length * 0.5).toFixed(1)} ${(y - Math.sin(tilt) * length * 0.5).toFixed(1)}L${(x + Math.cos(tilt) * length * 0.5).toFixed(1)} ${(y + Math.sin(tilt) * length * 0.5).toFixed(1)}`;
    });
    return { loops, thorns };
  }, []);

  return (
    <svg className="thorn-ring" viewBox="0 0 200 200" aria-hidden="true">
      <g fill="none" stroke="#990000" strokeLinecap="round">
        {loops.map((d, i) => <path key={i} d={d} strokeWidth={2.4 - i * 0.5} />)}
        {thorns.map((d, i) => <path key={i} d={d} strokeWidth="1.6" />)}
      </g>
    </svg>
  );
}

// Pre-split text so GSAP can animate React-rendered spans without rewriting the DOM.
function Chars({ text }: { text: string }) {
  return (
    <>
      {text.split(" ").map((word, w, all) => (
        <Fragment key={w}>
          <span className="char-word">
            {Array.from(word).map((char, c) => <span className="char" key={c}><span>{char}</span></span>)}
          </span>
          {w < all.length - 1 && " "}
        </Fragment>
      ))}
    </>
  );
}

function Words({ text, step = 0 }: { text: string; step?: number }) {
  return (
    <>
      {text.split(" ").map((word, i, all) => (
        <Fragment key={i}>
          <span className="word">
            <span style={step ? { animationDelay: `${i * step}s` } : undefined}>{word}</span>
          </span>
          {i < all.length - 1 && " "}
        </Fragment>
      ))}
    </>
  );
}

function ArrowCursor() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <defs>
        <filter id="cursor-rough"><feTurbulence baseFrequency="1.6" numOctaves="2" seed="4" /><feDisplacementMap in="SourceGraphic" scale="1.6" /></filter>
      </defs>
      <circle cx="14" cy="14" r="13" fill="#b30000" opacity=".28" filter="url(#cursor-rough)" />
      <path d="M4 4L40 18L24 23L18 40Z" fill="#d10000" stroke="#fff" strokeWidth="2.6" strokeLinejoin="round" filter="url(#cursor-rough)" />
    </svg>
  );
}

function FallingFigure() {
  return (
    <svg viewBox="0 0 100 140" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round">
        <path d="M50 36L28 22L16 4M50 36L74 26L88 8" />
        <path d="M50 72L34 98L42 130M50 72L68 94L82 116" />
        <path d="M50 32V70" strokeWidth="16" />
      </g>
      <circle cx="50" cy="19" r="10" fill="currentColor" />
    </svg>
  );
}

// Jagged torn-paper strip that frames the "fall" panel at the top and bottom.
function PaperTear({ bottom = false }: { bottom?: boolean }) {
  const { paper, shadow } = useMemo(() => {
    const random = seeded(bottom ? 31 : 13);
    const edge = (base: number, depth: number) => {
      const points: string[] = [];
      for (let x = 0; x <= 1600; x += 14 + random() * 26) points.push(`${x.toFixed(0)},${(base + random() * depth).toFixed(1)}`);
      points.push(`1600,${base + random() * depth}`);
      return points.reverse().join("L");
    };
    return { paper: `M0,0H1600V40L${edge(40, 46)}Z`, shadow: `M0,0H1600V64L${edge(64, 38)}Z` };
  }, [bottom]);

  return (
    <svg className={`paper-tear ${bottom ? "is-bottom" : ""}`} viewBox="0 0 1600 120" preserveAspectRatio="none" aria-hidden="true">
      <path d={shadow} fill="#5c0000" />
      <path d={paper} fill="#e9e1d0" />
    </svg>
  );
}

export default function App() {
  const [started, setStarted] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [contactStatus, setContactStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [soundOn, setSoundOn] = useState(false);
  const [activeProject, setActiveProject] = useState<number | null>(null);
  const [activePost, setActivePost] = useState<number | null>(null);
  const [workIndex, setWorkIndex] = useState(0);
  const lenisRef = useRef<Lenis | null>(null);
  const ambient = useMemo(() => createAmbient(), []);
  const cursorRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<HTMLDivElement>(null);
  const lastSentRef = useRef(0);

  // Smooth scrolling, scroll-progress variables, reveal-on-view, and custom cursor.
  useEffect(() => {
    const lenis = new Lenis({ anchors: true, lerp: 0.085 });
    lenisRef.current = lenis;
    lenis.scrollTo(0, { immediate: true, force: true });
    lenis.stop();

    const tracked = Array.from(document.querySelectorAll<HTMLElement>("[data-progress]"));
    const cursor = { x: innerWidth / 2, y: innerHeight / 2, cx: innerWidth / 2, cy: innerHeight / 2 };
    const stopMotion = initMotion({ lenis, onWorkIndex: setWorkIndex });
    let frame = 0;
    const loop = (time: number) => {
      lenis.raf(time);
      const vh = window.innerHeight;
      for (const element of tracked) {
        const rect = element.getBoundingClientRect();
        const p = Math.min(1, Math.max(0, -rect.top / Math.max(1, rect.height - vh)));
        element.style.setProperty("--p", p.toFixed(4));
        const steps = Number(element.dataset.steps || 0);
        if (steps) {
          const step = String(Math.min(steps - 1, Math.floor(p * steps)));
          if (element.dataset.step !== step) element.dataset.step = step;
        }
      }
      cursor.cx += (cursor.x - cursor.cx) * 0.18;
      cursor.cy += (cursor.y - cursor.cy) * 0.18;
      viewRef.current?.style.setProperty("transform", `translate3d(${cursor.cx}px, ${cursor.cy}px, 0)`);
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);

    // The arrow tracks the pointer exactly; the "View" ring trails it over project cards.
    const onMove = (event: PointerEvent) => {
      cursor.x = event.clientX;
      cursor.y = event.clientY;
      cursorRef.current?.style.setProperty("transform", `translate3d(${event.clientX}px, ${event.clientY}px, 0)`);
      cursorRef.current?.classList.add("is-visible");
      const target = event.target as HTMLElement;
      const view = Boolean(target.closest("[data-cursor='view']"));
      viewRef.current?.classList.toggle("is-visible", view);
      cursorRef.current?.classList.toggle("is-hover", !view && Boolean(target.closest("a, button, [role='button'], input, textarea")));
    };
    const onLeave = () => cursorRef.current?.classList.remove("is-visible");
    window.addEventListener("pointermove", onMove);
    document.documentElement.addEventListener("mouseleave", onLeave);

    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setMenuOpen(false);
      setContactOpen(false);
      setActiveProject(null);
      setActivePost(null);
    };
    window.addEventListener("keydown", onKey);

    const reveal = new IntersectionObserver(
      (entries) => entries.forEach((entry) => entry.isIntersecting && entry.target.classList.add("is-in")),
      { threshold: 0.25 },
    );
    document.querySelectorAll("[data-reveal]").forEach((element) => reveal.observe(element));

    return () => {
      cancelAnimationFrame(frame);
      stopMotion();
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("mouseleave", onLeave);
      window.removeEventListener("keydown", onKey);
      reveal.disconnect();
      lenis.destroy();
    };
  }, []);

  const overlayOpen = menuOpen || contactOpen || activeProject !== null || activePost !== null;
  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    if (overlayOpen || !started) lenis.stop();
    else lenis.start();
  }, [overlayOpen, started]);

  const project = activeProject === null ? null : PROJECTS[activeProject];
  const post = activePost === null ? null : JOURNAL[activePost];

  const enter = () => {
    setStarted(true);
    ambient.play();
    setSoundOn(true);
  };

  const toggleSound = () => {
    if (ambient.playing) ambient.pause();
    else ambient.play();
    setSoundOn(ambient.playing);
  };

  const openContact = () => {
    setContactStatus("idle");
    setContactOpen(true);
  };

  const goTo = (id: string) => {
    setMenuOpen(false);
    if (id === "contact") {
      openContact();
      return;
    }
    window.setTimeout(() => lenisRef.current?.scrollTo(`#${id}`, { duration: 1.8 }), 350);
  };

  // Messages are emailed through FormSubmit, with honeypot spam filtering, input limits, and a short cooldown.
  const submitContact = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    if (String(data.get("_honey") ?? "").trim()) {
      form.reset();
      setContactStatus("sent");
      return;
    }
    if (Date.now() - lastSentRef.current < 15000) {
      setContactStatus("error");
      return;
    }
    const name = String(data.get("name") ?? "").replace(/[\r\n]+/g, " ").trim().slice(0, 100);
    const phone = String(data.get("phone") ?? "").trim().slice(0, 25);
    const email = String(data.get("email") ?? "").trim().slice(0, 150);
    const message = String(data.get("message") ?? "").trim().slice(0, 2000);
    if (!name || !email || !message) {
      setContactStatus("error");
      return;
    }
    setContactStatus("sending");
    try {
      const response = await fetch(`https://formsubmit.co/ajax/${CONTACT_INBOX}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          name,
          phone,
          email,
          message,
          _honey: "",
          _subject: `Portfolio message from ${name}`,
          _template: "table",
          _captcha: "false",
        }),
      });
      const result = await response.json();
      if (!response.ok || String(result.success) !== "true") throw new Error(result.message);
      lastSentRef.current = Date.now();
      form.reset();
      setContactStatus("sent");
    } catch {
      setContactStatus("error");
    }
  };

  return (
    <div className={`experience ${started ? "is-started" : ""}`}>
      <Preloader onEnter={enter} />
      <Emblem3D started={started} />
      <div className="grain" aria-hidden="true" />
      <FluidCursor />
      <div ref={cursorRef} className="cursor" aria-hidden="true"><ArrowCursor /></div>
      <div ref={viewRef} className="view-follower" aria-hidden="true"><ThornRing /><span>View</span></div>

      {/* Fixed interface */}
      <a href="#home" className="logo" aria-label={`${NAME}, back to top`}>
        <span className="logo-card">
          <EmblemMark className="logo-face" />
          <EmblemMark className="logo-face logo-back" />
        </span>
      </a>
      <nav className="site-nav" aria-label="Primary">
        <ul>
          {NAV.map((item) => (
            <li key={item.id}>
              <button onClick={() => goTo(item.id)} aria-label={item.label}><span className="nav-chars"><Chars text={item.label} /></span></button>
              <Plus />
            </li>
          ))}
        </ul>
        <ul>
          {SOCIAL.map((item) => (
            <li key={item.label}>
              <a href={item.href} target="_blank" rel="noopener noreferrer" aria-label={item.label}><span className="nav-chars"><Chars text={item.label} /></span></a>
              <Plus />
            </li>
          ))}
        </ul>
      </nav>
      <button className="connect" onClick={openContact}>
        <span className="connect-icon"><img src={portrait} alt="" /></span>
        <span className="connect-text">
          <span className="connect-live">Available <i /></span>
          <span className="connect-cta">Let&apos;s Connect</span>
        </span>
      </button>
      <button className={`menu-toggle ${menuOpen ? "is-open" : ""}`} onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu" aria-expanded={menuOpen}>
        <span /><span />
      </button>
      <button
        className={`soundwave ${soundOn ? "is-on" : ""}`}
        onClick={toggleSound}
        aria-label={soundOn ? "Mute ambient sound" : "Play ambient sound"}
        title={soundOn ? "Mute ambient sound" : "Play ambient sound"}
      >
        <span className="soundwave-bars" aria-hidden="true">
          {Array.from({ length: 32 }, (_, index) => (
            <span key={index} style={{ animationDelay: `${(index * 97) % 900}ms`, height: `${30 + ((index * 37) % 70)}%` }} />
          ))}
        </span>
        <small className="soundwave-label">{soundOn ? "Sound" : "Muted"}</small>
      </button>
      <div className="ledger" aria-hidden="true">
        <Plus /><p><Chars text="Tension" /></p><Plus /><p><Chars text="Immersion" /></p><Plus /><p><Chars text="Impact" /></p><Plus />
      </div>

      {/* Menu */}
      <div className={`menu ${menuOpen ? "is-open" : ""}`} aria-hidden={!menuOpen}>
        <div className="menu-bars">{Array.from({ length: 5 }, (_, index) => <span key={index} style={{ transitionDelay: `${index * 60}ms` }} />)}</div>
        <div className="menu-links">
          {NAV.map((item, index) => (
            <button key={item.id} onClick={() => goTo(item.id)} style={{ transitionDelay: `${250 + index * 60}ms` }}>
              {item.label}
              <Plus />
            </button>
          ))}
        </div>
        <div className="menu-footer">
          <div><p>Location</p><span>Mumbai, India</span></div>
          <div><p>Social</p><span>{SOCIAL.map((s) => <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer">{s.label}</a>)}</span></div>
        </div>
      </div>

      {/* Shared backdrop for left-side drawers */}
      <div
        className={`panel-backdrop ${contactOpen || activeProject !== null ? "is-open" : ""}`}
        onClick={() => {
          setContactOpen(false);
          setActiveProject(null);
        }}
        aria-hidden="true"
      />

      {/* Case study panel */}
      <div className={`case-study ${project ? "is-open" : ""}`} role="dialog" aria-label={project ? `${project.name} case study` : undefined} aria-hidden={!project} data-lenis-prevent>
        {project && (
          <div className="case-inner" key={project.name}>
            <button className="panel-close" onClick={() => setActiveProject(null)} aria-label="Close case study"><Plus /></button>
            <img className="case-backdrop" src={project.image} alt="" />
            <div className="case-hero">
              <img src={project.image} alt={`${project.name} interface preview`} />
            </div>
            <div className="case-head">
              <p className="case-meta"><span>{project.type}</span><span>{project.date}</span></p>
              <h2>{project.name}</h2>
              <p className="case-overview">{project.overview}</p>
              <div className="case-tags">
                {project.tags.map((tag) => <span key={tag}>{tag}</span>)}
                {project.link && <a className="case-link" href={project.link} target="_blank" rel="noopener noreferrer">View on GitHub <Plus /></a>}
              </div>
            </div>
            <section className="case-specs">
              <h3>Project Scope</h3>
              <div className="case-spec-grid">
                {project.highlights.map((item) => (
                  <div className="case-spec" key={item.label}>
                    <span>{item.label}</span>
                    <strong>{item.value}</strong>
                  </div>
                ))}
              </div>
            </section>
            <section className="case-role">
              <h3>Contribution</h3>
              <ul>{project.roles.map((role, index) => <li key={role}><span>{String(index + 1).padStart(2, "0")}</span>{role}</li>)}</ul>
            </section>
            <button className="case-next" onClick={() => setActiveProject(((activeProject ?? 0) + 1) % PROJECTS.length)}>
              <span>Next project</span>
              <strong>{PROJECTS[((activeProject ?? 0) + 1) % PROJECTS.length].name}</strong>
            </button>
          </div>
        )}
      </div>

      {/* Journal article */}
      <div className={`article ${post ? "is-open" : ""}`} role="dialog" aria-label={post?.title} aria-hidden={!post} data-lenis-prevent>
        {post && (
          <div className="article-inner" key={post.title}>
            <button className="panel-close" onClick={() => setActivePost(null)} aria-label="Close article"><Plus /></button>
            <div className="article-content">
              <time>{post.date}</time>
              <h2>{post.title}</h2>
              {post.body.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
              <span className="article-author">{NAME}</span>
            </div>
            <div className="article-image"><img src={post.image} alt="" /></div>
          </div>
        )}
      </div>

      {/* Contact modal */}
      <div className={`contact-modal ${contactOpen ? "is-open" : ""}`} aria-hidden={!contactOpen} role="dialog" aria-label="Get in touch" data-lenis-prevent>
        <img src={portrait} alt="" className="contact-bg" />
        <button className="contact-close" onClick={() => setContactOpen(false)} aria-label="Close contact form">
          <Plus />
        </button>
        <h2>Get in <em>touch</em></h2>
        <form onSubmit={submitContact} onInput={() => contactStatus !== "idle" && setContactStatus("idle")}>
          <input className="contact-honey" name="_honey" type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" />
          <input name="name" placeholder="Your full name" maxLength={100} required />
          <input name="phone" type="tel" placeholder="Phone number (optional)" maxLength={25} />
          <input name="email" type="email" placeholder="Your email address" maxLength={150} required />
          <textarea name="message" placeholder="Tell me about the role or project..." maxLength={2000} required />
          <button type="submit" disabled={contactStatus === "sending"}>{contactStatus === "sending" ? "Sending…" : "Send Message"} <Plus /></button>
          <p className={`contact-status is-${contactStatus}`} role="status">
            {contactStatus === "sent" && "Thanks! Your message is on its way. I'll get back to you soon."}
            {contactStatus === "error" && "Couldn't send right now. Please try again in a moment."}
          </p>
        </form>
      </div>

      <main>
        {/* Hero */}
        <section id="home" className="hero">
          <i className="anchor" data-emblem="0,-0.28,0.28,0.14,0,0,0.88" data-emblem-mobile="0,-0.34,0.24,0.14,0,0,0.85" />
          <div className="hero-rail" aria-hidden="true">
            <div>
              <span>It Was Always Going to Be This Way.</span>
              <span>It Was Always Going to Be This Way.</span>
            </div>
          </div>
          <div className="hero-portrait">
            <img src={portrait} alt={`Portrait of ${NAME}`} />
          </div>
          <div className="hero-shade" aria-hidden="true" />
          <div className="hero-intro-wrap">
            <p className="hero-eyebrow"><span>{NAME}</span><i>·</i><span>Mumbai</span></p>
            <p className="hero-intro">
              Detail-oriented B.Sc. Information Technology student with hands-on QA experience. I design test cases, execute functional, regression, UI and cross-browser testing, and track defects through resolution.
            </p>
          </div>
          <div className="hero-roles">
            <span>Manual tester</span>
            <span>Aspiring QA engineer</span>
            <span>Frontend developer</span>
          </div>
          <h1 className="sr-only">{NAME}, manual tester, aspiring QA engineer and frontend developer</h1>
        </section>

        {/* About */}
        <section id="about" className="about">
          <i className="anchor" style={{ top: "12%" }} data-emblem="0,0.2,0.72,0.25,0.7,0.35,0" />
          <i className="anchor" style={{ top: "62%" }} data-emblem="-0.15,0.3,0.55,0.5,1.4,-0.6,0" />
          <div className="about-intro">
            <h2 className="feel-title">
              <span><Chars text="This will" /></span>
              <em><Chars text="Feel" /></em>
              <span><Chars text="Different" /></span>
            </h2>
          </div>
          <div className="about-copy-wrap">
            <p className="about-copy" data-words>
              <Words text={ABOUT_TEXT} />
            </p>
          </div>
        </section>

        {/* Facts */}
        <section className="facts">
          <div className="section-break-fire" aria-hidden="true"><img src={fireGif} alt="" /></div>
          <i className="anchor" style={{ top: "25%" }} data-emblem="0,0.24,0.45,0.12,0.18,0,0.85" />
          <i className="anchor" style={{ top: "80%" }} data-emblem="0,0.06,0.52,0.08,-0.18,0,0.75" />
          <div className="facts-inner">
            {FACTS.map((fact) => (
              <div className="fact" key={fact.value}>
                <strong aria-label={fact.value}><Chars text={fact.value} /></strong>
                <div>
                  <p className="fact-label"><Words text={fact.label} /></p>
                  <p><Words text={fact.text} /></p>
                </div>
              </div>
            ))}
          </div>
          <div className="section-break-fire-2" aria-hidden="true"><img src={fireGif} alt="" /></div>
        </section>

        {/* Services lead-in: the copy and oversized Legacy word hand off into the pinned skills scene. */}
        <div className="services-intro" aria-hidden="true">
          <div className="services-intro-inner">
            <p>Manual testing discipline paired with automated tooling and modern web stacks, enabling precise validation of application behaviour and data to deliver reliable, high-quality software.</p>
            <div className="services-intro-heading"><Chars text="Legacy" /></div>
          </div>
        </div>

        {/* Services, with the "fall" panel rising over it */}
        <section id="services" className="services">
          <i className="anchor" style={{ top: "8%" }} data-emblem="0,0.62,0.3,0,0,0,0" />
          <i className="anchor" style={{ top: "40%" }} data-emblem="0,0.82,0.16,0,0,0,0" />
          <div className="services-sticky">
            <Room />
            <div className="pictures-services" aria-hidden="true">
              {TILES.map((tile, index) => (
                <div className="uiux" key={index} style={{ left: tile.left, top: tile.top }}><img src={tile.image} alt="" /></div>
              ))}
            </div>
            <h2 className="services-word services-legacy" aria-label="Legacy"><Chars text="Legacy" /></h2>
            {SERVICES.map((service, index) => (
              <div className="service" key={service.word} data-i={index + 1}>
                <h3 className="services-word" aria-label={service.word}><Chars text={service.word} /></h3>
                <ul>{service.items.map((item) => <li key={item} aria-label={item}><Chars text={item} /></li>)}</ul>
              </div>
            ))}
            <div className="fall-panel">
              <div className="fall-sky" />
              <div className="fall-figures" aria-hidden="true">
                {FALLERS.map((item, index) => (
                  <span
                    key={index}
                    style={{ left: item.left, width: item.size, animationDuration: item.duration, animationDelay: item.delay, "--spin": item.spin } as React.CSSProperties}
                  >
                    <FallingFigure />
                  </span>
                ))}
              </div>
              <PaperTear />
              <PaperTear bottom />
              <div className="fall-copy">
                <h2><Words text="The fall was always" /> <em><Words text="part" /></em> <Words text="of the path." /></h2>
                <p><Words text="And from that point, everything began to rebuild with intention." /></p>
              </div>
            </div>
          </div>
        </section>

        {/* Work: pinned card carousel */}
        <section id="work" className="work" style={{ height: `${PROJECTS.length * 70}vh` }}>
          <i className="anchor" style={{ top: "2%" }} data-emblem="0,0.9,0.1,0,0,0,0" />
          <i className="anchor" style={{ top: "98%" }} data-emblem="0,-0.6,0.3,0,0,0,0" />
          <div className="work-stage">
            <img className="work-backdrop" src={PROJECTS[0].image} alt="" />
            <div className="work-copy" key={workIndex}>
              <div className="work-copy-title">
                <span className="work-kicker">{PROJECTS[Math.max(0, workIndex)].type}</span>
                <h2><Words text={PROJECTS[Math.max(0, workIndex)].name} step={0.035} /></h2>
              </div>
              <p><Words text={PROJECTS[Math.max(0, workIndex)].text} step={0.018} /></p>
            </div>
            <div className="work-progress" aria-hidden="true">
              <svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="35" /></svg>
              <span>01</span>
              <small>/ {String(PROJECTS.length).padStart(2, "0")}</small>
            </div>
            {PROJECTS.map((item, index) => (
              <button className="work-card" key={item.name} data-cursor="view" onClick={() => setActiveProject(index)} aria-label={`View ${item.name} case study`}>
                <img src={item.image} alt={`${item.name} project preview`} />
                <span className="work-card-badge">Case study ↗</span>
              </button>
            ))}
          </div>
        </section>

        {/* Process: steps float over a tall parallax portrait, like the reference "step-of-work" */}
        <section className="process">
          <i className="anchor" style={{ top: "4%" }} data-emblem="0,-0.4,0.5,0,0,0,0" />
          <i className="anchor" style={{ top: "40%" }} data-emblem="0,0.75,0.2,0,0.5,0,0" />
          <div className="process-media"><img className="process-image" src={portrait} alt={`${NAME} in red light`} /></div>
          <div className="process-heading" data-words>
            <h2><Words text="From the first requirement to the final sign-off every step is tested to deliver" /> <em><Words text="Reliable, High-Quality Software." /></em></h2>
          </div>
          <p className="process-para" data-words><Words text="Every release is approached with intention, not assumptions. Seeking a Manual Tester / QA Engineer role, comfortable with SQL, Python, and modern web stacks, enabling precise validation of application behaviour and data." /></p>
          <div className="process-steps">
            {PROCESS.map((step, index) => (
              <div className="process-step" key={step.title}>
                <span className="process-index">{String(index + 1).padStart(2, "0")}</span>
                <h3><Words text={step.title} /></h3>
                <p><Words text={step.text} /></p>
              </div>
            ))}
          </div>
        </section>

        {/* Journal: overlaps the bottom of the process image */}
        <section id="journal" className="journal">
          <i className="anchor" data-emblem="0,0.75,0.2,0,0.5,0,0" />
          <div className="journal-head">
            <h2 data-words><Words text="My" /> <em><Words text="Journey" /></em></h2>
            <p data-words><Words text="Work experience and education: a 3-month Manual Testing internship, two years of frontend development for the Dot Com Club, and a B.Sc. in Information Technology at Jai Hind College." /></p>
          </div>
          <div className="journal-grid">
            {JOURNAL.map((item, index) => (
              <button className="post" key={item.title} data-cursor="view" onClick={() => setActivePost(index)}>
                <span className="post-image"><img className={item.image === portrait ? "is-portrait" : ""} src={item.image} alt="" /></span>
                <h3>{item.title}</h3>
                <time>{item.date}</time>
                <span className="post-cta">Read story ↗</span>
              </button>
            ))}
          </div>
        </section>

        {/* Education: split curtain opens onto the milestone cards, then closes again */}
        <section className="awards">
          <i className="anchor" style={{ top: "96%" }} data-emblem="0,-0.5,0.3,0,0,0,0" />
          <div className="awards-sticky">
            <div className="awards-bg" aria-hidden="true" />
            <div className="terrain-wrap" aria-hidden="true"><Terrain /></div>
            <div className="awards-track">
              {AWARDS.map((award) => (
                <div className={`award ${award.tone}`} key={award.title}>
                  <b>PV.</b>
                  <h3>{award.title}<br />{award.date}<br /><strong>{award.badge}</strong></h3>
                  <p>{NAME}</p>
                  <small>{award.issuer}</small>
                </div>
              ))}
            </div>
            {["left", "right"].map((side) => (
              <div className={`split-panel split-${side}`} key={side} aria-hidden={side === "right"}>
                <p>University of Mumbai, Jai Hind College, and Kendriya Vidyalaya No. 2, Colaba. The milestones that shaped the path into quality assurance.</p>
                <div className="split-content">
                  <h2><em>Education</em> &amp;<br />Milestones</h2>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Ending */}
        <section id="contact" className="ending">
          <i className="anchor" style={{ top: "10%" }} data-emblem="0,-0.9,0.4,0,0,0,0" />
          <h2 aria-label="Every great story needs a powerful Ending."><Chars text="Every great story needs a powerful" /> <em><Chars text="Ending." /></em></h2>
          <button className="cta-ring" onClick={openContact}>
            <ThornRing />
            <span className="cta-label">Let&apos;s be <em>Creative</em></span>
          </button>
        </section>

        <footer className="footer">
          <i className="anchor" style={{ top: "60%" }} data-emblem="0,0,0.72,0.12,0,0,1" />
          <div className="footer-rail" aria-hidden="true">
            <div>
              <span>It Was Always Going to Be This Way.</span>
              <span>It Was Always Going to Be This Way.</span>
            </div>
          </div>
          <div className="footer-meta">
            <span>© 2026 {NAME} · Mumbai, India</span>
            <div className="footer-links">
              {SOCIAL.map((item) => (
                <a key={item.label} href={item.href} target="_blank" rel="noopener noreferrer">{item.label}</a>
              ))}
              <button type="button" onClick={() => lenisRef.current?.scrollTo("#home", { duration: 1.8 })}>Back to top ↑</button>
            </div>
          </div>
          <button type="button" className="footer-tab" onClick={openContact}>Open to QA roles</button>
        </footer>
      </main>
    </div>
  );
}
