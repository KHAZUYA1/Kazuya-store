import React, { useEffect, useState, useRef, useCallback, lazy, Suspense } from "react";
import { useLanguage } from "../context/LanguageContext";
import { useTheme } from "../context/ThemeContext";
import { fetchHeroSectionsDoc, getDb } from "../lib/firebase";

const GerbangDigitalComplete = lazy(() => import("./GerbangDigitalComplete"));

const PRIMARY_HERO_PORTRAIT = "/images/kaka.webp";
const FALLBACK_HERO_PORTRAIT = "/images/hero-branding-30yo.png";

interface HeroData {
  youtubeUrl: string;
  videoOrientation?: "landscape" | "portrait";
  heroMediaType?: "video" | "image";
  heroImageUrl?: string;
  heroPortraitUrl?: string;
  carouselImages: { image: string; title: string }[];
}

interface OrbitNode {
  id: string;
  code: string;
  labelId: string;
  labelEn: string;
  descId: string;
  descEn: string;
  phaseOffset: number;
  speedWeight: number;
  accent: string;
  flightSeedX: number;
  flightSeedY: number;
  radiusScale: number;
  handSide: "left" | "right";
}

const ORBIT_NODES: OrbitNode[] = [
  {
    id: "research",
    code: "01",
    labelId: "AI Riset",
    labelEn: "AI Research",
    descId: "Saring kebutuhan & batas privasi.",
    descEn: "Validate scope & privacy first.",
    phaseOffset: 0,
    speedWeight: 1.04,
    accent: "from-cyan-400/20 via-transparent to-emerald-500/12",
    flightSeedX: 1.18,
    flightSeedY: 0.72,
    radiusScale: 1.14,
    handSide: "right",
  },
  {
    id: "audit",
    code: "02",
    labelId: "Audit Aset",
    labelEn: "Asset Audit",
    descId: "API key & repo tetap di tanganmu.",
    descEn: "Keep API keys & repos yours.",
    phaseOffset: 1 / 6,
    speedWeight: 0.94,
    accent: "from-emerald-400/20 via-transparent to-cyan-500/12",
    flightSeedX: 1.42,
    flightSeedY: 1.08,
    radiusScale: 1.24,
    handSide: "left",
  },
  {
    id: "fullstack",
    code: "03",
    labelId: "Fullstack Web",
    labelEn: "Fullstack Web",
    descId: "Struktur React & routing rapi.",
    descEn: "Clean React & routing base.",
    phaseOffset: 2 / 6,
    speedWeight: 1.15,
    accent: "from-sky-400/20 via-transparent to-teal-500/12",
    flightSeedX: 2.05,
    flightSeedY: 0.95,
    radiusScale: 1.06,
    handSide: "right",
  },
  {
    id: "automation",
    code: "04",
    labelId: "Otomasi Aman",
    labelEn: "Safe Automation",
    descId: "Workflow dengan cek manusia.",
    descEn: "Workflows with human checks.",
    phaseOffset: 3 / 6,
    speedWeight: 0.9,
    accent: "from-teal-400/20 via-transparent to-emerald-500/12",
    flightSeedX: 1.65,
    flightSeedY: 1.38,
    radiusScale: 1.28,
    handSide: "left",
  },
  {
    id: "smart-assist",
    code: "05",
    labelId: "Smart-Assist AI",
    labelEn: "Smart-Assist AI",
    descId: "Validasi konsep anti copy-paste.",
    descEn: "Interactive concept checks.",
    phaseOffset: 4 / 6,
    speedWeight: 1.11,
    accent: "from-cyan-300/24 via-transparent to-emerald-400/14",
    flightSeedX: 2.4,
    flightSeedY: 0.84,
    radiusScale: 1.18,
    handSide: "right",
  },
  {
    id: "deploy",
    code: "06",
    labelId: "Rilis Mandiri",
    labelEn: "Self Deploy",
    descId: "Deploy ke domain sendiri.",
    descEn: "Ship to your own domain.",
    phaseOffset: 5 / 6,
    speedWeight: 0.98,
    accent: "from-emerald-300/20 via-transparent to-cyan-500/12",
    flightSeedX: 1.88,
    flightSeedY: 1.26,
    radiusScale: 1.12,
    handSide: "left",
  },
];

const WORKFLOW_STEPS_ID = [
  { step: "01", title: "Validasi Konsep", desc: "cek kelayakan ide & privasi" },
  { step: "02", title: "Fondasi Kode", desc: "struktur web & API rapi" },
  { step: "03", title: "Alur Gemini", desc: "prompting terarah & terukur" },
  { step: "04", title: "AI Automation", desc: "kurangi tugas berulang" },
  { step: "05", title: "Audit Aset", desc: "kendali penuh di tanganmu" },
  { step: "06", title: "Rilis & Skala", desc: "siap monetisasi bertahap" },
];

const WORKFLOW_STEPS_EN = [
  { step: "01", title: "Concept Check", desc: "verify scope & privacy" },
  { step: "02", title: "Code Basics", desc: "clean web & API structure" },
  { step: "03", title: "Gemini Flow", desc: "structured AI execution" },
  { step: "04", title: "AI Automation", desc: "cut repetitive tasks" },
  { step: "05", title: "Asset Audit", desc: "full control stays yours" },
  { step: "06", title: "Ship & Scale", desc: "staged monetization" },
];

const HERO_CONTENT: Record<
  string,
  {
    badge: string;
    title1: string;
    typewriter: string[];
    subtitle: string;
    point1: string;
    point2: string;
    point3: string;
    ctaButton: string;
    galleryTitle: string;
    gallerySubtitle: string;
    galleryHint: string;
    flowEyebrow: string;
    flowTitle: string;
    videoTag: string;
  }
