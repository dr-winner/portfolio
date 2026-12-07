"use client";

import { useEffect, useState, useMemo, useCallback, useRef } from "react";
import Link from "next/link";
import type { AcademyChapter, AcademyLesson, LessonStep } from "@/content/academy-lessons";
import type { PracticeChallenge, CheatsheetSection, ThreatScenario } from "@/content/academy-member-material";
import { IsometricStage } from "./IsometricStage";
import { AcademyWaitlist } from "./AcademyWaitlist";
import { AcademyFaq } from "./AcademyFaq";
import { AcademyPractice } from "./AcademyPractice";
import { AcademyDesignLab } from "./AcademyDesignLab";
import { AcademyCheatsheets } from "./AcademyCheatsheets";
import { AcademyCommandPalette } from "./AcademyCommandPalette";
import { DtsIcon, DtsFolder } from "./AcademyIcons";

// ── Hud formatting utilities ────────────────────────────────────────────────
function formatHudLabel(label: string): string {
  const map: Record<string, string> = {
    "HOP TYPE": "HOP",
    "PROTOCOL / PORT": "PROTO",
    "IDENTITY AUTH": "AUTH",
    "INSPECTION GATE": "GATE",
    "PACKET STATE": "STATE",
    "NETWORK POSITION": "POS",
    "PACKET SIGNATURE": "SIG",
    "VPC EGRESS RULE": "EGRESS",
    "TRANSIT ROUTE": "ROUTE",
    "NETWORK LATENCY": "LATENCY",
    "ZERO TRUST STATE": "ZERO TRUST",
    "PERIMETER STATUS": "PERIMETER",
    "POLICY VIOLATIONS": "POLICY",
    "JWT ALGORITHM": "ALG",
    "SIGNATURE VALID": "SIG CHECK",
    "TENANT ID": "TENANT",
    "TOKEN EXPIRY": "EXPIRY",
    "REVOCATION CHECK": "REVOKE",
    "CRYPTO STRENGTH": "CRYPTO",
    "SIGNATURE STATUS": "STATUS",
    "ATTACK VECTOR": "VECTOR",
    "TOKEN TAMPERING": "TAMPER",
    "SIGNING METHOD": "SIGNING",
    "KEY PINNING": "PINNING",
    "CONFORMANCE TEST": "AUDIT",
    "SECURITY POSTURE": "POSTURE",
    "INPUT TYPE": "INPUT",
    "PARSER SINK": "PARSER",
    "PARSER CONTEXT": "CONTEXT",
    "EXECUTION IMPACT": "IMPACT",
    "CONTROL PLANE": "CONTROL",
    "AST STRUCTURE": "AST",
    "ATTACK SEVERITY": "SEVERITY",
    "SAST RULE": "SAST",
    "SECURITY GATE": "GATE",
    "AST INTEGRITY": "INTEGRITY",
    "INVARIANT STATUS": "INVARIANT",
    "TARGET URL": "TARGET",
    "DESTINATION IP": "DEST IP",
    "SUPPLIED URL": "URL",
    "SECURITY FILTER": "FILTER",
    "PROMPT INPUT": "PROMPT",
    "TOOL EXECUTION": "EXECUTION",
  };
  if (map[label]) return map[label];
  const firstWord = label.split(" ")[0];
  return firstWord.length <= 9 ? firstWord : firstWord.slice(0, 9);
}

