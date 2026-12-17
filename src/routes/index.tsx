import { createFileRoute } from "@tanstack/react-router";
import {
  Activity,
  ArrowDownRight,
  ArrowDownWideNarrow,
  ArrowLeftRight,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  AudioLines,
  BadgeCheck,
  Bell,
  Bluetooth,
  Bot,
  Brain,
  Building2,
  Check,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  ClipboardCheck,
  ClipboardList,
  Clock,
  Database,
  Droplet,
  Ellipsis,
  FileHeart,
  FileText,
  Gauge,
  Headset,
  HeartPulse,
  Hospital,
  LayoutDashboard,
  Menu,
  MessageSquare,
  PersonStanding,
  Receipt,
  Scale,
  Share2,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  TrendingUp,
  Users,
  Wind,
  Workflow,
  X,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { Fragment, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

import { LottiePlayer } from "@/components/lottie-player";
import { useHeaderTone, useRevealOnView, useScrollStory, useStoryMotion } from "@/hooks/use-scroll-story";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "HF Care — Intelligent care, connected" },
      {
        name: "description",
        content:
          "AI-powered care management platform for RPM, CCM, RTM, PCM, BHI and post-discharge care.",
      },
      { property: "og:title", content: "HF Care — Intelligent care, connected" },
      {
        property: "og:description",
        content:
          "AI-powered care management platform for RPM, CCM, RTM, PCM, BHI and post-discharge care.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const navLinks = [
  { label: "Platform", href: "#platform" },
  { label: "Solutions", href: "#programs" },
  { label: "AI", href: "#ai" },
  { label: "Integrations", href: "#integrations" },
  { label: "About", href: "#story" },
] as const;

// Every care program HF Care supports. `stage` is the showcase panel that demonstrates it.
const carePrograms = [
  { id: "rpm", short: "RPM", label: "Remote Patient Monitoring", copy: "Real-time vital sign monitoring.", fit: "Patients whose vital signs need tracking between visits", stage: "rpm", Icon: Activity },
  { id: "ccm", short: "CCM", label: "Chronic Care Management", copy: "Care coordination for patients with two or more chronic conditions.", fit: "Patients with two or more chronic conditions", stage: "ccm", Icon: ClipboardList },
  { id: "rtm", short: "RTM", label: "Remote Therapeutic Monitoring", copy: "Musculoskeletal and respiratory monitoring.", fit: "Patients in musculoskeletal or respiratory therapy", stage: "rpm", Icon: PersonStanding },
  { id: "pcm", short: "PCM", label: "Principal Care Management", copy: "Single high-risk condition management.", fit: "Patients with one high-risk condition", stage: "ccm", Icon: FileHeart },
  { id: "bhi", short: "BHI", label: "Behavioral Health Integration", copy: "Mental health integration.", fit: "Patients who need behavioral health in their care", stage: "ccm", Icon: Brain },
  { id: "pes", short: "PES", label: "PES / Post-Discharge", copy: "Physician Extender Service for post-discharge follow-up.", fit: "Patients recently discharged from hospital", stage: "pes", Icon: Stethoscope },
] as const;

type CareProgram = (typeof carePrograms)[number];

type CareProgramId = CareProgram["id"];

// The five Medicare programs (PES is an additional service).
const MEDICARE_IDS = ["rpm", "ccm", "rtm", "pcm", "bhi"] as const;
type MedicareId = (typeof MEDICARE_IDS)[number];
type MedicareProgram = Extract<CareProgram, { id: MedicareId }>;
const isMedicare = (id: string): id is MedicareId => (MEDICARE_IDS as readonly string[]).includes(id);
const medicarePrograms = carePrograms.filter((program): program is MedicareProgram => isMedicare(program.id));

// Expanding panels: the five Medicare programs plus PES (an additional service, labelled as such).
type PanelId = MedicareId | "pes";
type PanelProgram = Extract<CareProgram, { id: PanelId }>;
const panelPrograms = carePrograms.filter((program): program is PanelProgram => isMedicare(program.id) || program.id === "pes");

// What each program looks like inside HF Care (shown on its card).
const programCaps: Record<MedicareId, readonly string[]> = {
  rpm: ["Real-time reading charts", "Automatic out-of-range workflows", "AI-powered monitoring notes"],
  ccm: ["AI-powered care plans", "Real-time call transcription", "AI monitoring notes"],
  rtm: ["Therapy adherence tracking", "Patient check-ins", "Progress reporting"],
  pcm: ["Condition-focused care plan", "Management timeline", "Escalation when needed"],
  bhi: ["Integrated care plan goals", "Assessment progress over time", "Shared care-team view"],
};

// Demo data for the unified-platform overview.
const unifiedStats: Record<MedicareId, { count: string; share: number; tag: string }> = {
  rpm: { count: "1,120", share: 100, tag: "Vital signs" },
  ccm: { count: "742", share: 66, tag: "2+ chronic conditions" },
  rtm: { count: "214", share: 19, tag: "Therapy monitoring" },
  pcm: { count: "236", share: 21, tag: "High-risk condition" },
  bhi: { count: "174", share: 16, tag: "Behavioral health" },
};

// Showcase panels, one per program family.
const programs = [
  { id: "rpm", label: "Remote monitoring", short: "RPM" },
  { id: "ccm", label: "Chronic care", short: "CCM" },
  { id: "pes", label: "Post-discharge", short: "PES" },
] as const;

type ProgramId = (typeof programs)[number]["id"];

// Where in the pinned programs track (0→1) each program is fully built; tab clicks scroll here.
const PROGRAM_PIN: Record<ProgramId, number> = { rpm: 0.3, ccm: 0.64, pes: 0.97 };

function programAt(pin: number): ProgramId {
  if (pin < 0.395) return "rpm";
  if (pin < 0.725) return "ccm";
  return "pes";
}

type StyleVars = CSSProperties & Record<`--${string}`, string | number>;

/** Build step: the element assembles when its program's stage progress passes `value`. */
const at = (value: number): StyleVars => ({ "--at": value });
const idx = (value: number): StyleVars => ({ "--i": value });

// Connection hub nodes, placed on a 118px radius around the 260px orbit's centre.
const hubNodes = [
  { Icon: Activity, label: "RPM", x: 130, y: 12 },
  { Icon: ClipboardCheck, label: "CCM", x: 242, y: 94 },
  { Icon: Stethoscope, label: "PES", x: 199, y: 226 },
  { Icon: FileText, label: "Records", x: 61, y: 226 },
  { Icon: Bell, label: "Alerts", x: 18, y: 94 },
] as const;

const aiInputs = [
  { Icon: Activity, title: "Device readings", meta: "846 synced today" },
  { Icon: AudioLines, title: "Live call transcription", meta: "Calls transcribed in real time" },
  { Icon: ClipboardCheck, title: "Assessments", meta: "Transition & CCM forms" },
  { Icon: FileText, title: "Patient history", meta: "Plans, notes, medications" },
] as const;

const aiOutputs = [
  { Icon: ClipboardList, title: "AI care plans", meta: "Drafted for care team review", tone: "teal" },
  { Icon: FileText, title: "AI monitoring notes", meta: "RPM & CCM notes ready to sign", tone: "teal" },
  { Icon: ArrowDownWideNarrow, title: "Red / Yellow / Green prioritisation", meta: "12 patients need attention first", tone: "yellow" },
  { Icon: Bot, title: "Patient-specific AI bots", meta: "One assistant for every patient", tone: "navy" },
] as const;

// Vertical centres of the four AI cards inside the 400-unit wire canvas.
const AI_WIRE_Y = [83, 169, 255, 341] as const;

const howSteps = [
  {
    title: "Connect",
    copy: "Devices and records, linked in one place.",
    Icon: Bluetooth,
  },
  {
    title: "Monitor",
    copy: "Readings, calls, and assessments as they happen.",
    Icon: Activity,
  },
  {
    title: "Prioritise",
    copy: "Red / Yellow / Green shows who needs you first.",
    Icon: ArrowDownWideNarrow,
  },
  {
    title: "Act and report",
    copy: "Call, document, and report from one screen.",
    Icon: ClipboardCheck,
  },
] as const;

const organizations = [
  {
    id: "systems",
    Icon: Hospital,
    label: "Health systems",
    copy: "Run connected care programs across every campus and specialty from one view.",
    view: "Network overview",
    metrics: [
      { label: "Clinics live", value: "14" },
      { label: "Enrolled patients", value: "3,920" },
      { label: "Escalations today", value: "9" },
    ],
    photo: {
      url: "https://images.unsplash.com/photo-1777269749032-d8d458ae594d?auto=format&fit=crop&w=1200&q=80",
      alt: "Empty hospital corridor with patient seating",
      credit: "Tasha Kostyuk",
      creditUrl: "https://unsplash.com/@tashakostyuk?utm_source=hf_care&utm_medium=referral",
    },
  },
  {
    id: "practices",
    Icon: Stethoscope,
    label: "Physician practices",
    copy: "Add RPM and CCM to your practice without adding administrative work.",
    view: "Practice dashboard",
    metrics: [
      { label: "Providers", value: "6" },
      { label: "Enrolled patients", value: "640" },
      { label: "Reviews due", value: "11" },
    ],
    photo: {
      url: "https://images.unsplash.com/photo-1758691462878-6edc3d3da1be?auto=format&fit=crop&w=1200&q=80",
      alt: "Doctor consulting with a patient in a medical office",
      credit: "Vitaly Gariev",
      creditUrl: "https://unsplash.com/@silverkblack?utm_source=hf_care&utm_medium=referral",
    },
  },
  {
    id: "specialty",
    Icon: HeartPulse,
    label: "Specialty clinics",
    copy: "Follow high-risk patients closely between visits, with escalation paths built in.",
    view: "Cardiology program",
    metrics: [
      { label: "Heart failure patients", value: "286" },
      { label: "Weight alerts", value: "7" },
      { label: "Visits prepared", value: "18" },
    ],
    photo: {
      url: "https://images.unsplash.com/photo-1758691462413-b07dee2933fe?auto=format&fit=crop&w=1200&q=80",
      alt: "Doctor taking an elderly patient's blood pressure",
      credit: "Vitaly Gariev",
      creditUrl: "https://unsplash.com/@silverkblack?utm_source=hf_care&utm_medium=referral",
    },
  },
  {
    id: "teams",
    Icon: Users,
    label: "Care management teams",
    copy: "Give coordinators and nurses a shared worklist that tells them what to do next.",
    view: "Team worklist",
    metrics: [
      { label: "Calls today", value: "38" },
      { label: "Notes drafted", value: "24" },
      { label: "Time logged", value: "61 h" },
    ],
    photo: {
      url: "https://images.unsplash.com/photo-1758691463607-c1220b77aaaa?auto=format&fit=crop&w=1200&q=80",
      alt: "Care coordinator on the phone with a patient",
      credit: "Vitaly Gariev",
      creditUrl: "https://unsplash.com/@silverkblack?utm_source=hf_care&utm_medium=referral",
    },
  },
] as const;

type OrganizationId = (typeof organizations)[number]["id"];

const ehrGroups = [
  {
    title: "Health records",
    items: [{ name: "Epic" }, { name: "Oracle Cerner" }],
  },
  {
    title: "Devices & communications",
    items: [{ name: "Withings" }, { name: "Twilio" }, { name: "Email" }],
  },
] as const;

const integrationRows: { label: string; Icon: LucideIcon }[][] = [
  [
    { label: "Blood pressure cuffs", Icon: Gauge },
    { label: "Glucometers", Icon: Droplet },
    { label: "Weight scales", Icon: Scale },
    { label: "Pulse oximeters", Icon: HeartPulse },
  ],
  [
    { label: "Billing & claims", Icon: Receipt },
    { label: "FHIR R4 data exchange", Icon: Database },
  ],
];

const footerColumns: { title: string; links: { label: string; href?: string }[] }[] = [
  {
    title: "Solutions",
    links: carePrograms.map((program) => ({ label: program.label, href: "#find-program" })),
  },
  {
    title: "Platform",
    links: [
      { label: "Platform Overview", href: "#platform" },
      { label: "AI Capabilities", href: "#ai" },
      { label: "Integrations", href: "#integrations" },
      { label: "Security" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "#story" },
      { label: "FAQ" },
      { label: "Contact", href: "#request-demo" },
      { label: "Request a Demo", href: "#request-demo" },
    ],
  },
  {
    title: "Legal",
    links: [{ label: "Privacy Policy" }, { label: "Terms of Service" }, { label: "Cookie Policy" }],
  },
];

function Index() {
  const rootRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const programsRef = useRef<HTMLElement>(null);
  const [activeProgram, setActiveProgram] = useState<ProgramId>("rpm");
  const [menuOpen, setMenuOpen] = useState(false);
  const motion = useStoryMotion();

  useHeaderTone(headerRef);
  useRevealOnView(rootRef);
  const [openProgram, setOpenProgram] = useState<PanelId>("rpm");
  useScrollStory(rootRef, motion, (name, pin) => {
    if (name === "programs") setActiveProgram(programAt(pin));
    // Program panels open one by one as the pinned track scrolls past.
    if (name === "px-track") {
      const index = Math.min(panelPrograms.length - 1, Math.floor(pin * panelPrograms.length));
      setOpenProgram(panelPrograms[index]?.id ?? "rpm");
    }
  });

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const selectProgram = (id: ProgramId) => {
    const section = programsRef.current;
    if (motion && section) {
      // In the pinned showcase the scroll position is the source of truth: move to that stage.
      const top = section.getBoundingClientRect().top + window.scrollY;
      const range = section.offsetHeight - window.innerHeight;
      window.scrollTo({ top: top + range * PROGRAM_PIN[id], behavior: "smooth" });
      return;
    }
    setActiveProgram(id);
  };

  // From the header: jump to the programs showcase and open the chosen program.
  const goToProgram = (id: ProgramId) => {
    setMenuOpen(false);
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    if (motion) {
      selectProgram(id);
      return;
    }
    setActiveProgram(id);
    programsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  // Solutions menu: open the chosen program on the module board.
  const openSolution = (program: CareProgram) => {
    setMenuOpen(false);
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    scrollToStackCard(program.id);
  };

  // Open a program's panel. With motion on, the panels are a pinned scroll track, so scroll to the
  // middle of that program's stretch; otherwise open it directly.
  const scrollToStackCard = (id: PanelId) => {
    const track = document.getElementById("program-explorer");
    if (!motion || !track) {
      setOpenProgram(id);
      track?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    const index = Math.max(0, panelPrograms.findIndex((program) => program.id === id));
    const top = track.getBoundingClientRect().top + window.scrollY;
    const range = track.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + range * ((index + 0.5) / panelPrograms.length), behavior: "smooth" });
  };

  return (
    <main ref={rootRef} className={`hf-site${motion ? " is-motion" : ""}`}>
      <div ref={headerRef} className={`header-bar${menuOpen ? " menu-open" : ""}`} data-tone="light">
        <header className="site-header">
          <Wordmark />
          <nav className="main-nav" aria-label="Main navigation">
            {navLinks.map((link) =>
              link.label === "Solutions" ? (
                <div className="nav-dropdown" key={link.href}>
                  <button type="button" className="nav-dropdown-trigger" aria-haspopup="true" aria-controls="solutions-menu">
                    Solutions <ChevronDown size={15} />
                  </button>
                  <div className="nav-dropdown-panel" id="solutions-menu">
                    {carePrograms.map((solution) => (
                      <button type="button" key={solution.id} className="nav-solution" onClick={() => openSolution(solution)}>
                        <span className="nav-solution-badge">{solution.short}</span>
                        <span><b>{solution.label}</b><small>{solution.copy}</small></span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <a key={link.href} href={link.href}>{link.label}</a>
              ),
            )}
          </nav>
          <div className="header-actions">
            <a className="header-demo" href="#request-demo"><span className="header-demo-full">Request a Demo</span><span className="header-demo-short">Demo</span> <ArrowUpRight size={16} /></a>
            <button
              className="menu-toggle"
              type="button"
              aria-label={menuOpen ? "Close navigation" : "Open navigation"}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              onClick={() => setMenuOpen((open) => !open)}
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </header>
        <div className="mobile-menu" id="mobile-menu" aria-hidden={!menuOpen} inert={!menuOpen}>
          <nav aria-label="Mobile navigation">
            {navLinks.map((link, index) => (
              <div key={link.href} className="mobile-menu-item" style={idx(index)}>
                <a href={link.href} onClick={() => setMenuOpen(false)}>
                  <span>0{index + 1}</span>{link.label}<ArrowRight size={18} />
                </a>
                {link.label === "Solutions" && (
                  <div className="mobile-solutions">
                    {carePrograms.map((solution) => (
                      <button type="button" key={solution.id} onClick={() => openSolution(solution)}><b>{solution.short}</b>{solution.label}</button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </nav>
          <a className="button button-primary mobile-menu-cta" href="#request-demo" onClick={() => setMenuOpen(false)}>Request a Demo <ArrowRight size={16} /></a>
        </div>
      </div>
      <button className="menu-scrim" type="button" aria-hidden="true" tabIndex={-1} data-open={menuOpen} onClick={() => setMenuOpen(false)} />

      <div className="hero-shell" data-stick>
        <section className="hero-section" id="home">
          <div className="hero-orbit hero-orbit-one" aria-hidden="true" />
          <div className="hero-orbit hero-orbit-two" aria-hidden="true" />
          <div className="hero-copy">
            <div className="eyebrow"><span className="eyebrow-mark" /> THE CARE OPERATING LAYER</div>
            <h1 aria-label="Less time. More revenue. Better care.">
              <span className="hero-title-inner" aria-hidden="true">
                <AnimatedWords text="Less time. More revenue." start={0.05} step={0.045} />
                <br />
                <span className="hero-accent"><AnimatedWords text="Better care." start={0.24} step={0.045} /></span>
              </span>
            </h1>
            <p className="hero-lede">
              HF Care is an AI-powered platform for RPM, CCM, RTM, PCM, BHI and post-discharge care that helps your team manage more patients.
            </p>
            <div className="hero-actions">
              <a className="button button-primary" href="#request-demo">Request a Demo <ArrowRight size={16} /></a>
              <a className="button button-quiet" href="#programs">Explore the Platform <ArrowDownRight size={16} /></a>
            </div>
            <div className="hero-proof">
              <div className="proof-avatars" aria-hidden="true"><span>DR</span><span>RN</span><span>+2</span></div>
              <div><strong>Built around the care team</strong><small>One clearer view of every patient</small></div>
            </div>
          </div>

          <div className="hero-product-wrap" aria-label="Preview of the HF Care patient monitoring dashboard">
            <div className="product-backdrop" />
            <div className="hero-side-note note-top"><span className="note-dot" /> LIVE PATIENT SIGNALS <span>04:32 PM</span></div>
            <HeroDemo motion={motion} />
            <div className="floating-alert"><span className="alert-icon"><Bell size={15} /></span><div><strong>Reading needs review</strong><small>Jordan Lee · Blood pressure above range</small></div><span className="alert-time">now</span></div>
            <div className="hero-side-note note-bottom"><span className="ai-spark"><Zap size={13} /></span> SIGNAL TO ACTION <span>IN REAL TIME</span></div>
          </div>
          <a className="scroll-cue" href="#story"><span>SCROLL TO EXPLORE</span><span className="scroll-line" /></a>
        </section>
      </div>

      <section className="story-section" id="story" data-stick>
        <div className="story-intro">
          <div className="eyebrow eyebrow-light"><span className="eyebrow-mark" /> THE REALITY OF CARE TODAY</div>
          <h2>Healthcare teams<br />are <em>stretched thin.</em></h2>
          <p>Every care program runs into the same three walls. HF Care is built to remove them.</p>
          <a className="text-link text-link-light" href="#programs">See a different way <ArrowRight size={15} /></a>
        </div>
        <div className="problem-list">
          <article className="problem-item problem-documentation" data-scroll="problem">
            <div className="problem-index">01 <span>THE PAPER TRAIL</span></div>
            <div className="problem-copy"><h3>Documentation<br />takes over the day.</h3><p>Care teams spend hours on care plans and notes instead of on patients.</p></div>
            <div className="paper-stack" aria-hidden="true"><div className="paper paper-back"><i /><i /><i /></div><div className="paper paper-front"><span>CARE NOTE</span><b>Patient follow-up</b><i /><i /><i className="paper-short" /><div className="paper-sign"><span>Pending review</span><Ellipsis size={10} aria-hidden="true" /></div></div><span className="paper-cursor"><FileText size={13} /></span></div>
          </article>
          <article className="problem-item problem-staffing" data-scroll="problem">
            <div className="problem-index">02 <span>THE CAPACITY GAP</span></div>
            <div className="problem-copy"><h3>More patients.<br />Rising staff costs.</h3><p>Growing staffing costs make it hard to support more patients with the same team.</p></div>
            <div className="capacity-visual" aria-hidden="true"><div className="capacity-number">1<span>:</span>320</div><div className="capacity-caption">TEAM CAPACITY</div><div className="capacity-bars"><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /></div><span className="capacity-line" /></div>
          </article>
          <article className="problem-item problem-priority" data-scroll="problem">
            <div className="problem-index">03 <span>THE SIGNAL IN THE NOISE</span></div>
            <div className="problem-copy"><h3>Who needs help<br />right now?</h3><p>It’s hard to know which patient needs attention first when every patient looks equally urgent.</p></div>
            <div className="priority-visual" aria-hidden="true"><div className="priority-row priority-row-red"><i /> <span>Needs immediate follow-up</span><b>02</b></div><div className="priority-row priority-row-yellow"><i /> <span>Review today</span><b>08</b></div><div className="priority-row priority-row-green"><i /> <span>Stable and supported</span><b>84</b></div><div className="priority-sweep" /></div>
          </article>
        </div>
      </section>

      <ProgramsOverview motion={motion} open={openProgram} onOpen={motion ? scrollToStackCard : setOpenProgram} onPick={scrollToStackCard} />

      <section className="programs-section" id="programs" ref={programsRef} data-scroll="programs">
        <div className="programs-sticky">
          <div className="programs-heading">
            <div><div className="eyebrow"><span className="eyebrow-mark" /> ONE CONNECTED CARE MODEL</div><h2>See the platform<br /><span>in action.</span></h2></div>
            <p>Step inside three live workflows—RPM, CCM, and PES—from the first reading to the next care decision.</p>
          </div>
          <div className="program-selector" role="tablist" aria-label="Explore HF Care programs">
            {programs.map((program, index) => (
              <button
                key={program.id}
                id={`tab-${program.id}`}
                className={`program-tab${activeProgram === program.id ? " is-active" : ""}`}
                type="button"
                role="tab"
                aria-selected={activeProgram === program.id}
                aria-controls={`panel-${program.id}`}
                onClick={() => selectProgram(program.id)}
              >
                <span className="tab-index">0{index + 1}</span><span className="tab-title">{program.label}</span><span className="tab-short">{program.short}</span><ArrowUpRight size={15} />
              </button>
            ))}
          </div>
          <div className="program-rail" aria-hidden="true"><i /></div>
          <div className="program-preview">
            <RpmPreview active={activeProgram === "rpm"} />
            <CcmPreview active={activeProgram === "ccm"} />
            <PesPreview active={activeProgram === "pes"} />
          </div>
          <div className="program-footnote"><span><ShieldCheck size={15} /> Designed for connected care teams</span><a href="#platform">Explore the HF Care platform <ArrowRight size={14} /></a></div>
        </div>
      </section>

      <BillingSection />

      <section className="platform-track" id="platform" data-scroll="platform">
        <div className="platform-bridge">
          <div className="bridge-orbit" aria-hidden="true">
            <span /><span /><span />
            <svg className="hub-lines" viewBox="0 0 260 260">
              {hubNodes.map((node, index) => (
                <line key={node.label} x1="130" y1="130" x2={node.x} y2={node.y} pathLength={1} style={idx(index)} />
              ))}
            </svg>
            {hubNodes.map(({ Icon, label, x, y }, index) => (
              <i
                key={label}
                className="hub-node"
                style={{ left: `${(x / 260) * 100}%`, top: `${(y / 260) * 100}%`, "--i": index, "--dx": 130 - x, "--dy": 130 - y } as StyleVars}
              >
                <Icon size={13} />
                <small>{label}</small>
              </i>
            ))}
            <div><HeartPulse size={24} /></div>
            <i className="bridge-reveal" />
          </div>
          <div className="bridge-copy"><div className="eyebrow eyebrow-light"><span className="eyebrow-mark" /> ONE TEAM, ONE VIEW</div><h2>Care gets clearer<br />when everything<br /><em>connects.</em></h2><p>HF Care brings patient signals, team workflows, and the next best action into one shared view—so your people can focus on the people who need them.</p><a className="button button-outline" href="#request-demo">See HF Care in action <ArrowRight size={16} /></a></div>
          <div className="bridge-metrics"><div><span>01</span><strong>Unified patient records</strong><small>One patient story across programs</small></div><div><span>02</span><strong>Purpose-built workflows</strong><small>For every care team and clinic</small></div><div><span>03</span><strong>AI-assisted operations</strong><small>Less admin, more meaningful care</small></div></div>
        </div>
      </section>

      <AiSection />
      <ImpactSection />
      <HowSection />
      <OrganizationsSection />
      <IntegrationsSection />

      <section className="demo-placeholder" id="request-demo" data-scroll="cta">
        <div className="cta-panel">
          <div className="cta-copy">
            <div><div className="eyebrow eyebrow-light"><span className="eyebrow-mark" /> LET’S MAKE CARE WORK BETTER</div><h2>See how HF Care<br />can <span>help your team.</span></h2></div>
            <p>See how HF Care could support your care teams, programs, and patients.</p>
            <div className="demo-placeholder-note"><CircleHelp size={16} /><span>Demo request contact details will be added here.</span></div>
          </div>
          <div className="cta-visual" aria-hidden="true" inert>
            <DashboardPreview gradientId="cta-chart-fill" />
          </div>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}

/** Small inline arrow for metric changes: a real icon instead of a text arrow glyph, for consistent weight. */
const Up = () => <ArrowUp size={12} className="glyph-icon" aria-hidden="true" />;

/** Splits a line into words that each rise out of a mask, staggered from `start` seconds. */
function AnimatedWords({ text, start = 0, step = 0.08 }: { text: string; start?: number; step?: number }) {
  return (
    <>
      {text.split(" ").map((word, index) => (
        <Fragment key={`${word}-${index}`}>
          {index > 0 && " "}
          <span className="hw">
            <span style={{ "--d": `${(start + index * step).toFixed(2)}s` } as StyleVars}>{word}</span>
          </span>
        </Fragment>
      ))}
    </>
  );
}

function Wordmark({ className = "" }: { className?: string }) {
  return (
    <a className={`wordmark ${className}`} href="#top" aria-label="HF Care home">
      <span className="wordmark-symbol" aria-hidden="true">
        <span />
        <span />
        <span />
      </span>
      <span>hf<span className="wordmark-light">care</span></span>
    </a>
  );
}

function SectionIntro({ eyebrow, title, copy, light = false }: { eyebrow: string; title: ReactNode; copy: string; light?: boolean }) {
  return (
    <>
      <div className={`eyebrow${light ? " eyebrow-light" : ""}`}><span className="eyebrow-mark" /> {eyebrow}</div>
      <h2>{title}</h2>
      <p>{copy}</p>
    </>
  );
}

/* ----------------------------- AI capabilities ----------------------------- */

function AiSection() {
  return (
    <section className="ai-section" id="ai" data-scroll="ai">
      <div className="ai-intro">
        <SectionIntro
          eyebrow="AI CAPABILITIES"
          title={<>AI that helps your team, <span>with clinicians in control.</span></>}
          copy="Every signal in, the right action out—drafted by AI, reviewed by your team."
        />
      </div>
      <div className="ai-flow">
        <div className="ai-column ai-inputs">
          <span className="ai-column-label">SIGNALS IN</span>
          {aiInputs.map(({ Icon, title, meta }, index) => (
            <div className="ai-card" key={title} style={idx(index)}>
              <span className="ai-card-icon"><Icon size={18} /></span>
              <div><b>{title}</b><small>{meta}</small></div>
              <i className="ai-pulse" />
            </div>
          ))}
        </div>

        <div className="ai-core-wrap" aria-hidden="true">
          <svg className="ai-wires" viewBox="0 0 400 400" preserveAspectRatio="none">
            {AI_WIRE_Y.map((y, index) => (
              <path key={`in-${y}`} className="ai-wire wire-in" style={idx(index)} pathLength={1} d={`M0 ${y} C 90 ${y} 110 200 200 200`} />
            ))}
            {AI_WIRE_Y.map((y, index) => (
              <path key={`out-${y}`} className="ai-wire wire-out" style={idx(index)} pathLength={1} d={`M200 200 C 290 200 310 ${y} 400 ${y}`} />
            ))}
          </svg>
          <div className="ai-core">
            <span className="ai-ring ai-ring-1" />
            <span className="ai-ring ai-ring-2" />
            <span className="ai-ring ai-ring-3" />
            <div className="ai-core-center">
              <LottiePlayer src="/animations/ai-assistant.json" label="Animated HF Care AI assistant" className="ai-lottie" />
            </div>
          </div>
        </div>

        <div className="ai-column ai-outputs">
          <span className="ai-column-label">ACTIONS OUT</span>
          {aiOutputs.map(({ Icon, title, meta, tone }, index) => (
            <div className={`ai-card ai-card-${tone}`} key={title} style={idx(index)}>
              <span className="ai-card-icon"><Icon size={18} /></span>
              <div><b>{title}</b><small>{meta}</small></div>
              <ChevronRight size={16} />
            </div>
          ))}
        </div>
      </div>
      <div className="ai-footnote"><ShieldCheck size={18} /> AI output supports, and does not replace, clinical judgement. Your care team reviews every recommendation.</div>
    </section>
  );
}

/* ------------------------------ Programs overview ------------------------------ */

function ProgramsOverview({ motion, open, onOpen, onPick }: { motion: boolean; open: PanelId; onOpen: (id: PanelId) => void; onPick: (id: PanelId) => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const hoverTimer = useRef<number | undefined>(undefined);
  // A short delay so sweeping the pointer across panels doesn't flip through every one.
  const openOnHover = (id: PanelId) => {
    // With motion on, scroll position decides which panel is open.
    if (motion) return;
    window.clearTimeout(hoverTimer.current);
    hoverTimer.current = window.setTimeout(() => onOpen(id), 140);
  };
  const cancelHover = () => window.clearTimeout(hoverTimer.current);
  const showInExplorer = onPick;
  const closeCompare = () => dialogRef.current?.close();

  return (
    <section className="programs-hub" id="find-program">
      <div className="ph-intro" data-reveal>
        <div className="ph-intro-copy">
          <div className="eyebrow"><span className="eyebrow-mark" /> CARE MANAGEMENT PROGRAMS</div>
          <div className="ph-codes" aria-label="RPM, CCM, PCM, BHI, RTM">
            {["RPM", "CCM", "PCM", "BHI", "RTM"].map((code) => <span key={code}>{code}</span>)}
          </div>
          <p className="ph-kicker">Software for every care management program.</p>
          <h2>Five Medicare programs. <span>One unified platform.</span></h2>
          <p className="ph-tagline">Capture every billable minute today, <em>while building the outcomes value-based care rewards tomorrow.</em></p>
          <p className="ph-desc">One connected platform to manage care programs, coordinate patients, and support healthcare teams.</p>
          <div className="ph-actions">
            <button type="button" className="button button-primary" aria-haspopup="dialog" onClick={() => dialogRef.current?.showModal()}>Compare Programs <ArrowUpRight size={16} /></button>
            <a className="button button-quiet" href="#request-demo">Book a Demo <ArrowRight size={16} /></a>
          </div>
        </div>
        <UnifiedPlatformVisual onPick={showInExplorer} />
      </div>

      <div className="px-track" id="program-explorer" data-scroll="px-track">
      <div className="px-sticky">
      <div className="px-panels" data-reveal onMouseLeave={cancelHover}>
        {panelPrograms.map((program, index) => {
          const isOpen = program.id === open;
          return (
            <article key={program.id} id={`program-${program.id}`} className={`px-panel px-${program.id}${isOpen ? " is-open" : ""}`} onMouseEnter={() => openOnHover(program.id)}>
              <button
                type="button"
                className="pp-tab"
                aria-expanded={isOpen}
                aria-controls={`pp-body-${program.id}`}
                onClick={() => onOpen(program.id)}
                onFocus={() => { if (!motion) onOpen(program.id); }}
              >
                <span className="pp-index">{program.id === "pes" ? "+" : `0${index + 1}`}</span>
                <span className="pp-abbr">{program.short}</span>
                <span className="pp-name">{program.label}</span>
              </button>
              <div className="pp-body" id={`pp-body-${program.id}`} inert={!isOpen}>
                <div className="pp-head">
                  <span className="pp-chip">{program.short}</span>
                  <div>{program.id === "pes" && <span className="pp-kind">ADDITIONAL SERVICE</span>}<h3>{program.label}</h3><p>{program.copy}</p></div>
                  <a className="pp-cta" href="#request-demo">See in a demo <ArrowRight size={15} /></a>
                </div>
                <div className="pp-visual" aria-hidden="true">{isOpen && <ExplorerVisual key={program.id} id={program.id} />}</div>
              </div>
            </article>
          );
        })}
      </div>
      </div>
      </div>

      <dialog
        ref={dialogRef}
        className="compare-dialog"
        aria-labelledby="compare-title"
        onClick={(event) => {
          if (event.target === event.currentTarget) closeCompare();
        }}
      >
        <div className="cd-inner">
          <div className="cd-head">
            <div><div className="eyebrow"><span className="eyebrow-mark" /> COMPARE PROGRAMS</div><h3 id="compare-title">Five Medicare programs at a glance</h3></div>
            <button type="button" className="cd-close" aria-label="Close comparison" onClick={closeCompare}><X size={20} /></button>
          </div>
          <div className="cd-grid">
            {medicarePrograms.map((program) => (
              <div className={`cd-col px-${program.id}`} key={program.id}>
                <span className="cd-abbr">{program.short}</span>
                <b>{program.label}</b>
                <p>{program.copy}</p>
                <button type="button" className="cd-view" onClick={() => { closeCompare(); showInExplorer(program.id); }}>View program <ArrowRight size={14} /></button>
              </div>
            ))}
          </div>
          <p className="cd-note">PES is an additional service offered alongside these five programs.</p>
        </div>
      </dialog>
    </section>
  );
}

// Node centres inside the 560×460 unified-platform canvas, matching the .un-N positions.
const unifiedNodes = [
  { x: 86, y: 56 },
  { x: 485, y: 37 },
  { x: 496, y: 295 },
  { x: 310, y: 432 },
  { x: 75, y: 313 },
] as const;

function UnifiedPlatformVisual({ onPick }: { onPick: (id: MedicareId) => void }) {
  return (
    <div className="unified" role="group" aria-label="HF Care unified platform connecting five Medicare programs">
      <svg className="unified-lines" viewBox="0 0 560 460" preserveAspectRatio="none" aria-hidden="true">
        {unifiedNodes.map((node, index) => <path key={index} pathLength={1} d={`M280 230 L${node.x} ${node.y}`} />)}
      </svg>
      <div className="unified-dash" aria-hidden="true">
        <div className="ud-top"><span className="mini-mark">hf</span><b>Programs overview</b><span className="ud-live"><i /> Live</span></div>
        <div className="ud-total"><small>Enrolled patients</small><strong>2,486</strong><em><Up /> 6.4% this month</em></div>
        <div className="ud-bars">
          {medicarePrograms.map((program) => (
            <div key={program.id} className={`ud-bar px-${program.id}`}><span>{program.short}</span><i style={{ width: `${unifiedStats[program.id].share}%` }} /><b>{unifiedStats[program.id].count}</b></div>
          ))}
        </div>
      </div>
      {medicarePrograms.map((program, index) => (
        <button type="button" key={program.id} className={`unified-node un-${index + 1} px-${program.id}`} style={idx(index)} onClick={() => onPick(program.id)} aria-label={`Show ${program.label}`}>
          <b>{program.short}</b>
          <span>{unifiedStats[program.id].tag}</span>
        </button>
      ))}
    </div>
  );
}

function ExplorerVisual({ id }: { id: PanelId }) {
  switch (id) {
    case "pes":
      return (
        <div className="xv xv-pes">
          <div className="xv-card xv-assess">
            <div className="xv-row-head"><span className="form-avatar">RS</span><div><b>Rosa Sanchez</b><small>Discharged 2 days ago · Cardiology</small></div><em className="xv-pill xv-warn">Needs review</em></div>
            <span className="xv-label">AI decision layer</span>
            <div className="xv-triage">
              {([["Urgent", "red"], ["Review", "yellow"], ["Stable", "green"]] as const).map(([label, tone], index) => (
                <span key={label} className={`xv-tri xv-tri-${tone}${tone === "yellow" ? " is-current" : ""}`} style={idx(index)}><i /> {label}</span>
              ))}
            </div>
            <div className="xv-pathway"><HeartPulse size={18} /><div><b>Emergency pathway</b><small>Shortness of breath reported · nurse escalation</small></div></div>
          </div>
          <div className="xv-card xv-timeline">
            <span className="xv-label">Post-discharge journey</span>
            <ol>
              {[
                { title: "Discharge", meta: "Cardiology · Mar 12", date: "Done", state: "done" },
                { title: "Assessment", meta: "Transition assessment 4 / 4", date: "Done", state: "done" },
                { title: "Follow-up", meta: "Check-in call · day 2", date: "Today", state: "current" },
                { title: "Clinician summary", meta: "Pre-visit summary ready", date: "Next", state: "future" },
                { title: "Report sharing", meta: "Secure link to Dr. Patel", date: "Next", state: "future" },
              ].map((stage, index) => (
                <li key={stage.title} className={stage.state} style={idx(index)}><i /><div><b>{stage.title}</b><small>{stage.meta}</small></div><em>{stage.date}</em></li>
              ))}
            </ol>
          </div>
        </div>
      );
    case "rpm":
      return (
        <div className="xv xv-rpm">
          <div className="xv-card xv-device">
            <span className="xv-label"><Bluetooth size={14} /> Connected cuff</span>
            <div className="xv-cuff"><div className="xv-cuff-screen"><small>SYS / DIA</small><strong>158/96</strong><small>mmHg</small></div><i /></div>
            <div className="xv-sync"><span className="xv-dot" /> Synced 04:32 PM</div>
          </div>
          <div className="xv-card xv-reading">
            <div className="xv-row-head"><span className="avatar avatar-teal">JL</span><div><b>Jordan Lee</b><small>Hypertension · RPM</small></div><em className="xv-pill xv-warn">Above target</em></div>
            <div className="xv-big"><strong>158<span>/</span>96</strong><small>mmHg · just now</small></div>
            <svg className="xv-chart" viewBox="0 0 400 120" preserveAspectRatio="none">
              <rect className="xv-band" x="0" y="62" width="400" height="34" />
              <path className="xv-line xv-draw" pathLength={1} d="M0 86 C40 82 60 90 100 80 S160 70 200 74 S260 60 300 50 S360 36 398 28" />
            </svg>
            <div className="xv-axis"><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Today</span></div>
          </div>
          <div className="xv-toast"><span className="xv-toast-icon"><Bell size={16} /></span><div><b>Out-of-range reading</b><small>Care team notified · 2 min ago</small></div></div>
        </div>
      );
    case "ccm":
      return (
        <div className="xv xv-ccm">
          <div className="xv-card xv-plan">
            <div className="xv-row-head"><span className="board-avatar">MC</span><div><b>Margaret Chen</b><small>Care plan · CCM</small></div><em className="xv-pill xv-ai"><Sparkles size={13} /> AI drafted</em></div>
            <div className="xv-conditions"><span>Hypertension</span><span>Type 2 diabetes</span><span>COPD</span></div>
            <ol className="xv-goals">
              {[
                { title: "Blood pressure under 130/80", meta: "Daily readings", status: "On track", state: "done" },
                { title: "A1C below 7%", meta: "Lab due in 2 weeks", status: "In progress", state: "current" },
                { title: "Inhaler technique review", meta: "Next call Thursday", status: "Scheduled", state: "future" },
              ].map((goal, index) => (
                <li key={goal.title} className={goal.state} style={idx(index)}><i>{goal.state === "done" && <Check size={13} />}</i><div><b>{goal.title}</b><small>{goal.meta}</small></div><em>{goal.status}</em></li>
              ))}
            </ol>
          </div>
          <div className="xv-side">
            <div className="xv-card xv-note"><span className="xv-label"><Sparkles size={14} /> AI monitoring note</span><p>Adherence improved and no new symptoms. Continue the current plan and reassess Thursday.</p><em className="xv-pill xv-ok">Ready to sign</em></div>
            <div className="xv-card xv-team"><span className="xv-label"><Users size={14} /> Care coordination</span><div className="xv-avatars"><span>PCP</span><span>RN</span><span>RX</span></div><small>Primary care, nurse, and pharmacist aligned</small></div>
          </div>
        </div>
      );
    case "rtm":
      return (
        <div className="xv xv-rtm">
          <div className="xv-card xv-adherence">
            <div className="xv-row-head"><span className="avatar avatar-teal">DB</span><div><b>Daniel Brooks</b><small>Knee rehabilitation · RTM</small></div><em className="xv-pill xv-ok">5 / 7 days</em></div>
            <span className="xv-label">Exercise adherence · this week</span>
            <div className="xv-bars">
              {([["M", 100], ["T", 100], ["W", 80], ["T", 0], ["F", 100], ["S", 60], ["S", 0]] as const).map(([day, value], index) => (
                <div key={index} style={idx(index)}><i className={value === 0 ? "missed" : ""} style={{ height: `${Math.max(value, 8)}%` }} /><span>{day}</span></div>
              ))}
            </div>
          </div>
          <div className="xv-card xv-gauge">
            <span className="xv-label">Range of motion</span>
            <svg viewBox="0 0 200 112"><path className="xv-arc-bg" d="M20 100 A80 80 0 0 1 180 100" /><path className="xv-arc" pathLength={1} style={{ "--to": 0.72 } as StyleVars} d="M20 100 A80 80 0 0 1 180 100" /></svg>
            <strong>104°</strong><small>up from 72° at intake</small>
          </div>
          <div className="xv-card xv-resp">
            <span className="xv-label"><Wind size={14} /> Respiratory therapy · Ana Ruiz</span>
            <div className="xv-resp-row"><b>Peak flow</b><span className="xv-progress"><i style={{ width: "78%" }} /></span><em><Up /> 12%</em></div>
            <div className="xv-resp-row"><b>Breathing sessions</b><span className="xv-progress"><i style={{ width: "86%" }} /></span><em>6 / 7</em></div>
          </div>
        </div>
      );
    case "pcm":
      return (
        <div className="xv xv-pcm">
          <div className="xv-card xv-condition">
            <span className="xv-ring"><b>High</b><small>risk</small></span>
            <div><span className="xv-label">Principal condition</span><b className="xv-cond-name">Heart failure</b><small className="xv-muted">Rosa Sanchez · 68 · PCM</small></div>
            <div className="xv-vitals"><div><small>Weight</small><b>82.4 kg <em><Up /> 1.2</em></b></div><div><small>Next review</small><b>Friday</b></div></div>
          </div>
          <div className="xv-card xv-timeline">
            <span className="xv-label">Management timeline</span>
            <ol>
              {[
                { title: "Condition identified", meta: "Cardiology referral", date: "Mar 2", state: "done" },
                { title: "Care plan set", meta: "Weight, symptoms, medication", date: "Mar 4", state: "done" },
                { title: "Weekly review", meta: "Diuretic dose check", date: "Today", state: "current" },
                { title: "Escalation path", meta: "Ready if weight rises", date: "Standby", state: "future" },
              ].map((stage, index) => (
                <li key={stage.title} className={stage.state} style={idx(index)}><i /><div><b>{stage.title}</b><small>{stage.meta}</small></div><em>{stage.date}</em></li>
              ))}
            </ol>
          </div>
        </div>
      );
    case "bhi":
      return (
        <div className="xv xv-bhi">
          <div className="xv-card xv-progress-card">
            <div className="xv-row-head"><span className="avatar avatar-teal">AM</span><div><b>Alex Morgan</b><small>Behavioral health · BHI</small></div><em className="xv-pill xv-ok">Improving</em></div>
            <div className="xv-bhi-stat"><div><small>Assessment score</small><strong>16 <span><ArrowRight size={28} className="glyph-icon" aria-hidden="true" /></span> 8</strong></div><small>Last 8 weeks</small></div>
            <svg className="xv-chart" viewBox="0 0 400 130" preserveAspectRatio="none">
              <path className="xv-grid" d="M0 30H400M0 65H400M0 100H400" />
              <path className="xv-line xv-draw" pathLength={1} d="M2 22 L57 30 L114 44 L171 52 L228 70 L285 82 L342 96 L398 104" />
            </svg>
          </div>
          <div className="xv-side">
            <div className="xv-card xv-checkins"><span className="xv-label">Weekly check-ins</span><div className="xv-mood">{[2, 2, 3, 3, 4, 4, 5, 5].map((value, index) => <i key={index} style={{ ...idx(index), height: `${value * 18}%` }} />)}</div><small className="xv-muted">Self-reported wellbeing</small></div>
            <div className="xv-card xv-team"><span className="xv-label"><Brain size={14} /> Integrated care</span><div className="xv-avatars"><span>PCP</span><span>BH</span></div><small className="xv-muted">Goal added to the integrated care plan</small></div>
          </div>
        </div>
      );
  }
}

/* ------------------------------ Business impact ------------------------------ */

function ImpactSection() {
  return (
    <section className="impact-section" id="impact" data-scroll="impact">
      <div className="impact-heading">
        <div><div className="eyebrow"><span className="eyebrow-mark" /> BENEFITS</div><h2>Benefits your<br /><span>whole team feels.</span></h2></div>
        <p>Less admin. More care. More revenue.</p>
      </div>
      <div className="impact-bento">
        <article className="bento-tile bento-docs" style={idx(0)}>
          <div className="bento-copy"><span className="bento-kicker">NURSE EFFICIENCY</span><h3>Less time on care plans and notes.</h3></div>
          <div className="bento-ui docs-ui" aria-hidden="true">
            <div className="docs-ui-head"><span><Sparkles size={14} /> AI care plan · draft</span><b>Ready for review</b></div>
            <div className="docs-ui-body">
              <span className="docs-line" style={idx(0)} /><span className="docs-line" style={idx(1)} /><span className="docs-line docs-line-short" style={idx(2)} />
              <div className="docs-tags"><span>BP trend <Up /></span><span>Adherence improved</span><span>No new symptoms</span></div>
            </div>
            <div className="docs-ui-foot"><span><Clock size={14} /> Time logged automatically · 22 min</span><button type="button" tabIndex={-1}>Approve & sign <Check size={14} /></button></div>
          </div>
        </article>
        <article className="bento-tile bento-revenue" style={idx(1)}>
          <div className="bento-copy">
            <span className="bento-kicker">REVENUE &amp; CAPACITY</span>
            <h3>More revenue. Lower staffing cost.</h3>
            <ul className="revenue-ui" aria-label="Revenue workflow highlights">
              <li><BadgeCheck size={17} /> Billable time captured as you work</li>
              <li><BadgeCheck size={17} /> Expected codes surfaced for billers</li>
              <li><BadgeCheck size={17} /> More patients managed per program</li>
            </ul>
          </div>
          <div className="revenue-scale" aria-hidden="true">
            <div className="scale-ui">
              {[38, 46, 52, 61, 70, 82, 94].map((height, index) => <i key={height} style={{ height: `${height}%`, "--i": index } as StyleVars} />)}
            </div>
            <small className="scale-caption">Patients supported per staff member</small>
          </div>
        </article>
        <article className="bento-tile bento-frontdesk" style={idx(2)}>
          <div className="bento-copy"><span className="bento-kicker">FRONT DESK</span><h3>Front desk efficiency with AI.</h3>
            <div className="frontdesk-tags"><span><Headset size={15} /> Calls</span><span><MessageSquare size={15} /> Messages</span><span><FileText size={15} /> Documents</span></div>
          </div>
          <LottiePlayer src="/animations/front-desk-assistant.json" label="Animated front desk assistant handling calls and chats" className="frontdesk-lottie" />
        </article>
        <article className="bento-tile bento-personal" style={idx(3)} data-scroll="personal">
          <div className="bento-copy"><span className="bento-kicker">PERSONALISED AI</span><h3>Personalised AI for each patient.</h3></div>
          <div className="chat-ui" aria-label="Example conversation with a patient-specific AI assistant">
            <div className="chat-head"><span className="chat-bot"><Bot size={16} /></span><span><b>Jordan Lee · AI assistant</b><small>Hypertension · RPM</small></span></div>
            <p className="chat-msg chat-msg-bot">Systolic readings have been above target for 3 days. Suggest a medication review call?</p>
            <p className="chat-msg chat-msg-user">Yes—schedule it for tomorrow morning.</p>
            <p className="chat-msg chat-msg-bot">Call booked for 9:30 AM and added to the care plan.</p>
          </div>
        </article>
      </div>
    </section>
  );
}

/* ------------------------------ Billing dashboards ------------------------------ */

const billingRows = [
  { program: "RPM", code: "99457", label: "Monitoring management, 20 min", patients: 268, amount: "$13,668" },
  { program: "RTM", code: "98980", label: "Therapeutic monitoring, 20 min", patients: 74, amount: "$3,700" },
  { program: "CCM", code: "99490", label: "Care management, 20 min", patients: 241, amount: "$15,183" },
  { program: "PCM", code: "99424", label: "Principal care, 30 min", patients: 52, amount: "$4,160" },
  { program: "BHI", code: "99484", label: "Behavioral health, 20 min", patients: 47, amount: "$2,256" },
  { program: "PES", code: "99495", label: "Transitional care follow-up", patients: 38, amount: "$7,676" },
] as const;

function BillingSection() {
  return (
    <section className="billing-section" id="billing" data-scroll="billing">
      <div className="billing-stage">
        <div className="billing-window" aria-label="Example billing dashboard with demo data">
          <div className="billing-bar">
            <span className="mini-mark">hf</span><span>care <span className="dash-divider">/</span><b>Billing · May</b></span>
            <span className="billing-demo">Demo data</span>
          </div>
          <div className="billing-summary">
            <div><small>Expected billable codes</small><strong>720</strong></div>
            <div><small>Expected billing amount</small><strong>$46,643</strong></div>
            <div className="billing-ready"><small>Ready to bill</small><strong>92%</strong><span className="billing-meter"><i /></span></div>
          </div>
          <div className="billing-table" role="table" aria-label="Expected billable codes by program">
            <div className="billing-row billing-row-head" role="row"><span role="columnheader">Program</span><span role="columnheader">Code</span><span role="columnheader">Description</span><span role="columnheader">Patients</span><span role="columnheader">Expected</span></div>
            {billingRows.map((row, index) => (
              <div className="billing-row" role="row" key={row.code} style={idx(index)}>
                <span role="cell"><em className={`program-pill pill-${row.program.toLowerCase()}`}>{row.program}</em></span>
                <span role="cell"><b>{row.code}</b></span>
                <span role="cell">{row.label}</span>
                <span role="cell">{row.patients}</span>
                <span role="cell"><b>{row.amount}</b></span>
              </div>
            ))}
          </div>
        </div>
        <p className="billing-note">Expected codes and amounts are estimates; final billing and reimbursement depend on documentation and payer rules.</p>
      </div>
      <div className="billing-copy">
        <div className="eyebrow"><span className="eyebrow-mark" /> BILLING DASHBOARDS</div>
        <h2>Know what<br /><span>to bill.</span></h2>
        <p>HF Care billing dashboards show billers the expected billable codes and billing amounts, so they can prepare billing with less manual work.</p>
        <div className="billing-highlights">
          <div className="billing-card"><span><Receipt size={20} /></span><div><b>Expected billable codes</b><small>See which codes are expected to be billable.</small></div></div>
          <div className="billing-card"><span><TrendingUp size={20} /></span><div><b>Expected billing amount</b><small>See the estimated amount to be billed.</small></div></div>
        </div>
        <a className="text-link" href="#platform">Explore the platform <ArrowRight size={15} /></a>
      </div>
    </section>
  );
}

/* ------------------------------- How it works ------------------------------- */

function HowSection() {
  return (
    <section className="how-section" id="how" data-scroll="how">
      <div className="how-intro">
        <SectionIntro
          light
          eyebrow="HOW IT WORKS"
          title={<>From enrollment<br />to <em>outcome.</em></>}
          copy="Four steps from first reading to documented care."
        />
        <a className="button button-outline" href="#request-demo">Walk through it with us <ArrowRight size={16} /></a>
        <LottiePlayer src="/animations/remote-visit.json" label="Animated patient using a phone for a remote visit" className="how-lottie" />
      </div>
      <div className="how-track">
      <span className="how-line" aria-hidden="true"><i /></span>
      <ol className="how-steps">
        {howSteps.map(({ title, copy, Icon }, index) => (
          <li className="how-step" key={title} data-scroll="how-step">
            <span className="how-node"><Icon size={20} /></span>
            <div className="how-step-copy"><span className="how-step-index">STEP 0{index + 1}</span><h3>{title}</h3><p>{copy}</p></div>
            <HowStepVisual step={index} />
          </li>
        ))}
      </ol>
      </div>
    </section>
  );
}

function HowStepVisual({ step }: { step: number }) {
  if (step === 0) {
    return (
      <div className="how-ui" aria-hidden="true">
        <div className="how-ui-head">Paired devices · Jordan Lee</div>
        <div className="how-ui-row"><HeartPulse size={16} /> Blood pressure cuff <b className="ok"><Check size={13} /> Paired</b></div>
        <div className="how-ui-row"><Scale size={16} /> Weight scale <b className="ok"><Check size={13} /> Paired</b></div>
        <div className="how-ui-row"><Droplet size={16} /> Glucometer <b className="wait">Pairing…</b></div>
      </div>
    );
  }
  if (step === 1) {
    return (
      <div className="how-ui" aria-hidden="true">
        <div className="how-ui-head">Live feed · today</div>
        <div className="how-ui-row"><span className="feed-time">04:31</span> BP 158/96 mmHg <b className="warn">Above target</b></div>
        <div className="how-ui-row"><span className="feed-time">03:58</span> Weight 82.4 kg <b className="ok">Stable</b></div>
        <div className="how-ui-row"><span className="feed-time">03:12</span> Check-in call <b className="ok">Transcribed</b></div>
      </div>
    );
  }
  if (step === 2) {
    return (
      <div className="how-ui" aria-hidden="true">
        <div className="how-ui-head">AI triage · 94 patients</div>
        <div className="how-triage"><span className="t-red" style={{ flex: 2 }}>2</span><span className="t-yellow" style={{ flex: 8 }}>8</span><span className="t-green" style={{ flex: 84 }}>84 stable</span></div>
        <div className="how-ui-row"><Sparkles size={16} /> 3 notes drafted <b className="ok">Ready</b></div>
      </div>
    );
  }
  return (
    <div className="how-ui" aria-hidden="true">
      <div className="how-ui-head">Completed · Jordan Lee</div>
      <div className="how-ui-row"><Check size={16} /> Nurse call completed <b className="ok">04:52</b></div>
      <div className="how-ui-row"><FileText size={16} /> Note signed <b className="ok">Dr. Patel</b></div>
      <div className="how-ui-row"><Clock size={16} /> Time logged <b className="ok">18 min</b></div>
      <div className="how-ui-row"><TrendingUp size={16} /> Monitoring report <b className="ok">Generated</b></div>
    </div>
  );
}

/* ------------------------- Healthcare organizations ------------------------- */

function OrganizationsSection() {
  const [activeId, setActiveId] = useState<OrganizationId>("systems");
  const active = organizations.find((org) => org.id === activeId) ?? organizations[0];

  return (
    <section className="orgs-section" id="organizations" data-scroll="orgs" data-reveal>
      <div className="orgs-side">
        <div className="eyebrow"><span className="eyebrow-mark" /> BUILT FOR YOUR ORGANISATION</div>
        <h2>Built for your<br /><span>organisation.</span></h2>
        <ul className="orgs-pills">
          <li><LayoutDashboard size={17} /> User-specific dashboards</li>
          <li><Building2 size={17} /> Multi-clinic support</li>
          <li><Workflow size={17} /> Third-party integrations</li>
        </ul>
        <div className="orgs-list" role="tablist" aria-label="Organization types" aria-orientation="vertical">
          {organizations.map(({ id, Icon, label }) => (
            <button
              key={id}
              type="button"
              role="tab"
              id={`org-${id}`}
              aria-selected={id === activeId}
              aria-controls="org-panel"
              className={`org-option${id === activeId ? " is-active" : ""}`}
              onClick={() => setActiveId(id)}
            >
              <span className="org-icon"><Icon size={20} /></span>
              <span className="org-text"><b>{label}</b></span>
              <ArrowRight size={18} />
            </button>
          ))}
        </div>
      </div>
      <div className="orgs-stage">
        <div className="org-window" id="org-panel" role="tabpanel" aria-labelledby={`org-${active.id}`} key={active.id}>
          <div className="org-window-bar"><span className="mini-mark">hf</span><span>care <span className="dash-divider">/</span><b>{active.view}</b></span><span className="org-live"><i /> Live</span></div>
          <div className="org-metrics">
            {active.metrics.map((metric) => (
              <div key={metric.label}><small>{metric.label}</small><strong>{metric.value}</strong></div>
            ))}
          </div>
          <figure className="org-photo" data-scroll="org-photo">
            <img src={active.photo.url} alt={active.photo.alt} loading="lazy" />
            <figcaption>
              Photo by{" "}
              <a href={active.photo.creditUrl} target="_blank" rel="noopener noreferrer">{active.photo.credit}</a>
              {" "}on{" "}
              <a href="https://unsplash.com/?utm_source=hf_care&utm_medium=referral" target="_blank" rel="noopener noreferrer">Unsplash</a>
            </figcaption>
          </figure>
        </div>
        <div className="org-float" aria-hidden="true"><Building2 size={16} /> Configured for <b>{active.label.toLowerCase()}</b></div>
      </div>
    </section>
  );
}

/* -------------------------------- Integrations -------------------------------- */

function IntegrationsSection() {
  const [facility, practice] = ehrGroups;
  const strip = integrationRows.flat();

  return (
    <section className="integrations-section" id="integrations" data-scroll="integrations">
      <div className="integrations-heading">
        <div className="eyebrow eyebrow-light"><span className="eyebrow-mark" /> INTEGRATIONS</div>
        <h2>Connects with the <em>systems you use.</em></h2>
      </div>

      <div className="ecosystem">
        <div className="eco-side eco-left">
          <span className="eco-label">{facility.title}</span>
          {facility.items.map((item, index) => (
            <div className="eco-tile" key={item.name} style={idx(index)}><b>{item.name}</b><i aria-hidden="true" /></div>
          ))}
        </div>
        <div className="eco-hub">
          <div className="eco-hub-core">
            <LottiePlayer src="/animations/ehr-sync-loader.json" label="Animated data from many systems merging into one" className="eco-lottie" />
            <span>Connected systems</span>
          </div>
          <div className="ehr-sync" aria-label="Synced in both directions: demographics, vitals, clinical notes">
            <span>Demographics</span><ArrowLeftRight size={14} /><span>Vitals</span><ArrowLeftRight size={14} /><span>Clinical notes</span>
          </div>
        </div>
        <div className="eco-side eco-right">
          <span className="eco-label">{practice.title}</span>
          {practice.items.map((item, index) => (
            <div className="eco-tile" key={item.name} style={idx(index)}><i aria-hidden="true" /><b>{item.name}</b></div>
          ))}
        </div>
      </div>

      <div className="integrations-band" aria-label="Devices, labs, and tools">
        <div className="integration-row row-1">
          {[...strip, ...strip].map(({ label, Icon }, index) => (
            <span className="integration-tile" key={`${label}-${index}`} aria-hidden={index >= strip.length}>
              <span><Icon size={18} /></span>{label}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ----------------------------------- Footer ----------------------------------- */

function SiteFooter() {
  return (
    <footer className="site-footer" data-scroll="footer">
      <div className="footer-inner">
        <div className="footer-top">
          <div className="footer-brand">
            <Wordmark className="footer-wordmark" />
            <p>One intelligent platform for remote patient monitoring, chronic care management, and post-discharge support.</p>
            <a className="button footer-cta" href="#request-demo">Request a Demo <ArrowRight size={16} /></a>
          </div>
          <nav className="footer-columns" aria-label="Footer">
            {footerColumns.map((column) => (
              <div className="footer-column" key={column.title}>
                <span className="footer-title">{column.title}</span>
                {column.links.map((link) =>
                  link.href ? (
                    <a key={link.label} href={link.href}>{link.label}</a>
                  ) : (
                    <span key={link.label} className="footer-soon">{link.label} <em>Soon</em></span>
                  ),
                )}
              </div>
            ))}
          </nav>
        </div>
        <div className="footer-mark" aria-hidden="true"><span>hf<em>care</em></span></div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} HF Care. All rights reserved.</span>
          <span>Intelligent care, connected.</span>
          <a href="#top" className="back-to-top">Back to top <ArrowUpRight size={14} /></a>
        </div>
      </div>
    </footer>
  );
}

/* ------------------------------ Product previews ------------------------------ */

function DashboardPreview({ gradientId }: { gradientId: string }) {
  return (
    <div className="dashboard-window">
      <div className="dashboard-topbar">
        <div className="dash-brand"><span className="mini-mark">hf</span><span>care<span className="dash-divider">/</span><b>Overview</b></span></div>
        <div className="dash-top-actions"><span className="dash-date">Today, May 21</span><button aria-label="Notifications" className="icon-button"><Bell size={15} /><i /></button><span className="avatar avatar-navy">AM</span></div>
      </div>
      <div className="dashboard-content">
        <div className="dash-welcome"><div><span className="dash-kicker">WEDNESDAY, MAY 21</span><h2>Good afternoon, Alex</h2><p>Your care teams are in sync.</p></div><button className="clinic-filter">All clinics <ChevronRight size={13} /></button></div>
        <div className="dash-stats">
          <div className="dash-stat"><span>Active patients</span><strong>1,284</strong><small><b><Up /> 8.2%</b> this month</small><span className="sparkline sparkline-teal" /></div>
          <div className="dash-stat"><span>Readings today</span><strong>846</strong><small><b><Up /> 12.4%</b> vs. last week</small><span className="sparkline sparkline-blue" /></div>
          <div className="dash-stat"><span>Needs attention</span><strong>12</strong><small><i className="risk-dot risk-dot-yellow" /> 4 new alerts</small><span className="stat-ring"><span>94%</span></span></div>
        </div>
        <div className="dash-lower">
          <div className="monitoring-card">
            <div className="card-heading"><div><h3>Patient monitoring</h3><span>Daily reading activity</span></div><button className="more-button" aria-label="More monitoring options"><Ellipsis size={16} /></button></div>
            <div className="chart-legend"><span><i className="legend-dot legend-teal" /> Blood pressure</span><span><i className="legend-dot legend-pale" /> Glucose</span></div>
            <div className="chart-area">
              <div className="chart-y-labels"><span>180</span><span>140</span><span>100</span><span>60</span></div>
              <svg className="monitor-chart" viewBox="0 0 360 112" role="img" aria-label="Patient reading trend, steady overall with a recent increase">
                <defs><linearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="currentColor" stopOpacity=".15" /><stop offset="100%" stopColor="currentColor" stopOpacity="0" /></linearGradient></defs>
                <path className="chart-grid" d="M0 10H360M0 40H360M0 70H360M0 100H360" />
                <path className="chart-fill" style={{ fill: `url(#${gradientId})` }} d="M0 72 C18 66 22 76 40 65 S68 55 82 62 S105 45 122 51 S148 66 164 48 S190 44 206 52 S230 36 246 43 S270 58 286 36 S313 33 328 40 S347 23 360 27 L360 112 L0 112Z" />
                <path className="chart-line" d="M0 72 C18 66 22 76 40 65 S68 55 82 62 S105 45 122 51 S148 66 164 48 S190 44 206 52 S230 36 246 43 S270 58 286 36 S313 33 328 40 S347 23 360 27" />
                <circle className="chart-point" cx="328" cy="40" r="4" />
              </svg>
            </div>
            <div className="chart-x-labels"><span>8 am</span><span>10 am</span><span>12 pm</span><span>2 pm</span><span>4 pm</span></div>
          </div>
          <div className="dash-patient-card">
            <div className="card-heading"><div><h3>Priority patient</h3><span>Latest connected reading</span></div><span className="patient-status"><i className="risk-dot risk-dot-yellow" /> Attention</span></div>
            <div className="patient-summary"><span className="avatar avatar-teal">JL</span><div><strong>Jordan Lee</strong><small>Hypertension · RPM</small></div><button className="patient-more" aria-label="Patient options"><Ellipsis size={16} /></button></div>
            <div className="reading-box"><div><span>Blood pressure</span><small>Just now · Connected cuff</small></div><strong>158<span>/</span>96<small>mmHg</small></strong></div>
            <div className="patient-followup"><span className="followup-icon"><HeartPulse size={14} /></span><span>Care team notified</span><Check size={14} /></div>
          </div>
        </div>
      </div>
    </div>
  );
}

function HeroDemo({ motion }: { motion: boolean }) {
  if (!motion) {
    return (
      <div className="dashboard-window hero-demo-still">
        <img src="/demo/hero-demo-poster.jpg" alt="Live view of a patient's HF Care monitoring page" loading="eager" />
      </div>
    );
  }
  return (
    <div className="dashboard-window hero-demo-video">
      <video
        src="/demo/hero-demo.webm"
        poster="/demo/hero-demo-poster.jpg"
        aria-label="Live view of a patient's HF Care monitoring page"
        autoPlay
        loop
        muted
        playsInline
      />
    </div>
  );
}

function panelProps(id: ProgramId, active: boolean, layout: string) {
  return {
    id: `panel-${id}`,
    className: `program-panel panel-${id} ${layout}${active ? " is-active" : ""}`,
    role: "tabpanel",
    "aria-labelledby": `tab-${id}`,
    "aria-hidden": !active,
  } as const;
}

function RpmPreview({ active }: { active: boolean }) {
  return (
    <div {...panelProps("rpm", active, "rpm-layout")}>
      <div className="preview-copy">
        <div className="preview-label"><Activity size={14} /> REMOTE PATIENT MONITORING</div>
        <h3>From connected<br />device to <em>care-team action.</em></h3>
        <p>Readings flow in as they happen. HF Care helps your team see what changed, who needs attention, and what to do next.</p>
        <a className="learn-more" href="#request-demo" aria-label="Learn more about Remote Patient Monitoring">Learn more <ArrowRight size={15} /></a>
      </div>
      <div className="rpm-interface">
        <div className="interface-toolbar"><span className="toolbar-brand"><i /> DEVICE CONNECTION</span><span className="sync-status"><Bluetooth size={11} /> Last sync 04:32 PM · Battery 86%</span><span className="connection-state"><i /> Connected</span></div>
        <div className="device-stage">
          <div className="device-card device-bp sb sb-scale" style={at(0)}><div className="device-topline"><span><HeartPulse size={13} /> BLOOD PRESSURE</span><span className="device-signal"><i /><i /><i /></span></div><div className="bp-device"><div className="bp-screen"><span>SYS / DIA</span><strong className="sb" style={at(0.14)}>158<span>/</span>96</strong><small>mmHg</small></div><span className="bp-button" /></div><span className="device-caption">Connected cuff · just now</span></div>
          <div className="sync-path sb" style={at(0.2)}><span className="sync-dot dot-first" /><span className="sync-line" /><span className="sync-core"><Activity size={15} /></span><span className="sync-line" /><span className="sync-dot dot-last" /><small>SYNCED</small></div>
          <div className="device-card reading-result sb sb-right" style={at(0.32)}>
            <div className="result-topline"><span>Jordan Lee</span><span className="result-avatar">JL</span></div>
            <small>Blood pressure reading</small>
            <strong>158<span>/</span>96 <i>mmHg</i></strong>
            <div className="reading-range"><span>Target range</span><b>120 / 80</b></div>
            <div className="rpm-trend sb" style={at(0.48)}>
              <div><span>7-day systolic trend</span><b><Up /> 14</b></div>
              <svg viewBox="0 0 120 30" preserveAspectRatio="none" aria-hidden="true">
                <path className="trend-target" d="M0 21H120" />
                <path className="trend-line sb-draw" style={at(0.52)} pathLength={1} d="M0 24 C12 23 18 25 28 22 S46 20 56 18 S78 17 88 12 S108 8 120 4" />
              </svg>
            </div>
            <div className="out-of-range sb" style={at(0.66)}><span className="risk-dot risk-dot-yellow" /> Above target · review recommended</div>
          </div>
          <div className="rpm-toast sb" style={at(0.8)}><span className="toast-symbol"><Bell size={14} /></span><div><b>New reading flagged</b><small>Care team notified · 2 min ago</small></div><ArrowUpRight size={13} /></div>
        </div>
      </div>
    </div>
  );
}

function CcmPreview({ active }: { active: boolean }) {
  return (
    <div {...panelProps("ccm", active, "ccm-layout")}>
      <div className="ccm-board">
        <div className="ccm-board-head"><div><span className="board-kicker">PATIENT CARE PLAN</span><h4>Margaret Chen <span>· CCM</span></h4></div><span className="board-avatar">MC</span></div>
        <div className="care-plan-banner sb sb-scale" style={at(0.06)}><div className="plan-spark"><Sparkles size={14} /></div><div><b>AI care plan updated</b><small>Based on today’s assessment and recent progress</small></div><span className="plan-time">Just now</span></div>
        <div className="plan-columns">
          <div className="plan-timeline">
            <span className="timeline-line" />
            <div className="plan-step step-done sb sb-left" style={at(0.2)}><i><Check size={11} /></i><div><small>GOAL 01 · BLOOD PRESSURE</small><b>Build a consistent daily routine</b><span>Updated · 9:42 am</span></div></div>
            <div className="plan-step step-current sb sb-left" style={at(0.3)}><i><span /></i><div><small>GOAL 02 · MEDICATION</small><b>Review adherence at next call</b><span>AI suggested · awaiting care team</span></div></div>
            <div className="plan-step step-future sb sb-left" style={at(0.4)}><i /><div><small>FOLLOW-UP</small><b>Check in Thursday afternoon</b><span>Scheduled for care coordinator</span></div></div>
          </div>
          <div className="assessment-card sb sb-right" style={at(0.46)}><span className="assessment-heading">ASSESSMENT</span><div className="assessment-score"><strong>82</strong><span>/100</span></div><div className="score-track"><i className="sb-fill" style={at(0.56)} /></div><span className="assessment-state">On track</span><div className="assessment-rule" /><span className="assessment-small">Last reviewed</span><b className="assessment-date">Today, 9:38 AM</b></div>
        </div>
        <div className="ccm-progress sb" style={at(0.62)}>
          <span className="ccm-progress-label">PATIENT PROGRESS · MEDICATION ADHERENCE</span>
          <div className="ccm-progress-bars">{[["Wk 1", 58], ["Wk 2", 66], ["Wk 3", 74], ["Wk 4", 88]].map(([label, value]) => (<div key={label}><i style={{ width: `${value}%` }} /><span>{label}</span><b>{value}%</b></div>))}</div>
        </div>
        <div className="ai-note sb" style={at(0.74)}><div className="note-avatar"><Sparkles size={13} /></div><div><span>AI MONITORING NOTE <i>READY FOR REVIEW</i></span><p>Patient reports improved adherence and no new symptoms. Continue current plan and reassess at next scheduled call.</p></div><button aria-label="Review AI monitoring note"><ArrowUpRight size={15} /></button></div>
      </div>
      <div className="preview-copy ccm-copy"><div className="preview-label"><ClipboardCheck size={14} /> CHRONIC CARE MANAGEMENT</div><h3>Less note-taking.<br /><em>More continuity.</em></h3><p>Turn ongoing patient context into clear next steps. AI-assisted plans and notes keep care moving—with your team in control.</p><a className="learn-more" href="#request-demo" aria-label="Learn more about Chronic Care Management">Learn more <ArrowRight size={15} /></a></div>
    </div>
  );
}

function PesPreview({ active }: { active: boolean }) {
  return (
    <div {...panelProps("pes", active, "pes-layout")}>
      <div className="preview-copy pes-copy"><div className="preview-label"><Stethoscope size={14} /> PHYSICIAN EXTENDER SERVICE</div><h3>A safer transition<br />from <em>hospital to home.</em></h3><p>Support patients beyond discharge with structured assessments, timely escalation, and a more complete picture before the next visit.</p><a className="learn-more" href="#request-demo" aria-label="Learn more about PES / Post-Discharge">Learn more <ArrowRight size={15} /></a></div>
      <div className="pes-workflow">
        <div className="workflow-head"><div><span className="board-kicker">POST-DISCHARGE WORKFLOW</span><h4>Patient check-in <span>· Today, 10:15 AM</span></h4></div><span className="workflow-complete sb" style={at(0.84)}><Check size={12} /> ASSESSMENT COMPLETE</span></div>
        <div className="workflow-body">
          <div className="assessment-form sb sb-left" style={at(0.04)}><div className="form-head"><span>TRANSITION ASSESSMENT</span><span>04 / 04</span></div><div className="form-patient"><span className="form-avatar">RS</span><div><b>Rosa Sanchez</b><small>Discharged 2 days ago · Cardiology</small></div></div><div className="form-question sb" style={at(0.16)}><span>How are you feeling since returning home?</span><div className="form-answer">A little more short of breath today <Check size={13} /></div></div><div className="form-question sb" style={at(0.26)}><span>Have you picked up your prescriptions?</span><div className="form-answer">Yes, all medications collected <Check size={13} /></div></div><div className="form-footer"><span><Sparkles size={12} /> Call transcript summarized</span><span>Review answers <ArrowRight size={12} /></span></div></div>
          <div className="decision-column">
            <div className="triage-card sb sb-right" style={at(0.36)}><span className="triage-kicker">CARE PRIORITY</span><div className="triage-status"><span className="risk-pill risk-pill-yellow"><i /> Needs review</span><small>Based on assessment + symptoms</small></div><div className="triage-states"><div className="sb sb-scale" style={at(0.44)}><i className="risk-dot risk-dot-red" /><span>Urgent</span></div><div className="is-current sb sb-scale" style={at(0.5)}><i className="risk-dot risk-dot-yellow" /><span>Review</span></div><div className="sb sb-scale" style={at(0.56)}><i className="risk-dot risk-dot-green" /><span>Stable</span></div></div></div>
            <div className="pathway-card sb-grow" style={at(0.62)}><div className="pathway-icon"><HeartPulse size={15} /></div><div><span>NEXT STEP</span><b>Escalate to nurse</b><small>Shortness of breath reported</small></div><ArrowUpRight size={14} /></div>
            <div className="summary-card sb" style={at(0.72)}><div><FileText size={14} /><b>Pre-visit summary</b></div><small>Assessment · medication · follow-up</small><button type="button">Share report <ArrowRight size={12} /></button></div>
          </div>
        </div>
        <div className="share-sheet sb sb-scale" style={at(0.86)}>
          <div className="share-head"><Share2 size={12} /> Share pre-visit report</div>
          <div className="share-row"><span className="share-avatar">AP</span><span><b>Dr. Amira Patel</b><small>Cardiology · visit Fri 9:00 AM</small></span><Check size={13} /></div>
          <div className="share-row"><span className="share-avatar share-avatar-teal">CC</span><span><b>Care coordinator</b><small>Post-discharge team</small></span><Check size={13} /></div>
          <div className="share-foot"><span><ShieldCheck size={11} /> Secure link</span><b>Send report</b></div>
        </div>
        <div className="workflow-progress"><span>CARE PATHWAY</span><div><i className="progress-done" /><i className="progress-done" /><i className="progress-active" /><i /></div><span>3 of 4 steps complete</span></div>
      </div>
    </div>
  );
}