> = {
  ID: {
    badge: "Ekosistem Resmi Google Gemini • Aman & Tervalidasi",
    title1: "Bangun Aplikasi & AI Terarah Pakai",
    typewriter: [
      "Smart-Assist AI",
      "Fullstack Dari Nol",
      "Validasi Interaktif",
      "Ekosistem Gemini",
    ],
    subtitle:
      "Hindari ketergantungan pada platform atau jasa tanpa dasar hukum dan privacy policy yang jelas. Pelajari Smart-Assist AI dengan validasi interaktif sekaligus kurikulum Fullstack Web & AI Automation dari nol.",
    point1: "Ekosistem resmi & transparan",
    point2: "Validasi konsep + fondasi kode",
    point3: "Garansi 100% uang kembali",
    ctaButton: "Lihat Paket & Blueprint",
    galleryTitle: "Cuplikan Alur & Modul",
    gallerySubtitle: "Blueprint & Modules",
    galleryHint: "Geser atau scroll untuk melihat cuplikan →",
    flowEyebrow: "Alur Belajar Terstruktur",
    flowTitle:
      "Dari Validasi Konsep Sampai Fondasi Sistem yang Bisa Kamu Audit",
    videoTag: "Demo & Walkthrough",
  },
  EN: {
    badge: "Official Google Gemini Ecosystem • Safe & Validated",
    title1: "Build Structured Apps & AI With",
    typewriter: [
      "Smart-Assist AI",
      "Fullstack From Scratch",
      "Interactive Validation",
      "Gemini Ecosystem",
    ],
    subtitle:
      "Avoid relying on platforms or services lacking clear legal accountability and privacy standards. Learn interactive validation with Smart-Assist AI alongside a Fullstack Web & AI Automation curriculum from scratch.",
    point1: "Official & transparent stack",
    point2: "Concept validation + code basics",
    point3: "100% money-back guarantee",
    ctaButton: "View Plans & Blueprint",
    galleryTitle: "Workflow & Module Preview",
    gallerySubtitle: "Blueprint & Modules",
    galleryHint: "Drag or scroll to explore →",
    flowEyebrow: "Structured Learning Flow",
    flowTitle: "From Concept Validation to an Auditable System Foundation",
    videoTag: "Demo & Walkthrough",
  },
};

function detectMobileLite(): boolean {
  if (typeof window === "undefined") return true;
  const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  const isMobile = window.innerWidth < 768;
  const ua = navigator.userAgent || "";
  const isMetaBrowser = /FBAN|FBAV|Instagram|FB_IAB/i.test(ua);
  const nav = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean };
  };
  const saveData = Boolean(nav.connection?.saveData);
  return Boolean(reduced || isMobile || isMetaBrowser || saveData);
}