function formatHudValue(val: string): string {
  const map: Record<string, string> = {
    "Encrypted Service Mesh": "Encrypted",
    "mTLS (SPIFFE/SPIRE X.509)": "SPIFFE Cert",
    "Signed Ed25519 JWT": "Ed25519",
    "Zero Trust Verified": "Verified",
    "Enforced Defense-in-Depth": "Enforced",
    "End-to-End Zero Trust": "Zero Trust",
    "100% Rejected (401)": "401 Reject",
    "Least-Privilege": "Scoped",
    "Lateral Movement Blocked": "Blocked",
    "Compliant (NIST 800-207)": "NIST Pass",
    "100% Blocked": "Blocked",
    "0.0 (Mitigated)": "0.0 / Safe",
    "NIST 800-207": "NIST Pass",
    "['RS256'] (Pinned)": "RS256 Pin",
    "Enforced via RSA Public Key": "Enforced",
    "Rejected (401 Invalid Signature)": "401 Reject",
    "Rejected (401 None Alg)": "401 Reject",
    "Cryptographically Verified": "Verified",
    "8 / 8 Vectors Passing": "8/8 Pass",
    "Deterministic State": "Valid",
    "Stateful Session Cookie": "Cookie",
    "Tampered Signature": "Tampered",
    "alg: none Bypass": "Exploited",
    "RS256 Enforced": "Enforced",
    "String Concatenation (+)": "Raw Concat",
    "Corrupted AST": "Corrupted",
    "8.6 HIGH": "8.6 High",
    "9.8 CRITICAL": "9.8 Crit",
    "Semgrep SAST Guard": "Semgrep",
    "Verified Clean": "Verified",
    "200 OK (LEAKED DATA)": "200 Leak",
    "403 Forbidden": "403 Block",
    "WHERE id = ? AND tenant_id = ?": "Scoped RLS",
    "Prepared Statements (Binary Wire Protocol)": "Prepared",
    "Treated as Literal String Data": "Literal",
    "Immutable & Pre-Compiled": "Immutable",
    "100% Parameterized Immunity": "Immune",
    "http://169.254.169.254/latest/meta-data/": "169.254...",
    "AWS Instance Metadata (Link-Local)": "AWS IMDS",
    "HTTP 200 OK (JSON Credentials)": "200 Stolen",
    "IMDSv2 (Session Token Required)": "IMDSv2",
    "SSRF Blocked at Network Boundary": "Blocked",
    "Strict CSP (nonce-based)": "Strict CSP",
    "Prompt Injection Thwarted": "Blocked",
    "Human Approval Required": "Human Gate",
    "Zero Unauthorized Execution": "Protected",
    "Deterministic AST Filter": "AST Gate",
  };
  if (map[val]) return map[val];
  if (val.length <= 14) return val;
  const prefix = val.split(/[(),]/)[0].trim();
  return prefix.length <= 13 ? prefix : prefix.slice(0, 12);
}

function stepTone(kindLabel: string): string {
  const lower = (kindLabel || "").toLowerCase();
  if (lower.includes("problem") || lower.includes("attack") || lower.includes("breach") || lower.includes("threat") || lower.includes("flaw")) return "red";
  if (lower.includes("solution") || lower.includes("mitigat") || lower.includes("defense") || lower.includes("hardened") || lower.includes("enforce")) return "green";
  if (lower.includes("technique") || lower.includes("boundary") || lower.includes("token") || lower.includes("ast")) return "blue";
  if (lower.includes("trade-off") || lower.includes("tradeoff") || lower.includes("limit")) return "amber";
  if (lower.includes("insight") || lower.includes("invariant") || lower.includes("key")) return "violet";
  if (lower.includes("recap") || lower.includes("summary") || lower.includes("audit")) return "ink";
  return "sand";
}

function getShortChapterTitle(chapterNumber: string, fullTitle: string): string {
  if (chapterNumber === "01") return "Foundations";
  if (chapterNumber === "02") return "AppSec Core";
  if (chapterNumber === "03") return "AI & LLM";
  return fullTitle.split("&")[0].trim();
}

const additionalCurriculumChapters = [
  { id: "chapter-4", number: "04", title: "Threat Modeling", lessonCount: 4, color: "orange" },
  { id: "chapter-5", number: "05", title: "Red Team & Pentest", lessonCount: 4, color: "blue" },
  { id: "chapter-6", number: "06", title: "Cloud Infrastructure", lessonCount: 4, color: "teal" },
  { id: "chapter-7", number: "07", title: "Defense Architecture", lessonCount: 3, color: "rose" },
  { id: "chapter-8", number: "08", title: "DevSecOps & CI/CD", lessonCount: 2, color: "olive" },
  { id: "chapter-9", number: "09", title: "Case Studies", lessonCount: 4, color: "slate" },
];

const studioTabs = [
  { key: "interactive", label: "Learn", icon: "book" },
  { key: "practice", label: "Practice", icon: "settings" },
  { key: "lab", label: "Design Lab", icon: "window" },
  { key: "cheatsheets", label: "Cheatsheets", icon: "sheets" },
  { key: "cohort", label: "Cohort 1", icon: "sparkles" },
] as const;

export function AcademyStudio({
  academyChapters, practiceChallenges, cheatsheetSections, threatScenarios,
}: {
  academyChapters: AcademyChapter[];
  practiceChallenges: PracticeChallenge[];
  cheatsheetSections: CheatsheetSection[];
  threatScenarios: ThreatScenario[];
}) {
  const [activeLessonId, setActiveLessonId] = useState<string>("lesson-1-1");
  const [activeStepIdx, setActiveStepIdx] = useState<number>(0);
  const [completedLessons, setCompletedLessons] = useState<Set<string>>(new Set());
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(false);
  const [zoomed, setZoomed] = useState(false);
  const [searchOpen, setSearchOpen] = useState<boolean>(false);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [activeTab, setActiveTab] = useState<"interactive" | "practice" | "lab" | "cheatsheets" | "cohort">("interactive");
  const [openChapters, setOpenChapters] = useState<Record<string, boolean>>({
    "chapter-1": true,
    "chapter-2": false,
    "chapter-3": false,
  });

  const guideContentRef = useRef<HTMLDivElement>(null);
  const studioRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLElement>(null);
  const expandRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLButtonElement>(null);

  // Sync theme
  useEffect(() => {
    try {
      const storedTheme = localStorage.getItem("sdt:theme");
      if (storedTheme === '"dark"') {
        document.documentElement.dataset.theme = "dark";
        setTheme("dark");
      } else {
        delete document.documentElement.dataset.theme;
        setTheme("light");
      }
    } catch {}

    const handleResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const layout = w >= 1200 && h >= 560 ? "desktop" : w >= 960 && h >= 600 ? "tablet" : "stack";
      document.documentElement.dataset.layout = layout;
      if (layout === "desktop") setSidebarOpen(false);
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
      delete document.documentElement.dataset.layout;
      delete document.documentElement.dataset.theme;
    };
  }, []);

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    if (next === "dark") {
      document.documentElement.dataset.theme = "dark";
      try { localStorage.setItem("sdt:theme", '"dark"'); } catch {}
    } else {
      delete document.documentElement.dataset.theme;
      try { localStorage.setItem("sdt:theme", '"light"'); } catch {}
    }
  };

  // Ensure guide content is scrolled to top on step change
  useEffect(() => {
    if (guideContentRef.current) {
      guideContentRef.current.scrollTop = 0;
    }
  }, [activeLessonId, activeStepIdx]);

  // Lessons Lookup
  const allLessons = useMemo<AcademyLesson[]>(
    () => academyChapters.flatMap((ch) => ch.lessons),
    [academyChapters]
  );

  const currentLesson: AcademyLesson = useMemo(() => {
    return allLessons.find((l) => l.id === activeLessonId) ?? allLessons[0];
  }, [allLessons, activeLessonId]);

  const currentStep: LessonStep = useMemo(() => {
    return currentLesson.steps[activeStepIdx] ?? currentLesson.steps[0];
  }, [currentLesson, activeStepIdx]);

  const currentLessonIndex = useMemo(() => {
    return allLessons.findIndex((l) => l.id === currentLesson.id);
  }, [allLessons, currentLesson.id]);

  const nextLesson = useMemo(() => {
    return allLessons[currentLessonIndex + 1] ?? null;
  }, [allLessons, currentLessonIndex]);

  const prevLesson = useMemo(() => {
    return allLessons[currentLessonIndex - 1] ?? null;
  }, [allLessons, currentLessonIndex]);

  // Step Navigation
  const goToNextStep = useCallback(() => {
    if (activeStepIdx < currentLesson.steps.length - 1) {
      setActiveStepIdx((s) => s + 1);
    } else {
      setCompletedLessons((prev) => new Set([...prev, currentLesson.id]));
      if (nextLesson) {
        setActiveLessonId(nextLesson.id);
        setOpenChapters((prev) => ({ ...prev, [nextLesson.chapterId]: true }));
        setActiveStepIdx(0);
      }
    }
  }, [activeStepIdx, currentLesson.steps.length, currentLesson.id, nextLesson]);

  const goToPrevStep = useCallback(() => {
    if (activeStepIdx > 0) {
      setActiveStepIdx((s) => s - 1);
    } else if (prevLesson) {
      setActiveLessonId(prevLesson.id);
      setOpenChapters((prev) => ({ ...prev, [prevLesson.chapterId]: true }));
      setActiveStepIdx(prevLesson.steps.length - 1);
    }
  }, [activeStepIdx, prevLesson]);

  const selectLesson = useCallback((lessonId: string, stepIdx = 0) => {
    const lesson = allLessons.find((candidate) => candidate.id === lessonId);
    if (!lesson) return;
    setOpenChapters((prev) => ({ ...prev, [lesson.chapterId]: true }));
    setActiveLessonId(lessonId);
    setActiveStepIdx(stepIdx);
    setActiveTab("interactive");
    if (window.innerWidth < 1200) {
      document.documentElement.classList.remove("is-drawer");
      setSidebarOpen(false);
    }
  }, [allLessons]);

  const toggleChapter = (chapterId: string) => {
    setOpenChapters((prev) => ({ ...prev, [chapterId]: !prev[chapterId] }));
  };

  const closeSidebar = useCallback(() => {
    setSidebarOpen(false);
    menuRef.current?.focus();
  }, []);

  const toggleSidebar = () => {
    if (sidebarOpen) {
      closeSidebar();
      return;
    }
    setActiveTab("interactive");
    setSidebarOpen(true);
  };

  useEffect(() => {
    const root = document.documentElement;
    if (!sidebarOpen) return;
    root.classList.add("is-drawer");
    const focusFrame = window.requestAnimationFrame(() =>
      studioRef.current?.querySelector<HTMLButtonElement>("#drawer-close")?.focus(),
    );
    return () => {
      window.cancelAnimationFrame(focusFrame);
      root.classList.remove("is-drawer");
    };
  }, [sidebarOpen]);

  const closeFullscreen = useCallback(() => {
    setIsFullscreen(false);
    expandRef.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    if (!isFullscreen) return;
    const root = document.documentElement;
    root.classList.add("has-full");
    expandRef.current?.focus({ preventScroll: true });
    return () => root.classList.remove("has-full");
  }, [isFullscreen]);

  const replayStep = useCallback(() => {
    setIsPaused(false);
    window.dispatchEvent(new Event("scale-replay-step"));
  }, []);

  const fitDiagram = useCallback(() => setZoomed(false), []);

  const selectStudioTab = (tab: (typeof studioTabs)[number]["key"]) => {
    setActiveTab(tab);
    if (sidebarOpen) closeSidebar();
  };

  const tabButtons = studioTabs.map(({ key, label, icon }) => (
    <button
      key={key}
      className={`nav__item ${activeTab === key ? "btn-pop is-active" : ""}`}
      type="button"
      aria-pressed={activeTab === key}
      onClick={() => selectStudioTab(key)}
    >
      <DtsIcon name={icon} size={17} />
      <span>{label}</span>
    </button>
  ));

  // Keyboard navigation matching Designed to Scale
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      const activeEl = document.activeElement;
      if (e.key === "Escape") {
        if (searchOpen) setSearchOpen(false);
        else if (isFullscreen) closeFullscreen();
        else if (sidebarOpen) closeSidebar();
        return;
      }

      if (isFullscreen && e.key === "Tab") {
        const buttons = stageRef.current?.querySelectorAll<HTMLButtonElement>(".stage__tools button:not(:disabled)");
        if (!buttons?.length) return;
        const first = buttons[0];
        const last = buttons[buttons.length - 1];
        if (!stageRef.current?.contains(activeEl) || (e.shiftKey && activeEl === first) || (!e.shiftKey && activeEl === last)) {
          e.preventDefault();
          (e.shiftKey ? last : first).focus();
        }
        return;
      }
      if (isFullscreen && (e.key === "ArrowRight" || e.key === "ArrowLeft")) return;
      if (activeEl instanceof HTMLInputElement || activeEl instanceof HTMLTextAreaElement || activeEl instanceof HTMLSelectElement || searchOpen) return;

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        if (!isFullscreen) {
          e.preventDefault();
          setSearchOpen(true);
        }
        return;
      }

      const studio = studioRef.current?.getBoundingClientRect();
      if (!isFullscreen && (!studio || studio.top > window.innerHeight * 0.38 || studio.bottom < 120)) return;
      if (activeTab !== "interactive") return;
      if (e.key === " " && (activeEl instanceof HTMLButtonElement || activeEl instanceof HTMLAnchorElement)) return;

      if (e.key === "ArrowRight") {
        e.preventDefault();
        goToNextStep();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        goToPrevStep();
      } else if (e.key === "r" || e.key === "R") {
        e.preventDefault();
        replayStep();
      } else if (e.key === " ") {
        e.preventDefault();
        setIsPaused((p) => !p);
      } else if (e.key === "0") {
        e.preventDefault();
        fitDiagram();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [goToNextStep, goToPrevStep, searchOpen, isFullscreen, sidebarOpen, activeTab, closeFullscreen, closeSidebar, fitDiagram, replayStep]);

  const isLastStep = activeStepIdx === currentLesson.steps.length - 1;
  const nextButtonLabel = isLastStep
    ? nextLesson
      ? `Next: ${nextLesson.title.split("&")[0].trim()}`
      : completedLessons.has(currentLesson.id) ? "Lesson completed" : "Finish lesson"
    : `Next: ${currentLesson.steps[activeStepIdx + 1]?.subtitle || "Continue"}`;

  return (
    <div className="window ac-workbench" ref={studioRef}>
      {/* Studio navigation */}
      <header className="topbar">
        <button
          className="menu-btn"
          id="menu-btn"
          type="button"
          aria-label="Open the course menu"
          aria-expanded={sidebarOpen}
          aria-controls="sidebar"
          onClick={toggleSidebar}
          ref={menuRef}
        >
          <DtsIcon name="menu" size={19} stroke={2.2} />
        </button>

        <Link className="brand" href="/academy/studio" aria-label="Security Design — member studio">
          <svg className="logo" width="30" height="30" viewBox="0 0 32 32" aria-hidden="true">
            <path d="M16 10.6V15.4M8.2 19.4V15.4H23.8V18.6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round"/>
            <rect x="9" y="2.4" width="14" height="8.6" rx="2.6" fill="#fcd4ad" stroke="currentColor" strokeWidth="1.8"/>
            <rect x="2" y="19.4" width="12.4" height="9" rx="2.6" fill="#a9c5e8" stroke="currentColor" strokeWidth="1.8"/>
            <path d="M18 20.4V27.2A5.8 2.2 0 0 0 29.6 27.2V20.4Z" fill="#cbbae6"/>
            <ellipse cx="23.8" cy="20.4" rx="5.8" ry="2.2" fill="#ece4f6"/>
            <path d="M18 20.4V27.2A5.8 2.2 0 0 0 29.6 27.2V20.4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/>
            <ellipse cx="23.8" cy="20.4" rx="5.8" ry="2.2" fill="none" stroke="currentColor" strokeWidth="1.8"/>
          </svg>
          <span className="brand__name">Security <span>Design</span></span>
        </Link>

        <nav className="nav" aria-label="Academy navigation">
          {tabButtons}
        </nav>

        <button
          className="search"
          id="search-open"
          type="button"
          aria-label="Search the course"
          onClick={() => setSearchOpen(true)}
        >
          <DtsIcon name="search" size={16} stroke={2} />
          <span className="search__hint">Search lessons & concepts…</span>
          <kbd>⌘K</kbd>
        </button>

        <button
          className="theme-btn"
          id="theme-btn"
          type="button"
          aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
          onClick={toggleTheme}
        >
          <DtsIcon name={theme === "dark" ? "sun" : "moon"} size={16} stroke={2} />
        </button>

        <Link
          className="credit"
          href="/academy"
          title="designed by @drWinner"
        >
          <span className="credit__x" aria-hidden="true">
            <svg width="13" height="13" viewBox="0 0 24 24"><path fill="currentColor" d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
          </span>
          <span className="credit__text">
            <small>designed by</small>
            <b><span>@drWinner</span></b>
          </span>
        </Link>
      </header>

      {/* ── BODY (3-COLUMN OR COMPONENT ROUTER) ── */}
      {activeTab === "practice" ? (
        <AcademyPractice practiceChallenges={practiceChallenges} onReturnToStudio={() => setActiveTab("interactive")} />
      ) : activeTab === "lab" ? (
        <AcademyDesignLab threatScenarios={threatScenarios} onReturnToStudio={() => setActiveTab("interactive")} />
      ) : activeTab === "cheatsheets" ? (
        <AcademyCheatsheets cheatsheetSections={cheatsheetSections} onReturnToStudio={() => setActiveTab("interactive")} />
      ) : activeTab === "cohort" ? (
        <div className="academy-cohort">
          <section className="card">
            <div className="academy-cohort__head">
              <div>
                <p className="ac-kicker"><span /> Cohort 1 mentorship</p>
                <h3>Application Security &amp; AI Defense</h3>
                <p>Direct 1-on-1 engineering mentorship, architecture reviews, and capstone labs.</p>
              </div>
              <button type="button" className="btn-ghost" onClick={() => setActiveTab("interactive")}>
                <DtsIcon name="arrowLeft" size={15} stroke={2.2} />Return to Studio
              </button>
            </div>
            <AcademyWaitlist />
            <div className="academy-cohort__faq">
              <h3>Frequently Asked Questions</h3>
              <AcademyFaq />
            </div>
          </section>
        </div>
      ) : (
        <div className="body">
          {/* ── LEFT COLUMN: SIDEBAR ── */}
          <aside className="sidebar" id="sidebar" aria-label="Course">
            <div className="tree-root">
              <DtsFolder color="sand" />
              <span>Course</span>
              <span className="tree-root__meta">{allLessons.length} lessons</span>
              <button
                className="drawer-close"
                id="drawer-close"
                type="button"
                aria-label="Close menu"
                onClick={() => {
                  closeSidebar();
                }}
              >
                <DtsIcon name="close" size={18} stroke={2.2} />
              </button>
            </div>

            <nav className="drawer-nav" aria-label="Academy tools">
              {tabButtons}
            </nav>
            <nav className="course" id="course">
              {academyChapters.map((chapter) => {
                const isOpen = openChapters[chapter.id] ?? false;
                const chapterDone = chapter.lessons.filter((l) => completedLessons.has(l.id)).length;
                const folderColor =
                  chapter.number === "01" ? "sand" : chapter.number === "02" ? "green" : "violet";

                return (
                  <section className={`mod${isOpen ? " is-open" : ""}`} key={chapter.id} data-mod={chapter.id}>
                    <button
                      className="mod__head"
                      type="button"
                      onClick={() => toggleChapter(chapter.id)}
                      aria-expanded={isOpen}
                    >
                      <DtsIcon
                        name="chevronRight"
                        size={15}
                        stroke={2.2}
                        className="mod__chev"
                      />
                      <DtsFolder color={folderColor} />
                      <span className="mod__title" title={chapter.title}>
                        {chapter.number}. {getShortChapterTitle(chapter.number, chapter.title)}
                      </span>
                      <span className="mod__count">
                        {chapterDone}/{chapter.lessons.length}
                      </span>
                    </button>

                    {isOpen && (
                      <div className="mod__body">
                        <div className="mod__clip">
                          <ul className="mod__lessons">
                            {chapter.lessons.map((lesson) => {
                              const isCurrent = lesson.id === activeLessonId;
                              const isDone = completedLessons.has(lesson.id);

                              return (
                                <li
                                  key={lesson.id}
                                  className={`lesson ${isCurrent ? "is-current font-bold" : ""}`}
                                  data-lesson={lesson.id}
                                >
                                  <button
                                    type="button"
                                    onClick={() => selectLesson(lesson.id)}
                                    style={{
                                      display: "flex",
                                      alignItems: "center",
                                      width: "100%",
                                      textAlign: "left",
                                      background: isCurrent ? "var(--a-13)" : "none",
                                      border: "none",
                                      padding: "4px 6px",
                                      borderRadius: "6px",
                                      cursor: "pointer",
                                    }}
                                  >
                                    <span className="lesson__markbox">
                                      {isDone ? (
                                        <DtsIcon
                                          name="circleCheck"
                                          size={16}
                                          stroke={2}
                                          className="lesson__mark lesson__mark--done"
                                        />
                                      ) : (
                                        <DtsIcon
                                          name="file"
                                          size={15}
                                          stroke={1.5}
                                          className="lesson__mark"
                                        />
                                      )}
                                    </span>
                                    <span
                                      className="lesson__title"
                                      title={lesson.title}
                                      style={{
                                        color: isCurrent ? "var(--ink)" : "var(--ink-2)",
                                        fontWeight: isCurrent ? 700 : 500,
                                      }}
                                    >
                                      {lesson.title.split("&")[0].trim()}
                                    </span>
                                  </button>
                                </li>
                              );
                            })}
                          </ul>
                        </div>
                      </div>
                    )}
                  </section>
                );
              })}

              {/* Additional Chapters from Roadmap */}
              {additionalCurriculumChapters.map((ch) => (
                <section className="mod" key={ch.id} data-mod={ch.id} style={{ opacity: 0.7 }}>
                  <div
                    className="mod__head"
                    style={{ cursor: "default", opacity: 0.8 }}
                  >
                    <DtsIcon name="chevronRight" size={15} stroke={2.2} className="mod__chev" />
                    <DtsFolder color={ch.color} />
                    <span className="mod__title" title={ch.title}>
                      {ch.number}. {ch.title}
                    </span>
                    <span className="mod__count">0/{ch.lessonCount}</span>
                  </div>
                </section>
              ))}
            </nav>

            <section className="card progress" id="progress">
              <div className="progress__head">
                <span className="eyebrow">Progress</span>
                <span className="progress__pct">
                  {Math.round((completedLessons.size / allLessons.length) * 100)}%
                </span>
              </div>
              <div className="bar">
                <span
                  style={{
                    width: `${(completedLessons.size / allLessons.length) * 100}%`,
                  }}
                />
              </div>
            </section>

            <div className="drawer-foot">
              <div className="lang__btn">
                <DtsIcon name="globe" size={16} stroke={2} />
                <span className="lang__code">English</span>
              </div>
              <Link className="credit" href="/academy">
                <span className="credit__x">
                  <svg width="13" height="13" viewBox="0 0 24 24"><path fill="currentColor" d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
                </span>
                <span className="credit__text">
                  <small>designed by</small>
                  <b><span>@drWinner</span></b>
                </span>
              </Link>
            </div>
          </aside>

          <div
            className="drawer-backdrop"
            id="drawer-backdrop"
            onClick={() => {
              closeSidebar();
            }}
          />

          {/* ── CENTER COLUMN: MAIN SHEET ── */}
          <section className="sheet" aria-labelledby="academy-current-lesson">
            <div className="lesson-head" id="head">
              <div className="crumb">
                {currentLesson.chapterNumber}. {currentLesson.chapterTitle} <span>/</span> {currentLesson.lessonNumber}
              </div>
              <div className="lesson-head__row">
                <h3 className="title" id="academy-current-lesson">{currentLesson.title}</h3>
                <div className="tags">
                  <span className="tag tag--sand">
                    <DtsIcon name="clock" size={13} stroke={2} />
                    {currentLesson.duration}
                  </span>
                  <span className="tag tag--mint">
                    <DtsIcon name="signal" size={13} stroke={2} />
                    {currentLesson.difficulty}
                  </span>
                  <span className="tag tag--violet">
                    <DtsIcon name="listOrdered" size={13} stroke={2} />
                    {currentLesson.steps.length} steps
                  </span>
                </div>
              </div>
              <p className="subtitle" title={currentLesson.subhead}>
                {currentLesson.subhead}
              </p>
            </div>

            {/* Stage Canvas Card */}
            <section
              ref={stageRef}
              className={`card stage${isFullscreen ? " is-full" : ""}`}
              role={isFullscreen ? "dialog" : undefined}
              aria-modal={isFullscreen ? true : undefined}
              aria-label="Lesson diagram"
            >
              {/* Floating HUD Chips */}
              <div className="stage__hud" id="hud">
                {currentStep.hudMetrics.map((metric, i) => {
                  const level =
                    metric.status === "danger"
                      ? "bad"
                      : metric.status === "warning"
                        ? "warn"
                        : metric.status === "success"
                          ? "good"
                          : "none";

                  return (
                    <div className="chip" key={i} data-k={metric.label} data-level={level}>
                      <span className="chip__label">{formatHudLabel(metric.label)}</span>
                      <span className="chip__value">{formatHudValue(metric.value)}</span>
                    </div>
                  );
                })}
              </div>

              {/* Stage Tools */}
              <div className="stage__tools">
                <button
                  className="tool tool--fit"
                  id="fit"
                  type="button"
                  title="Back to the whole diagram (0)"
                  onClick={fitDiagram}
                  aria-label="Fit whole diagram"
                  disabled={!zoomed}
                >
                  <DtsIcon name="zoomOut" size={15} stroke={2} />
                  <span>Fit</span>
                </button>
                <button
                  className="tool"
                  id="zoom"
                  type="button"
                  title="Zoom in on the center"
                  aria-label="Zoom in on the diagram"
                  onClick={() => setZoomed(true)}
                  disabled={zoomed}
                >
                  <DtsIcon name="zoomIn" size={15} stroke={2} />
                  <span>Zoom</span>
                </button>
                <button
                  className="tool"
                  id="replay"
                  type="button"
                  title="Replay this step (R)"
                  aria-label="Replay this step"
                  onClick={replayStep}
                >
                  <DtsIcon name="replay" size={15} stroke={2} />
                  <span>Replay</span>
                </button>
                <button
                  className={`tool ${isPaused ? "is-on" : ""}`}
                  id="pause"
                  type="button"
                  title={isPaused ? "Resume traffic (Space)" : "Pause traffic (Space)"}
                  aria-label={isPaused ? "Resume traffic" : "Pause traffic"}
                  onClick={() => setIsPaused((p) => !p)}
                >
                  <DtsIcon name={isPaused ? "play" : "pause"} size={15} stroke={2} />
                  <span>{isPaused ? "Play" : "Pause"}</span>
                </button>
                <button
                  className="tool tool--expand"
                  id="expand"
                  type="button"
                  title={isFullscreen ? "Exit full screen" : "Full screen"}
                  aria-label={isFullscreen ? "Exit full screen" : "Show the diagram full screen"}
                  aria-pressed={isFullscreen}
                  ref={expandRef}
                  onClick={() => isFullscreen ? closeFullscreen() : setIsFullscreen(true)}
                >
                  <DtsIcon name={isFullscreen ? "collapse" : "expand"} size={15} stroke={2} />
                </button>
              </div>

              {/* Interactive Stage Canvas */}
              <div className="stage__canvas" id="canvas">
                <IsometricStage
                  step={currentStep}
                  lesson={currentLesson}
                  isPaused={isPaused}
                  zoomed={zoomed}
                />
              </div>

              {/* Stage Legend */}
              <div className="stage__legend" id="legend">
                <span><i className="lg lg--req"></i>request</span>
                <span><i className="lg lg--res"></i>response</span>
                <span><i className="lg lg--slow"></i>threat / blocked</span>
              </div>
            </section>

            {/* Timeline Scrubber Card */}
            <section className="card timeline" id="timeline">
              <div className="timeline__head">
                <span className="eyebrow">In this lesson</span>
                <span className="timeline__count" id="tl-count">
                  Step {activeStepIdx + 1} of {currentLesson.steps.length}
                </span>
              </div>
              <div
                className="timeline__track"
                style={{ "--n": currentLesson.steps.length } as React.CSSProperties}
              >
                <div className="timeline__rail">
                  <span
                    style={{
                      width: `${
                        currentLesson.steps.length > 1
                          ? (activeStepIdx / (currentLesson.steps.length - 1)) * 100
                          : 0
                      }%`,
                    }}
                  />
                </div>
                <ol className="timeline__steps">
                  {currentLesson.steps.map((st, idx) => {
                    const isDone = idx < activeStepIdx;
                    const isCurrent = idx === activeStepIdx;

                    return (
                      <li
                        key={st.id}
                        className={`${isCurrent ? "is-current" : ""} ${isDone ? "is-done" : ""}`}
                      >
                        <button
                          type="button"
                          onClick={() => setActiveStepIdx(idx)}
                          title={st.title}
                        >
                          <span className={`timeline__dot chapter-dot--${stepTone(st.kindLabel)}`}>
                            {idx + 1}
                          </span>
                          <span className="timeline__label">{st.subtitle}</span>
                        </button>
                      </li>
                    );
                  })}
                </ol>
              </div>
            </section>
          </section>

          {/* ── RIGHT COLUMN: GUIDE & GOALS RAIL ── */}
          <aside className="rail">
            {/* Guide Card */}
            <section className="card guide" id="guide">
              <div className="guide__meta">
                <span className="eyebrow">
                  Step {activeStepIdx + 1} / {currentLesson.steps.length}
                </span>
                <div className="guide__meta-end">
                  <span className={`chapter chapter--${stepTone(currentStep.kindLabel)}`}>
                    {currentStep.kindLabel}
                  </span>
                </div>
              </div>

              <div className="guide__content" ref={guideContentRef}>
                <h3 className="guide__title">{currentStep.title}</h3>
                <div className="guide__body">
                  <p>{currentStep.explanation}</p>
                </div>

                {currentStep.callout && (
                  <div
                    className={`callout callout--${
                      currentStep.callout.title.toLowerCase().includes("warn")
                        ? "warn"
                        : currentStep.callout.title.toLowerCase().includes("tip")
                          ? "tip"
                          : "insight"
                    }`}
                  >
                    <div className="callout__icon">
                      <DtsIcon name="sparkles" size={16} stroke={2} />
                    </div>
                    <div>
                      <div className="callout__title">{currentStep.callout.title}</div>
                      <p>{currentStep.callout.text}</p>
                    </div>
                  </div>
                )}

                {currentStep.diff && currentStep.diff.length > 0 && (
                  <div className="changes">
                    <div className="eyebrow">What changed</div>
                    <ul>
                      {currentStep.diff.map((line, idx) => (
                        <li
                          key={idx}
                          className={`chg chg--${
                            line.type === "add" ? "add" : line.type === "remove" ? "del" : "mod"
                          }`}
                        >
                          <b>{line.type === "add" ? "+" : line.type === "remove" ? "−" : "~"}</b>
                          <span>{line.code}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              <div className="guide__nav">
                <button
                  className="btn-ghost"
                  id="back"
                  type="button"
                  onClick={goToPrevStep}
                  disabled={activeStepIdx === 0 && !prevLesson}
                >
                  <DtsIcon name="arrowLeft" size={15} stroke={2.2} />
                  Back
                </button>
                <button
                  className="btn-pop btn-next"
                  id="next"
                  type="button"
                  onClick={goToNextStep}
                  disabled={isLastStep && !nextLesson && completedLessons.has(currentLesson.id)}
                >
                  <span className="btn-next__label">{nextButtonLabel}</span>
                  <DtsIcon
                    name={isLastStep && !nextLesson ? "check" : "arrowRight"}
                    size={15}
                    stroke={2.2}
                  />
                </button>
              </div>

              <div className="guide__hint">
                <DtsIcon name="keyboard" size={14} stroke={1.8} />
                <span>
                  <kbd>←</kbd> <kbd>→</kbd> step · <kbd>R</kbd> replay · <kbd>Space</kbd> pause
                </span>
              </div>
            </section>

            {/* Goals Card */}
            <section className="card goals" id="goals">
              <div className="eyebrow">You’ll learn</div>
              <ul>
                {currentLesson.learningObjectives.map((obj, idx) => {
                  const isHit = activeStepIdx >= idx;
                  return (
                    <li key={idx} className={isHit ? "is-hit" : ""}>
                      <span className={`check ${isHit ? "is-on" : ""}`}>
                        <DtsIcon name="check" size={11} stroke={3} />
                      </span>
                      <span>{obj}</span>
                    </li>
                  );
                })}
              </ul>
            </section>
          </aside>
        </div>
      )}

      {/* ── COMMAND PALETTE SEARCH MODAL (⌘K) ── */}
      <AcademyCommandPalette
        academyChapters={academyChapters}
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelectLesson={selectLesson}
      />
    </div>
  );
}