const Hero = () => {
  const { currentLang } = useLanguage();
  const { isDark } = useTheme() as { isDark?: boolean };
  const darkMode = isDark ?? true;

  const [heroData, setHeroData] = useState<HeroData | null>(null);
  const [starterPrice, setStarterPrice] = useState<number>(149000);
  const [spotlightIndex, setSpotlightIndex] = useState<number>(4);
  const [orbitAngle, setOrbitAngle] = useState<number>(0);
  const [isOrbitPaused, setIsOrbitPaused] = useState<boolean>(false);
  const [isPageHidden, setIsPageHidden] = useState<boolean>(false);
  const [isMobileLite, setIsMobileLite] = useState<boolean>(() => detectMobileLite());
  const [portraitSrc, setPortraitSrc] = useState<string>(PRIMARY_HERO_PORTRAIT);
  const [portraitLoaded, setPortraitLoaded] = useState<boolean>(false);
  const [portraitFailed, setPortraitFailed] = useState<boolean>(false);
  const [isMobileViewport, setIsMobileViewport] = useState<boolean>(true);
  const [showPricing, setShowPricing] = useState<boolean>(false);
  const [showStickyCta, setShowStickyCta] = useState<boolean>(false);
  const [isNearPricing, setIsNearPricing] = useState<boolean>(false);

  const portraitStageRef = useRef<"remote" | "primary" | "fallback" | "failed">("primary");
  const pricingRef = useRef<HTMLDivElement>(null);

  const t = HERO_CONTENT[currentLang] || HERO_CONTENT["ID"];
  const isEn = currentLang === "EN";
  const flowSteps = isEn ? WORKFLOW_STEPS_EN : WORKFLOW_STEPS_ID;
  const activeNode = ORBIT_NODES[spotlightIndex] || ORBIT_NODES[4];
  const words = t.typewriter;

  const [text, setText] = useState(words[0] || "Smart-Assist AI");
  const [isDeleting, setIsDeleting] = useState(false);
  const [loopNum, setLoopNum] = useState(0);

  const [isPaused, setIsPaused] = useState(false);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [startPos, setStartPos] = useState({ x: 0, y: 0 });

  const isDirectVideo = (url: string) =>
    Boolean(url) &&
    (url.includes("firebasestorage") || url.toLowerCase().endsWith(".mp4"));

  const extractYoutubeId = (url: string) => {
    if (!url) return "";
    if (url.includes("v=")) return url.split("v=")[1].split("&")[0];
    if (url.includes("youtu.be/")) return url.split("youtu.be/")[1].split("?")[0];
    if (url.includes("embed/")) return url.split("embed/")[1].split("?")[0];
    return url.trim();
  };

  const getEmbedUrl = (url: string) => {
    const videoId = extractYoutubeId(url);
    if (!videoId) return "";
    return `https://www.youtube.com/embed/${videoId}?autoplay=0&mute=0&controls=1&rel=0&modestbranding=1&iv_load_policy=3`;
  };

  const getYoutubeThumb = (url: string) => {
    const videoId = extractYoutubeId(url);
    return videoId ? `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg` : "";
  };

  const closeLightbox = useCallback(() => {
    setIsLightboxOpen(false);
    setIsPaused(false);
    setZoomLevel(1);
    setPosition({ x: 0, y: 0 });
  }, []);

  const findPricingTarget = useCallback((): HTMLElement | null => {
    const byId =
      document.getElementById("pilih-paket") ||
      (document.querySelector('[data-section="pilih-paket"]') as HTMLElement | null);
    if (byId) return byId;

    const headings = Array.from(document.querySelectorAll("h1, h2, h3"));
    const matched = headings.find((el) =>
      /pilih paket\s*&\s*lanjutkan akses/i.test(el.textContent || "")
    );
    if (matched) {
      return (matched.closest("section") || matched.parentElement) as HTMLElement | null;
    }

    return document.getElementById("kunci-akses") || pricingRef.current;
  }, []);

  useEffect(() => {
    const onVis = () => setIsPageHidden(document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  useEffect(() => {
    const onScroll = () => {
      setShowStickyCta(window.scrollY > 180);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!showPricing) return;
    let obs: IntersectionObserver | null = null;
    let cancelled = false;

    const attach = () => {
      if (cancelled) return;
      const target = findPricingTarget();
      if (!target) {
        window.setTimeout(attach, 180);
        return;
      }
      obs = new IntersectionObserver(
        (entries) => {
          setIsNearPricing(entries.some((e) => e.isIntersecting));
        },
        { rootMargin: "-40px 0px -120px 0px", threshold: 0.05 }
      );
      obs.observe(target);
    };

    attach();
    return () => {
      cancelled = true;
      obs?.disconnect();
    };
  }, [showPricing, findPricingTarget]);

  useEffect(() => {
    const locked = isLightboxOpen || isVideoModalOpen;
    if (!locked) return;

    const html = document.documentElement;
    const body = document.body;
    const scrollY = window.scrollY;

    const prev = {
      htmlOverflow: html.style.overflow,
      bodyOverflow: body.style.overflow,
      bodyPosition: body.style.position,
      bodyTop: body.style.top,
      bodyWidth: body.style.width,
      overscroll: body.style.overscrollBehavior,
    };

    html.style.overflow = "hidden";
    body.style.overflow = "hidden";
    body.style.position = "fixed";
    body.style.top = `-${scrollY}px`;
    body.style.width = "100%";
    body.style.overscrollBehavior = "none";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (isVideoModalOpen) setIsVideoModalOpen(false);
        if (isLightboxOpen) closeLightbox();
      }
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      html.style.overflow = prev.htmlOverflow;
      body.style.overflow = prev.bodyOverflow;
      body.style.position = prev.bodyPosition;
      body.style.top = prev.bodyTop;
      body.style.width = prev.bodyWidth;
      body.style.overscrollBehavior = prev.overscroll;
      window.scrollTo(0, scrollY);
    };
  }, [isLightboxOpen, isVideoModalOpen, closeLightbox]);

  useEffect(() => {
    const updateViewport = () => {
      setIsMobileViewport(window.innerWidth < 640);
      setIsMobileLite(detectMobileLite());
    };
    updateViewport();
    window.addEventListener("resize", updateViewport, { passive: true });
    return () => window.removeEventListener("resize", updateViewport);
  }, []);

  useEffect(() => {
    const el = pricingRef.current;
    if (!el || showPricing) return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShowPricing(true);
          obs.disconnect();
        }
      },
      { rootMargin: "240px" }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [showPricing]);

  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(() => {
      fetchHeroSectionsDoc()
        .then((raw) => {
          if (!active || !raw) return;
          const data = raw as unknown as HeroData;
          setHeroData(data);
          const remoteUrl = (data.heroImageUrl || data.heroPortraitUrl || "").trim();
          if (remoteUrl && portraitStageRef.current === "primary") {
            portraitStageRef.current = "remote";
            setPortraitSrc(remoteUrl);
          }
        })
        .catch(() => {});
    }, isMobileLite ? 800 : 250);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [isMobileLite]);

  useEffect(() => {
    let active = true;
    const loadStarterPrice = async () => {
      try {
        const [db, { doc, getDoc }] = await Promise.all([
          getDb(),
          import("firebase/firestore"),
        ]);
        const snap = await getDoc(doc(db, "content", "payment_links"));
        if (!active || !snap.exists()) return;
        const data = snap.data() as {
          basicPrice?: number;
          prices?: { basic?: number };
        };
        const raw = data.basicPrice ?? data.prices?.basic;
        const parsed = Number(raw);
        if (Number.isFinite(parsed) && parsed > 0) {
          setStarterPrice(Math.round(parsed));
        }
      } catch {
        // pertahankan fallback 149000
      }
    };
    loadStarterPrice();
    return () => {
      active = false;
    };
  }, []);

  const handlePortraitError = () => {
    const stage = portraitStageRef.current;
    if (stage === "remote") {
      portraitStageRef.current = "primary";
      setPortraitSrc(PRIMARY_HERO_PORTRAIT);
    } else if (stage === "primary") {
      portraitStageRef.current = "fallback";
      setPortraitSrc(FALLBACK_HERO_PORTRAIT);
    } else {
      portraitStageRef.current = "failed";
      setPortraitFailed(true);
    }
  };

  // Orbit 6 kartu tetap aktif di DESKTOP & MOBILE (di mobile di-throttle agar ringan di HP jadul)
  useEffect(() => {
    if (isOrbitPaused || isPageHidden || isLightboxOpen || isVideoModalOpen) {
      return;
    }
    let frameId = 0;
    let lastTime = performance.now();
    let lastRender = lastTime;
    let elapsed = 0;
    let spotlightTimer = 0;
    const holdDuration = 3.1;
    const minFrameMs = isMobileLite ? 45 : 0;

    const tick = (now: number) => {
      const dtSinceRender = now - lastRender;
      if (dtSinceRender >= minFrameMs) {
        const dt = Math.min((now - lastTime) / 1000, 0.06);
        lastTime = now;
        lastRender = now;
        elapsed += dt;
        spotlightTimer += dt;

        const isHoldingAtHand = spotlightTimer < holdDuration * 0.72;
        const burstWave = isHoldingAtHand
          ? 0.04
          : Math.pow(Math.max(0, Math.sin(elapsed * 2.2)), 3);
        const speed = isHoldingAtHand ? 0.06 : 0.25 + burstWave * 1.4;

        setOrbitAngle((prev) => (prev + dt * speed) % (Math.PI * 2));

        if (spotlightTimer >= holdDuration) {
          spotlightTimer = 0;
          setSpotlightIndex((prev) => (prev + 1) % ORBIT_NODES.length);
        }
      }

      frameId = requestAnimationFrame(tick);
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [isMobileLite, isOrbitPaused, isPageHidden, isLightboxOpen, isVideoModalOpen]);

  useEffect(() => {
    if (isPageHidden) return;
    const fullText = words[loopNum % words.length] || "Smart-Assist AI";
    const delay = isDeleting
      ? isMobileLite ? 80 : 50
      : text === fullText
      ? 2400
      : isMobileLite ? 190 : 140;

    const timer = window.setTimeout(() => {
      if (!isDeleting && text !== fullText) {
        setText(fullText.substring(0, text.length + 1));
      } else if (!isDeleting && text === fullText) {
        setIsDeleting(true);
      } else if (isDeleting && text !== "") {
        setText(fullText.substring(0, text.length - 1));
      } else {
        setIsDeleting(false);
        setLoopNum((prev) => prev + 1);
      }
    }, delay);

    return () => window.clearTimeout(timer);
  }, [isMobileLite, isPageHidden, text, isDeleting, loopNum, words]);

  useEffect(() => {
    if (isPaused || isPageHidden || isLightboxOpen || isVideoModalOpen) return;
    const interval = window.setInterval(() => {
      const el = scrollRef.current;
      if (!el) return;
      if (el.scrollLeft + el.clientWidth >= el.scrollWidth - 10) {
        el.scrollTo({ left: 0, behavior: isMobileLite ? "auto" : "smooth" });
      } else {
        el.scrollBy({ left: 350, behavior: isMobileLite ? "auto" : "smooth" });
      }
    }, isMobileLite ? 4500 : 3400);
    return () => window.clearInterval(interval);
  }, [isMobileLite, isPaused, isPageHidden, isLightboxOpen, isVideoModalOpen]);

  const openLightbox = (imgUrl: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setLightboxImage(imgUrl || PRIMARY_HERO_PORTRAIT);
    setIsLightboxOpen(true);
    setZoomLevel(1.5);
    setPosition({ x: 0, y: 0 });
    setIsPaused(true);
  };

  const handleStart = (e: React.MouseEvent | React.TouchEvent) => {
    if (zoomLevel <= 1) return;
    setIsDragging(true);
    const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
    const clientY = "touches" in e ? e.touches[0].clientY : e.clientY;
    setStartPos({ x: clientX - position.x, y: clientY - position.y });
  };

  const handleMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDragging || zoomLevel <= 1) return;
    if ("cancelable" in e && e.cancelable) e.preventDefault();
    const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
    const clientY = "touches" in e ? e.touches[0].clientY : e.clientY;
    setPosition({ x: clientX - startPos.x, y: clientY - startPos.y });
  };

  const handleEnd = () => setIsDragging(false);

  const isPortrait = heroData?.videoOrientation === "portrait";
  const showVideoStrip =
    heroData?.heroMediaType !== "image" &&
    Boolean(heroData?.youtubeUrl?.trim());

  const scrollToPricing = useCallback(() => {
    setShowPricing(true);
    let attempts = 0;

    const jump = () => {
      attempts += 1;
      const target = findPricingTarget();
      if (target) {
        const yOffset = -92;
        const y = target.getBoundingClientRect().top + window.pageYOffset + yOffset;
        window.scrollTo({ top: Math.max(0, y), behavior: isMobileLite ? "auto" : "smooth" });
        return;
      }
      if (attempts < 8) {
        window.setTimeout(jump, 120);
      }
    };

    requestAnimationFrame(jump);
    window.setTimeout(jump, 140);
  }, [findPricingTarget, isMobileLite]);

  const handOffsetX = isMobileViewport ? 96 : 112;
  const handOffsetY = isMobileViewport ? 128 : 136;

  return (
    <>
      <style>{`
        .font-artistic { font-family: 'Playfair Display', Georgia, serif; letter-spacing: -0.01em; }
        .font-clean { font-family: 'Plus Jakarta Sans', system-ui, sans-serif; }
        .hero-card-text-crisp-dark { text-shadow: 0 1px 3px rgba(0, 0, 0, 0.95); }
        .hero-card-text-crisp-light { text-shadow: 0 1px 1px rgba(255, 255, 255, 0.9); }
        .hero-card-glass-active {
          background: linear-gradient(135deg, rgba(255, 255, 255, 0.94) 0%, rgba(240, 249, 255, 0.9) 60%, rgba(209, 250, 229, 0.9) 100%);
          box-shadow: 0 0 0 1px rgba(16, 185, 129, 0.8), 0 10px 24px rgba(15, 23, 42, 0.12);
        }
        .dark .hero-card-glass-active {
          background: linear-gradient(135deg, rgba(34, 211, 238, 0.28) 0%, rgba(6, 16, 26, 0.72) 60%, rgba(16, 185, 129, 0.26) 100%);
          box-shadow: 0 0 0 1px rgba(52, 211, 153, 0.85), 0 10px 24px rgba(6, 182, 212, 0.25);
        }
        .hero-card-glass-idle {
          background: linear-gradient(135deg, rgba(255, 255, 255, 0.86) 0%, rgba(241, 245, 249, 0.82) 100%);
          box-shadow: 0 0 0 1px rgba(14, 116, 144, 0.28);
        }
        .dark .hero-card-glass-idle {
          background: linear-gradient(135deg, rgba(34, 211, 238, 0.14) 0%, rgba(6, 16, 26, 0.45) 100%);
          box-shadow: 0 0 0 1px rgba(103, 232, 249, 0.35);
        }
        .hero-stage-surface {
          background: radial-gradient(circle at 50% 35%, rgba(6, 182, 212, 0.14) 0%, rgba(226, 232, 240, 0.65) 58%, rgba(248, 250, 252, 0.95) 100%);
        }
        .dark .hero-stage-surface {
          background: radial-gradient(circle at 50% 35%, rgba(6, 182, 212, 0.16) 0%, rgba(6, 9, 15, 0.65) 62%, rgba(6, 9, 15, 1) 100%);
        }
        .hero-below-fold {
          content-visibility: auto;
          contain-intrinsic-size: 640px;
        }
      `}</style>

      <section
        id="top"
        className="font-clean relative w-full max-w-full min-h-screen bg-slate-50 text-slate-900 dark:bg-[#06090f] dark:text-white overflow-x-clip transition-colors duration-300"
      >
        {!isMobileLite && (
          <div className="hidden sm:block absolute inset-0 pointer-events-none overflow-hidden">
            <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[920px] max-w-[100vw] h-[480px] bg-gradient-to-b from-cyan-500/15 via-emerald-500/10 to-transparent blur-[90px]" />
          </div>
        )}

        <div className="w-full max-w-full pt-24 sm:pt-32 pb-28 sm:pb-24 flex flex-col gap-10 sm:gap-16 relative z-10 overflow-x-clip">
          {/* BAGIAN 1: ORBIT STAGE */}
          <div className="w-full max-w-full relative overflow-hidden">
            <div className="max-w-6xl mx-auto px-3 sm:px-6 flex items-center justify-end gap-2 mb-2 text-[10px] font-mono">
              <button
                type="button"
                onClick={() => setIsOrbitPaused((p) => !p)}
                className="px-2.5 py-1 rounded-full bg-slate-900/5 text-emerald-700 hover:bg-slate-900/10 dark:bg-white/5 dark:text-emerald-300 dark:hover:bg-white/10 border border-slate-200/80 dark:border-white/10 transition"
              >
                {isOrbitPaused ? "▶ Lanjut Orbit" : "⏸ Jeda Orbit"}
              </button>
            </div>

            <div
              onMouseEnter={() => setIsOrbitPaused(true)}
              onMouseLeave={() => setIsOrbitPaused(false)}
              style={isMobileLite ? undefined : { perspective: "1450px" }}
              className="hero-stage-surface relative w-full max-w-[100vw] h-[550px] sm:h-[710px] flex items-end justify-center select-none overflow-hidden rounded-none sm:rounded-3xl border-y sm:border border-slate-200/80 dark:border-white/10"
            >
              {!portraitFailed ? (
                <img
                  src={portraitSrc}
                  alt="Gerbang Digital Branding Portrait"
                  onLoad={() => setPortraitLoaded(true)}
                  onError={handlePortraitError}
                  decoding="async"
                  fetchPriority="high"
                  className={`relative z-20 h-[92%] sm:h-[96%] w-auto max-w-[92%] sm:max-w-[62%] object-contain object-top pointer-events-none transition-opacity duration-200 ${
                    portraitLoaded ? "opacity-100" : "opacity-80"
                  }`}
                />
              ) : (
                <div className="relative z-20 mb-24 px-5 py-3 rounded-2xl bg-cyan-500/10 text-cyan-800 dark:text-cyan-200 text-xs font-mono">
                  Simpan foto di public/images/kaka.webp
                </div>
              )}

              {ORBIT_NODES.map((node, idx) => {
                const isSpotlight = idx === spotlightIndex;
                const angle = orbitAngle * node.speedWeight + node.phaseOffset * Math.PI * 2;
                const baseRadiusX = isMobileViewport ? 112 : 390;
                const baseRadiusY = isMobileViewport ? 56 : 98;
                const radiusX =
                  baseRadiusX * Math.min(node.radiusScale, isMobileViewport ? 1.08 : 1.28);
                const radiusY = baseRadiusY * node.radiusScale;
                const driftX =
                  Math.sin(angle * 1.9 + node.flightSeedX) * (isMobileViewport ? 10 : 42);
                const driftY =
                  Math.cos(angle * 2.4 + node.flightSeedY) * (isMobileViewport ? 12 : 28);
                const bodyCenterY = isMobileViewport ? -72 : -96;
                const idleX = Math.cos(angle) * radiusX + driftX;
                const idleY = Math.sin(angle) * radiusY + bodyCenterY + driftY;
                const depth = (Math.sin(angle) + 1) / 2;
                const targetZ = isSpotlight ? 140 : -240 + depth * 170;
                const targetScale = isSpotlight ? 1 : 0.42 + depth * 0.36;
                const rotY = isSpotlight ? -6 : Math.cos(angle) * 30;
                const rotX = isSpotlight ? 4 : -Math.sin(angle) * 14;

                const desktopTransform = isSpotlight
                  ? `translate3d(-100%, -100%, ${targetZ}px) rotateX(${rotX}deg) rotateY(${rotY}deg) rotateZ(-3deg) scale(${targetScale})`
                  : `translate3d(${idleX}px, ${idleY}px, ${targetZ}px) translate3d(-50%, -50%, 0) rotateX(${rotX}deg) rotateY(${rotY}deg) scale(${targetScale})`;

                const mobileTransform = isSpotlight
                  ? `translate3d(-100%, -100%, 0) scale(${targetScale})`
                  : `translate3d(${idleX}px, ${idleY}px, 0) translate3d(-50%, -50%, 0) scale(${targetScale})`;

                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => setSpotlightIndex(idx)}
                    onMouseEnter={() => !isMobileLite && setSpotlightIndex(idx)}
                    style={{
                      left: isSpotlight ? `calc(50% + ${handOffsetX}px)` : "50%",
                      top: isSpotlight ? `calc(50% + ${handOffsetY}px)` : "50%",
                      transform: isMobileLite ? mobileTransform : desktopTransform,
                      transformOrigin: isSpotlight ? "100% 100%" : "50% 50%",
                      transformStyle: isMobileLite ? undefined : "preserve-3d",
                      willChange: "transform",
                      zIndex: isSpotlight ? 35 : depth > 0.52 ? 25 : 10,
                      opacity: isSpotlight ? 1 : depth > 0.5 ? 0.45 : 0.72,
                      backfaceVisibility: "hidden",
                    }}
                    className={`group absolute text-left ${
                      isSpotlight ? "w-[152px] sm:w-[216px]" : "w-[98px] sm:w-[138px]"
                    }`}
                  >
                    <div
                      className={`relative rounded-xl overflow-hidden border bg-gradient-to-br ${node.accent} ${
                        isSpotlight
                          ? "p-2.5 border-emerald-500/80 dark:border-emerald-300/95 hero-card-glass-active"
                          : "p-2 border-cyan-600/35 dark:border-cyan-300/50 hero-card-glass-idle"
                      }`}
                    >
                      <div className="flex items-center gap-1.5 mb-1">
                        <span className="font-mono text-[9px] font-bold px-1.5 py-0.5 rounded bg-slate-900 text-cyan-200 dark:bg-slate-950/75">
                          {node.code}
                        </span>
                      </div>
                      <div
                        className={`font-artistic italic font-bold text-slate-900 dark:text-white text-xs sm:text-sm leading-tight ${
                          darkMode ? "hero-card-text-crisp-dark" : "hero-card-text-crisp-light"
                        }`}
                      >
                        {isEn ? node.labelEn : node.labelId}
                      </div>
                      {isSpotlight && (
                        <p
                          className={`text-[10px] font-semibold text-slate-700 dark:text-white mt-0.5 ${
                            darkMode ? "hero-card-text-crisp-dark" : "hero-card-text-crisp-light"
                          }`}
                        >
                          {isEn ? node.descEn : node.descId}
                        </p>
                      )}
                    </div>
                  </button>
                );
              })}

              <div className="absolute inset-x-0 bottom-2 z-50 px-3 sm:px-6">
                <div className="max-w-3xl mx-auto rounded-2xl bg-white/95 dark:bg-slate-950/92 px-3 py-2.5 flex items-center justify-between gap-2.5 border border-slate-200 dark:border-white/15 shadow-lg min-w-0">
                  <div className="min-w-0">
                    <div className="text-[10px] font-extrabold text-emerald-700 dark:text-emerald-300 truncate">
                      {activeNode.code} · {isEn ? activeNode.labelEn : activeNode.labelId}
                    </div>
                    <p className="text-[11px] sm:text-xs text-slate-800 dark:text-white truncate">
                      {isEn ? activeNode.descEn : activeNode.descId}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={scrollToPricing}
                    className="shrink-0 whitespace-nowrap px-3 py-1.5 rounded-xl bg-gradient-to-r from-cyan-400 to-emerald-400 text-slate-950 font-extrabold text-[11px]"
                  >
                    Akses →
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* BAGIAN 1B: HEADLINE, COPYWRITING & CTA */}
          <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 space-y-5 text-center min-w-0">
            <div className="inline-flex max-w-full items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-500/15 dark:bg-emerald-500/10 border border-emerald-500/25 min-w-0">
              <span className="w-2 h-2 rounded-full bg-emerald-500 dark:bg-emerald-400 shrink-0" />
              <span className="text-[11px] font-bold text-emerald-800 dark:text-emerald-300 truncate">
                {t.badge}
              </span>
            </div>

            <h1 className="max-w-full break-words text-[clamp(1.4rem,6.4vw,3rem)] font-black text-slate-900 dark:text-white leading-[1.18]">
              {t.title1}{" "}
              <span className="font-artistic italic font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-600 to-emerald-600 dark:from-cyan-400 dark:to-emerald-400 pr-1">
                {text}
              </span>
            </h1>

            <p className="text-slate-600 dark:text-slate-300 text-xs sm:text-base max-w-2xl mx-auto leading-relaxed">
              {t.subtitle}
            </p>

            <div className="flex flex-wrap justify-center gap-2 text-[11px] font-semibold text-slate-700 dark:text-slate-200">
              <span className="px-3 py-1.5 rounded-full bg-white/90 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10">
                ✓ {t.point1}
              </span>
              <span className="px-3 py-1.5 rounded-full bg-white/90 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10">
                ✓ {t.point2}
              </span>
              <span className="px-3 py-1.5 rounded-full bg-white/90 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10">
                ✓ {t.point3}
              </span>
            </div>

            <div className="pt-1 flex flex-col sm:flex-row gap-3 justify-center w-full">
              <button
                type="button"
                onClick={scrollToPricing}
                className="w-full sm:w-auto px-7 py-3.5 bg-gradient-to-r from-cyan-500 to-emerald-500 text-slate-950 font-extrabold rounded-2xl text-xs sm:text-sm"
              >
                🚀 {t.ctaButton}
              </button>
              <button
                type="button"
                onClick={() =>
                  scrollRef.current?.scrollIntoView({ behavior: isMobileLite ? "auto" : "smooth" })
                }
                className="w-full sm:w-auto px-6 py-3.5 bg-white/90 dark:bg-white/[0.04] text-slate-900 dark:text-white border border-slate-200 dark:border-white/10 font-bold rounded-2xl text-xs sm:text-sm"
              >
                {t.galleryTitle} ↓
              </button>
            </div>

            {showVideoStrip && (
              <div className="w-full max-w-xl mx-auto pt-2 min-w-0">
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => setIsVideoModalOpen(true)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setIsVideoModalOpen(true);
                    }
                  }}
                  className="w-full overflow-hidden rounded-2xl bg-white/90 dark:bg-white/[0.04] border border-cyan-500/30 dark:border-cyan-500/20 p-2.5 flex items-center gap-2.5 text-left cursor-pointer min-w-0"
                >
                  <div
                    className={`relative overflow-hidden rounded-xl bg-slate-900 shrink-0 flex items-center justify-center ${
                      isPortrait ? "w-12 h-16" : "w-20 sm:w-28 aspect-video"
                    }`}
                  >
                    {isDirectVideo(heroData!.youtubeUrl) ? (
                      <video
                        className="w-full h-full object-cover"
                        src={`${heroData!.youtubeUrl}#t=0.1`}
                        preload="none"
                        muted
                        playsInline
                      />
                    ) : (
                      <img
                        src={getYoutubeThumb(heroData!.youtubeUrl) || PRIMARY_HERO_PORTRAIT}
                        alt="Video preview"
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover opacity-85"
                      />
                    )}
                    <span className="absolute w-7 h-7 rounded-full bg-black/75 text-emerald-300 flex items-center justify-center text-xs font-bold">
                      ▶
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-[10px] font-mono uppercase text-cyan-700 dark:text-cyan-400 truncate">
                      {t.videoTag}
                    </div>
                    <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                      {isEn
                        ? "Watch workflow & validation overview"
                        : "Ringkasan alur validasi & blueprint"}
                    </div>
                  </div>
                  <span className="shrink-0 whitespace-nowrap px-2.5 py-1.5 rounded-xl bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 text-[10px] sm:text-[11px] font-bold">
                    Putar ⤢
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* BAGIAN 1C: ALUR 6 LANGKAH */}
          <div className="max-w-6xl mx-auto px-4 sm:px-6 w-full space-y-4 min-w-0 hero-below-fold">
            <div className="text-center sm:text-left">
              <span className="text-emerald-700 dark:text-emerald-400 font-bold tracking-widest text-[10px] uppercase block">
                {t.flowEyebrow}
              </span>
              <h2 className="font-artistic text-slate-900 dark:text-white font-bold text-xl sm:text-3xl mt-0.5">
                {t.flowTitle}
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {flowSteps.map((item) => (
                <div
                  key={item.step}
                  className="rounded-2xl bg-white/90 dark:bg-white/[0.03] border border-slate-200/90 dark:border-white/10 p-3.5 flex items-start gap-3"
                >
                  <span className="text-[11px] font-black px-2.5 py-1 rounded-lg bg-gradient-to-r from-cyan-500 to-emerald-500 text-slate-950 shrink-0">
                    {item.step}
                  </span>
                  <div>
                    <div className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white">
                      {item.title}
                    </div>
                    <div className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
                      {item.desc}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* BAGIAN 2: PENAWARAN (LAZY) */}
          <div
            ref={pricingRef}
            id="pricing-section"
            className="w-full max-w-full overflow-x-clip scroll-mt-24 min-h-[200px] hero-below-fold"
          >
            {showPricing && (
              <Suspense
                fallback={
                  <div className="py-10 text-center text-xs text-slate-600 dark:text-slate-400">
                    Memuat paket...
                  </div>
                }
              >
                <GerbangDigitalComplete isDarkMode={darkMode} lang={currentLang} />
              </Suspense>
            )}
          </div>

          {/* BAGIAN 3: GALERI CAROUSEL */}
          <div className="max-w-6xl mx-auto px-4 sm:px-6 w-full space-y-5 pt-2 min-w-0 hero-below-fold">
            <div className="flex flex-col sm:flex-row justify-between sm:items-end gap-2">
              <div>
                <span className="text-cyan-700 dark:text-cyan-400 font-bold tracking-widest text-[10px] uppercase block">
                  {t.gallerySubtitle}
                </span>
                <h3 className="font-artistic text-slate-900 dark:text-white font-bold text-2xl sm:text-3xl">
                  {t.galleryTitle}
                </h3>
              </div>
              <span className="hidden sm:inline text-slate-600 dark:text-slate-400 text-xs">
                {t.galleryHint}
              </span>
            </div>

            <div
              ref={scrollRef}
              onMouseEnter={() => setIsPaused(true)}
              onMouseLeave={() => !isLightboxOpen && setIsPaused(false)}
              className="flex gap-3.5 sm:gap-5 overflow-x-auto pb-6 pt-2 hide-scrollbar snap-x snap-mandatory max-w-full"
            >
              {(heroData?.carouselImages || []).map((item, index) => (
                <div
                  key={index}
                  onClick={() => setActiveIndex(index)}
                  className={`snap-center shrink-0 w-[82vw] sm:w-[340px] md:w-[390px] aspect-video rounded-2xl overflow-hidden relative group border border-slate-200 dark:border-white/10 ${
                    activeIndex === index ? "ring-2 ring-emerald-500" : "opacity-95"
                  }`}
                >
                  <img
                    src={item.image || PRIMARY_HERO_PORTRAIT}
                    alt={item.title}
                    loading="lazy"
                    decoding="async"
                    onError={(e) => {
                      const img = e.currentTarget;
                      if (img.dataset.fallbackApplied) return;
                      img.dataset.fallbackApplied = "1";
                      img.src = PRIMARY_HERO_PORTRAIT;
                    }}
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={(e) => openLightbox(item.image, e)}
                    className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/65 text-white text-xs"
                  >
                    🔍
                  </button>
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent flex flex-col justify-end p-4">
                    <h4 className="text-white font-bold text-sm sm:text-base line-clamp-2">
                      {item.title}
                    </h4>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* STICKY BOTTOM CTA BAR */}
      {showStickyCta && !isNearPricing && !isLightboxOpen && !isVideoModalOpen && (
        <div className="fixed inset-x-0 bottom-0 z-40 px-3 sm:px-6 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2 pointer-events-none">
          <div className="pointer-events-auto max-w-4xl mx-auto rounded-2xl bg-white/95 dark:bg-[#06090f]/95 backdrop-blur-md border border-emerald-500/40 dark:border-emerald-400/35 shadow-[0_10px_30px_rgba(15,23,42,0.18)] dark:shadow-[0_10px_30px_rgba(0,0,0,0.65)] px-3.5 py-2.5 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400 shrink-0" />
                <span className="truncate">
                  {isEn ? "Starter Plan" : "Paket Starter"}
                </span>
              </div>
              <div className="flex items-baseline gap-2 min-w-0">
                <span className="text-sm sm:text-base font-black text-slate-900 dark:text-white whitespace-nowrap">
                  {isEn
                    ? `IDR ${Math.round(starterPrice / 1000)}K`
                    : `Rp ${starterPrice.toLocaleString("id-ID")}`}
                </span>
                <span className="text-[11px] text-slate-600 dark:text-slate-300 truncate hidden sm:inline">
                  {isEn
                    ? "Lowest tier • Direct package selection"
                    : "Harga termurah • Langsung pilih paket"}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={scrollToPricing}
              className="shrink-0 whitespace-nowrap px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-400 to-emerald-400 text-slate-950 font-extrabold text-xs sm:text-sm hover:brightness-105 active:scale-[0.99] transition"
            >
              {isEn ? "Choose Plan →" : "Pilih Paket →"}
            </button>
          </div>
        </div>
      )}

      {isVideoModalOpen && heroData?.youtubeUrl && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setIsVideoModalOpen(false)}
          className="fixed inset-0 z-[200000] bg-black/90 flex items-center justify-center p-4 overscroll-contain"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-4xl rounded-2xl overflow-hidden bg-[#070d14] border border-white/15"
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
              <div className="text-xs sm:text-sm font-bold text-white">{t.videoTag}</div>
              <button
                type="button"
                onClick={() => setIsVideoModalOpen(false)}
                className="w-8 h-8 rounded-full bg-white/10 text-white font-bold"
              >
                ✕
              </button>
            </div>
            <div
              className={`w-full bg-black ${
                isPortrait ? "max-h-[78vh] aspect-[9/16] mx-auto" : "aspect-video"
              }`}
            >
              {isDirectVideo(heroData.youtubeUrl) ? (
                <video
                  className="w-full h-full object-contain"
                  src={heroData.youtubeUrl}
                  controls
                  preload="metadata"
                  playsInline
                />
              ) : (
                <iframe
                  className="w-full h-full"
                  src={getEmbedUrl(heroData.youtubeUrl)}
                  title="Video"
                  allow="encrypted-media; fullscreen"
                  allowFullScreen
                />
              )}
            </div>
          </div>
        </div>
      )}

      {isLightboxOpen && lightboxImage && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[200000] bg-black/95 flex flex-col items-center justify-center select-none touch-none overscroll-contain"
          onMouseMove={handleMove}
          onMouseUp={handleEnd}
          onTouchMove={handleMove}
          onTouchEnd={handleEnd}
        >
          <button
            type="button"
            onClick={closeLightbox}
            className="absolute top-5 right-5 w-10 h-10 rounded-full bg-white/10 text-white font-bold"
          >
            ✕
          </button>
          <div className="w-full h-full flex items-center justify-center overflow-hidden p-4">
            <img
              src={lightboxImage}
              alt="Zoom"
              onMouseDown={handleStart}
              onTouchStart={handleStart}
              style={{
                transform: `translate(${position.x}px, ${position.y}px) scale(${zoomLevel})`,
                cursor: isDragging ? "grabbing" : "grab",
              }}
              className="max-w-full max-h-full object-contain rounded-lg"
              draggable="false"
            />
          </div>
        </div>
      )}
    </>
  );
};

export default Hero;