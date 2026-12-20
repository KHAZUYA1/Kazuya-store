import React, { useEffect, useState, useRef, useCallback } from "react";
import { useLanguage } from "../context/LanguageContext";
import { useTheme } from "../context/ThemeContext";
import { db } from "../lib/firebase";
import { doc, getDoc } from "firebase/firestore";

// Import Komponen Penawaran
import GerbangDigitalComplete from "./GerbangDigitalComplete";

const PRIMARY_HERO_PORTRAIT = "/images/kaka.png";
const LEGACY_HERO_PORTRAIT = "/images/hero-branding-30yo.png";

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

const Hero = () => {
  const { currentLang } = useLanguage();
  const { isDark } = useTheme() as { isDark?: boolean };

  const [heroData, setHeroData] = useState<HeroData | null>(null);
  const [loading, setLoading] = useState(true);
  const [spotlightIndex, setSpotlightIndex] = useState<number>(4);
  const [orbitAngle, setOrbitAngle] = useState<number>(0);
  const [isOrbitPaused, setIsOrbitPaused] = useState<boolean>(false);
  const [portraitSrc, setPortraitSrc] = useState<string>(PRIMARY_HERO_PORTRAIT);
  const [portraitFailed, setPortraitFailed] = useState<boolean>(false);
  const [isMobileViewport, setIsMobileViewport] = useState<boolean>(false);

  const portraitFallbackRef = useRef<number>(0);

  const t = HERO_CONTENT[currentLang] || HERO_CONTENT["ID"];
  const isEn = currentLang === "EN";
  const flowSteps = isEn ? WORKFLOW_STEPS_EN : WORKFLOW_STEPS_ID;
  const activeNode = ORBIT_NODES[spotlightIndex] || ORBIT_NODES[4];
  const words = t.typewriter;

  // STATE TYPEWRITER
  const [text, setText] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const [loopNum, setLoopNum] = useState(0);

  // STATE CAROUSEL, LIGHTBOX & VIDEO MODAL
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

  const isDirectVideo = (url: string) => {
    if (!url) return false;
    return (
      url.includes("firebasestorage") || url.toLowerCase().endsWith(".mp4")
    );
  };

  const extractYoutubeId = (url: string) => {
    if (!url) return "";
    if (url.includes("v=")) return url.split("v=")[1].split("&")[0];
    if (url.includes("youtu.be/"))
      return url.split("youtu.be/")[1].split("?")[0];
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
    return videoId ? `https://img.youtube.com/vi/${videoId}/hqdefault.jpg` : "";
  };

  const closeLightbox = useCallback(() => {
    setIsLightboxOpen(false);
    setIsPaused(false);
    setZoomLevel(1);
    setPosition({ x: 0, y: 0 });
  }, []);

  // Kunci scroll halaman belakang saat modal video atau lightbox terbuka
  useEffect(() => {
    const locked = isLightboxOpen || isVideoModalOpen;
    if (!locked) return;

    const html = document.documentElement;
    const body = document.body;
    const scrollY = window.scrollY;

    const prevHtmlOverflow = html.style.overflow;
    const prevBodyOverflow = body.style.overflow;
    const prevBodyPosition = body.style.position;
    const prevBodyTop = body.style.top;
    const prevBodyWidth = body.style.width;
    const prevOverscroll = body.style.overscrollBehavior;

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
      html.style.overflow = prevHtmlOverflow;
      body.style.overflow = prevBodyOverflow;
      body.style.position = prevBodyPosition;
      body.style.top = prevBodyTop;
      body.style.width = prevBodyWidth;
      body.style.overscrollBehavior = prevOverscroll;
      window.scrollTo(0, scrollY);
    };
  }, [isLightboxOpen, isVideoModalOpen, closeLightbox]);

  useEffect(() => {
    const updateViewport = () => setIsMobileViewport(window.innerWidth < 640);
    updateViewport();
    window.addEventListener("resize", updateViewport, { passive: true });
    return () => window.removeEventListener("resize", updateViewport);
  }, []);

  useEffect(() => {
    let active = true;
    const fetchHeroData = async () => {
      try {
        const docRef = doc(db, "content", "hero_sections");
        const docSnap = await getDoc(docRef);
        if (!active) return;
        if (docSnap.exists()) {
          const data = docSnap.data() as HeroData;
          setHeroData(data);
          const remoteUrl = (
            data.heroImageUrl ||
            data.heroPortraitUrl ||
            ""
          ).trim();
          portraitFallbackRef.current = remoteUrl ? 0 : 1;
          setPortraitSrc(remoteUrl || PRIMARY_HERO_PORTRAIT);
          setPortraitFailed(false);
        }
      } catch (error) {
        console.error(error);
        if (!active) return;
        portraitFallbackRef.current = 1;
        setPortraitSrc(PRIMARY_HERO_PORTRAIT);
        setPortraitFailed(false);
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchHeroData();
    return () => {
      active = false;
    };
  }, []);

  const handlePortraitError = () => {
    const stage = portraitFallbackRef.current;
    if (stage === 0) {
      portraitFallbackRef.current = 1;
      setPortraitSrc(PRIMARY_HERO_PORTRAIT);
      return;
    }
    if (stage === 1) {
      portraitFallbackRef.current = 2;
      setPortraitSrc(LEGACY_HERO_PORTRAIT);
      return;
    }
    portraitFallbackRef.current = 3;
    setPortraitFailed(true);
  };

  // Koreografi 3D: berhenti sejenak menempel di jempol & telunjuk -> transisi -> kartu berikutnya
  useEffect(() => {
    if (isOrbitPaused || isLightboxOpen || isVideoModalOpen || loading) return;
    let frameId = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    let spotlightTimer = 0;
    const holdDuration = 3.1;

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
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

      frameId = requestAnimationFrame(tick);
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [isOrbitPaused, isLightboxOpen, isVideoModalOpen, loading]);

  useEffect(() => {
    const fullText = words[loopNum % words.length] || "Smart-Assist AI";
    const delay = isDeleting ? 50 : text === fullText ? 2000 : 140;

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
  }, [text, isDeleting, loopNum, words]);

  useEffect(() => {
    if (isPaused || isLightboxOpen || isVideoModalOpen || loading) return;
    const interval = window.setInterval(() => {
      if (scrollRef.current) {
        const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
        if (scrollLeft + clientWidth >= scrollWidth - 10) {
          scrollRef.current.scrollTo({ left: 0, behavior: "smooth" });
        } else {
          scrollRef.current.scrollBy({ left: 350, behavior: "smooth" });
        }
      }
    }, 3200);
    return () => window.clearInterval(interval);
  }, [isPaused, isLightboxOpen, isVideoModalOpen, loading]);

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

  const scrollToPricing = () => {
    const target =
      document.getElementById("kunci-akses") ||
      document.getElementById("pricing-section") ||
      document.getElementById("penawaran");
    if (target) {
      const yOffset = -90;
      const y =
        target.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: y, behavior: "smooth" });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#070b10] flex items-center justify-center">
        <div className="w-9 h-9 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <>
      <style>{`
        .font-artistic {
          font-family: 'Playfair Display', Georgia, serif;
          letter-spacing: -0.01em;
        }
        .font-clean {
          font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
        }
        .hero-card-text-crisp {
          text-shadow:
            0 0 2px rgba(0, 0, 0, 1),
            0 1px 4px rgba(0, 0, 0, 1),
            0 4px 14px rgba(2, 6, 23, 0.98);
        }
        .hero-card-glass-active {
          background:
            linear-gradient(135deg, rgba(34, 211, 238, 0.24) 0%, rgba(6, 16, 26, 0.36) 55%, rgba(16, 185, 129, 0.24) 100%);
          box-shadow:
            inset 0 0 0 1px rgba(255, 255, 255, 0.28),
            0 0 0 1px rgba(52, 211, 153, 0.8),
            0 14px 32px rgba(6, 182, 212, 0.3);
        }
        .hero-card-glass-idle {
          background:
            linear-gradient(135deg, rgba(34, 211, 238, 0.14) 0%, rgba(6, 16, 26, 0.22) 100%);
          box-shadow:
            inset 0 0 0 1px rgba(255, 255, 255, 0.14),
            0 0 0 1px rgba(103, 232, 249, 0.38);
        }
      `}</style>

      <section
        id="top"
        className="font-clean relative w-full max-w-full min-h-screen bg-[#f6f8fa] dark:bg-[#06090f] transition-colors overflow-x-clip"
      >
        {/* Full-bleed Ambient Cyan & Emerald Glow */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[980px] max-w-[100vw] h-[560px] bg-gradient-to-b from-cyan-500/20 via-emerald-500/12 to-transparent blur-[130px]" />
          <div className="absolute bottom-0 inset-x-0 h-44 bg-gradient-to-t from-[#f6f8fa] dark:from-[#06090f] to-transparent" />
        </div>

        <div className="w-full max-w-full pt-28 sm:pt-32 pb-16 flex flex-col gap-12 sm:gap-16 relative z-10 overflow-x-clip">
          {/* BAGIAN 1: FULL-BLEED 3D WIDE FLIGHT ORBIT STAGE */}
          <div className="w-full max-w-full relative overflow-hidden">
            <div className="max-w-6xl mx-auto px-3 sm:px-6">
              <div className="flex items-center justify-end gap-2 text-[10px] font-mono text-cyan-400/90 mb-2">
                <button
                  type="button"
                  onClick={() => setIsOrbitPaused((p) => !p)}
                  className="px-2.5 py-1 rounded-full bg-slate-950/80 dark:bg-white/5 text-emerald-300 hover:bg-slate-950 dark:hover:bg-white/10 transition"
                >
                  {isOrbitPaused ? "▶ Lanjut Orbit" : "⏸ Jeda Orbit"}
                </button>
              </div>
            </div>

            <div
              onMouseEnter={() => setIsOrbitPaused(true)}
              onMouseLeave={() => setIsOrbitPaused(false)}
              style={{ perspective: "1450px" }}
              className="relative w-full max-w-[100vw] h-[590px] sm:h-[710px] flex items-end justify-center select-none overflow-hidden"
            >
              {/* Ring Cahaya Orbit Luas di Area Badan */}
              <div className="absolute bottom-14 w-[300px] sm:w-[740px] h-[104px] sm:h-[164px] rounded-full border border-cyan-400/20 shadow-[0_0_90px_rgba(16,185,129,0.22)] pointer-events-none" />

              {/* Foto Branding Full-Frame (Kepala Aman dari Navbar) */}
              {!portraitFailed ? (
                <img
                  src={portraitSrc}
                  alt="Gerbang Digital Branding Portrait"
                  onError={handlePortraitError}
                  className="relative z-20 h-[92%] sm:h-[96%] w-auto max-w-[92%] sm:max-w-[62%] object-contain object-top drop-shadow-[0_24px_48px_rgba(6,182,212,0.32)] pointer-events-none"
                />
              ) : (
                <div className="relative z-20 mb-24 px-5 py-3 rounded-2xl bg-cyan-500/10 text-cyan-200 text-xs font-mono">
                  Simpan foto di public/images/kaka.png atau atur URL di Admin →
                  Banner
                </div>
              )}

              {/* KARTU 3D TRANSPARAN — UJUNG KANAN BAWAH NEMPEL DI JEMPOL & TELUNJUK */}
              {ORBIT_NODES.map((node, idx) => {
                const isSpotlight = idx === spotlightIndex;
                const angle =
                  orbitAngle * node.speedWeight +
                  node.phaseOffset * Math.PI * 2;

                const baseRadiusX = isMobileViewport ? 104 : 390;
                const baseRadiusY = isMobileViewport ? 52 : 98;
                const radiusX =
                  baseRadiusX *
                  Math.min(node.radiusScale, isMobileViewport ? 1.08 : 1.28);
                const radiusY = baseRadiusY * node.radiusScale;

                const driftX =
                  Math.sin(angle * 1.9 + node.flightSeedX) *
                  (isMobileViewport ? 8 : 42);
                const driftY =
                  Math.cos(angle * 2.4 + node.flightSeedY) *
                  (isMobileViewport ? 10 : 28);
                const bodyCenterY = isMobileViewport ? -72 : -96;

                const idleX = Math.cos(angle) * radiusX + driftX;
                const idleY = Math.sin(angle) * radiusY + bodyCenterY + driftY;

                const depth = (Math.sin(angle) + 1) / 2;
                const targetZ = isSpotlight ? 140 : -240 + depth * 170;
                const targetScale = isSpotlight ? 1 : 0.42 + depth * 0.36;
                const rotY = isSpotlight ? -6 : Math.cos(angle) * 30;
                const rotX = isSpotlight ? 4 : -Math.sin(angle) * 14;

                const handOffsetX = isMobileViewport ? 96 : 112;
                const handOffsetY = isMobileViewport ? 128 : 136;

                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => setSpotlightIndex(idx)}
                    onMouseEnter={() => setSpotlightIndex(idx)}
                    style={{
                      left: isSpotlight
                        ? `calc(50% + ${handOffsetX}px)`
                        : "50%",
                      top: isSpotlight ? `calc(50% + ${handOffsetY}px)` : "50%",
                      transform: isSpotlight
                        ? `translate3d(-100%, -100%, ${targetZ}px) rotateX(${rotX}deg) rotateY(${rotY}deg) rotateZ(-3deg) scale(${targetScale})`
                        : `translate3d(${idleX}px, ${idleY}px, ${targetZ}px) translate3d(-50%, -50%, 0) rotateX(${rotX}deg) rotateY(${rotY}deg) scale(${targetScale})`,
                      transformOrigin: isSpotlight ? "100% 100%" : "50% 50%",
                      transformStyle: "preserve-3d",
                      zIndex: isSpotlight ? 35 : depth > 0.52 ? 25 : 10,
                      opacity: isSpotlight ? 1 : depth > 0.5 ? 0.25 : 0.52,
                      backfaceVisibility: "hidden",
                      WebkitFontSmoothing: "antialiased",
                    }}
                    className={`group absolute text-left transition-all duration-500 ease-out antialiased ${
                      isSpotlight
                        ? "w-[152px] sm:w-[216px]"
                        : "w-[98px] sm:w-[138px]"
                    }`}
                  >
                    <div
                      className={`relative rounded-xl overflow-hidden border bg-gradient-to-br ${node.accent} ${
                        isSpotlight
                          ? "p-2.5 border-emerald-300/95 hero-card-glass-active"
                          : "p-2 border-cyan-300/50 hero-card-glass-idle"
                      }`}
                    >
                      <div className="relative flex items-center gap-1.5 mb-1">
                        <span
                          aria-hidden="true"
                          className={`inline-block rounded-sm border border-amber-100/90 bg-gradient-to-br from-amber-200 via-yellow-300 to-amber-500 ${
                            isSpotlight ? "w-3.5 h-2.5" : "w-3 h-2"
                          }`}
                        />
                        <span
                          className={`hero-card-text-crisp font-mono font-extrabold tracking-widest px-1.5 py-0.5 rounded bg-slate-950/70 ${
                            isSpotlight
                              ? "text-[9px] text-cyan-200"
                              : "text-[8px] text-cyan-200"
                          }`}
                        >
                          {node.code}
                        </span>
                      </div>

                      <div
                        className={`hero-card-text-crisp relative font-artistic italic font-bold text-white leading-tight ${
                          isSpotlight
                            ? "text-xs sm:text-sm"
                            : "text-[11px] sm:text-xs whitespace-nowrap"
                        }`}
                      >
                        {isEn ? node.labelEn : node.labelId}
                      </div>

                      {isSpotlight && (
                        <p className="hero-card-text-crisp relative text-[10px] font-semibold text-white mt-0.5 leading-snug">
                          {isEn ? node.descEn : node.descId}
                        </p>
                      )}
                    </div>
                  </button>
                );
              })}

              {/* Inspector Strip Transparan di Bawah */}
              <div className="absolute inset-x-0 bottom-2 z-50 px-3 sm:px-6">
                <div className="max-w-3xl mx-auto rounded-2xl bg-slate-950/88 px-3 py-2.5 flex items-center justify-between gap-2.5 border border-white/15 min-w-0">
                  <div className="min-w-0">
                    <div className="text-[10px] font-extrabold text-emerald-300 hero-card-text-crisp truncate">
                      {activeNode.code} ·{" "}
                      {isEn ? activeNode.labelEn : activeNode.labelId}
                    </div>
                    <p className="text-[11px] sm:text-xs text-white truncate hero-card-text-crisp">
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
            <div className="inline-flex max-w-full items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-500/10 min-w-0">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
              <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-300 tracking-wide truncate">
                {t.badge}
              </span>
            </div>

            <h1 className="max-w-full break-words text-[clamp(1.4rem,6.4vw,3rem)] font-black text-slate-900 dark:text-white leading-[1.18] tracking-tight">
              {t.title1}{" "}
              <span className="font-artistic italic font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-emerald-400 pr-1">
                {text}
                <span className="text-slate-900 dark:text-white not-italic animate-pulse">
                  |
                </span>
              </span>
            </h1>

            <p className="text-slate-600 dark:text-slate-300 text-xs sm:text-sm md:text-base max-w-2xl mx-auto leading-relaxed break-words">
              {t.subtitle}
            </p>

            <div className="flex flex-wrap justify-center gap-2 text-[11px] font-semibold text-slate-700 dark:text-slate-200 max-w-full">
              <span className="px-3 py-1.5 rounded-full bg-white/80 dark:bg-white/[0.04] max-w-full truncate">
                ✓ {t.point1}
              </span>
              <span className="px-3 py-1.5 rounded-full bg-white/80 dark:bg-white/[0.04] max-w-full truncate">
                ✓ {t.point2}
              </span>
              <span className="px-3 py-1.5 rounded-full bg-white/80 dark:bg-white/[0.04] max-w-full truncate">
                ✓ {t.point3}
              </span>
            </div>

            <div className="pt-1 flex flex-col sm:flex-row gap-3 justify-center w-full">
              <button
                type="button"
                onClick={scrollToPricing}
                className="w-full sm:w-auto px-7 py-3.5 bg-gradient-to-r from-cyan-500 to-emerald-500 text-slate-950 font-extrabold rounded-2xl shadow-lg shadow-emerald-500/20 hover:brightness-105 transition text-xs sm:text-sm"
              >
                🚀 {t.ctaButton}
              </button>
              <button
                type="button"
                onClick={() =>
                  scrollRef.current?.scrollIntoView({ behavior: "smooth" })
                }
                className="w-full sm:w-auto px-6 py-3.5 bg-white/80 dark:bg-white/[0.04] text-slate-800 dark:text-white font-bold rounded-2xl hover:bg-white dark:hover:bg-white/10 transition text-xs sm:text-sm"
              >
                {t.galleryTitle} ↓
              </button>
            </div>

            {/* VIDEO STRIP MINI — TANPA AUTOPLAY, KLIK UNTUK PUTAR & PERBESAR */}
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
                  className="w-full max-w-full overflow-hidden rounded-2xl bg-white/85 dark:bg-white/[0.04] border border-cyan-500/20 hover:border-emerald-400/60 p-2.5 flex items-center gap-2.5 sm:gap-3 text-left cursor-pointer transition group min-w-0"
                >
                  <div
                    className={`relative overflow-hidden rounded-xl bg-black shrink-0 flex items-center justify-center ${
                      isPortrait
                        ? "w-12 h-16 sm:w-14 sm:h-20"
                        : "w-20 sm:w-28 aspect-video"
                    }`}
                  >
                    {isDirectVideo(heroData!.youtubeUrl) ? (
                      <video
                        key={heroData!.youtubeUrl}
                        className="w-full h-full object-cover"
                        src={`${heroData!.youtubeUrl}#t=0.1`}
                        preload="metadata"
                        muted
                        playsInline
                      />
                    ) : (
                      <img
                        src={
                          getYoutubeThumb(heroData!.youtubeUrl) ||
                          PRIMARY_HERO_PORTRAIT
                        }
                        alt="Video preview"
                        className="w-full h-full object-cover opacity-85 group-hover:scale-105 transition"
                      />
                    )}
                    <span className="absolute w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-black/70 border border-emerald-400/80 text-emerald-300 flex items-center justify-center text-xs font-bold">
                      ▶
                    </span>
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="text-[10px] font-mono uppercase text-cyan-500 truncate">
                      {t.videoTag}
                    </div>
                    <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                      {isEn
                        ? "Watch workflow & validation overview"
                        : "Ringkasan alur validasi & blueprint"}
                    </div>
                  </div>

                  <span className="shrink-0 whitespace-nowrap px-2 sm:px-2.5 py-1.5 rounded-xl bg-emerald-500/15 text-emerald-500 dark:text-emerald-400 group-hover:bg-emerald-500 group-hover:text-slate-950 text-[10px] sm:text-[11px] font-bold transition">
                    Putar ⤢
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* BAGIAN 1C: ALUR 6 LANGKAH */}
          <div className="max-w-6xl mx-auto px-4 sm:px-6 w-full space-y-4 min-w-0">
            <div className="text-center sm:text-left">
              <span className="text-emerald-500 font-bold tracking-widest text-[10px] uppercase block">
                {t.flowEyebrow}
              </span>
              <h2 className="font-artistic text-slate-900 dark:text-white font-bold text-xl sm:text-3xl mt-0.5 break-words">
                {t.flowTitle}
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {flowSteps.map((item) => (
                <div
                  key={item.step}
                  className="rounded-2xl bg-white/80 dark:bg-white/[0.03] p-3.5 flex items-start gap-3 min-w-0"
                >
                  <span className="text-[11px] font-black px-2.5 py-1 rounded-lg bg-gradient-to-r from-cyan-500 to-emerald-500 text-slate-950 shrink-0">
                    {item.step}
                  </span>
                  <div className="min-w-0">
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

          {/* BAGIAN 2: PENAWARAN (GERBANG DIGITAL COMPLETE) */}
          <div
            id="pricing-section"
            className="w-full max-w-full overflow-x-clip scroll-mt-24"
          >
            <GerbangDigitalComplete
              isDarkMode={Boolean(isDark)}
              lang={currentLang}
            />
          </div>

          {/* BAGIAN 3: GALERI CAROUSEL */}
          <div className="max-w-6xl mx-auto px-4 sm:px-6 w-full space-y-5 pt-2 min-w-0">
            <div className="flex flex-col sm:flex-row justify-between sm:items-end gap-2">
              <div>
                <span className="text-cyan-500 font-bold tracking-widest text-[10px] uppercase block">
                  {t.gallerySubtitle}
                </span>
                <h3 className="font-artistic text-slate-900 dark:text-white font-bold text-2xl sm:text-3xl">
                  {t.galleryTitle}
                </h3>
              </div>

              <div className="flex items-center gap-2 text-slate-400 text-xs">
                {isPaused && (
                  <span className="text-[10px] font-bold text-white bg-rose-500 px-2 py-0.5 rounded-full animate-pulse">
                    PAUSED
                  </span>
                )}
                <span className="hidden sm:inline">{t.galleryHint}</span>
              </div>
            </div>

            <div
              ref={scrollRef}
              onMouseEnter={() => setIsPaused(true)}
              onMouseLeave={() => !isLightboxOpen && setIsPaused(false)}
              className="flex gap-3.5 sm:gap-5 overflow-x-auto pb-6 pt-2 hide-scrollbar cursor-grab active:cursor-grabbing snap-x snap-mandatory max-w-full"
            >
              {(heroData?.carouselImages || []).map((item, index) => (
                <div
                  key={index}
                  onClick={() => setActiveIndex(index)}
                  className={`
                    snap-center shrink-0
                    w-[82vw] sm:w-[340px] md:w-[390px]
                    aspect-video rounded-2xl overflow-hidden relative
                    transition-all duration-300 group
                    ${
                      activeIndex === index
                        ? "ring-2 ring-emerald-500"
                        : "opacity-90 hover:opacity-100"
                    }
                  `}
                >
                  <img
                    src={item.image || PRIMARY_HERO_PORTRAIT}
                    alt={item.title}
                    onError={(e) => {
                      const img = e.currentTarget;
                      if (img.dataset.fallbackApplied) return;
                      img.dataset.fallbackApplied = "1";
                      img.src = PRIMARY_HERO_PORTRAIT;
                    }}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />

                  <button
                    type="button"
                    onClick={(e) => openLightbox(item.image, e)}
                    className="absolute top-3 right-3 w-8 h-8 flex items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-xs z-30 opacity-80 group-hover:opacity-100 transition hover:bg-emerald-500 hover:text-slate-950 text-xs"
                  >
                    🔍
                  </button>

                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent flex flex-col justify-end p-4">
                    <h4 className="text-white font-bold text-sm sm:text-base leading-snug line-clamp-2">
                      {item.title}
                    </h4>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* VIDEO MODAL (TANPA AUTOPLAY, PUTAR MANUAL) */}
      {isVideoModalOpen && heroData?.youtubeUrl && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setIsVideoModalOpen(false)}
          className="fixed inset-0 z-[200000] bg-black/90 backdrop-blur-md flex items-center justify-center p-4 overscroll-contain"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-4xl rounded-2xl overflow-hidden bg-[#070d14] border border-white/15 shadow-2xl overscroll-contain"
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
              <div className="text-xs sm:text-sm font-bold text-white">
                {t.videoTag} —{" "}
                {isEn
                  ? "Workflow & Validation Overview"
                  : "Ringkasan Alur Validasi & Blueprint"}
              </div>
              <button
                type="button"
                onClick={() => setIsVideoModalOpen(false)}
                aria-label="Tutup modal video"
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white font-bold flex items-center justify-center"
              >
                ✕
              </button>
            </div>
            <div
              className={`w-full bg-black ${
                isPortrait
                  ? "max-h-[78vh] aspect-[9/16] mx-auto"
                  : "aspect-video"
              }`}
            >
              {isDirectVideo(heroData.youtubeUrl) ? (
                <video
                  key={`modal-${heroData.youtubeUrl}`}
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
                  title="Smart-Assist AI Video Large"
                  allow="encrypted-media; fullscreen"
                  allowFullScreen
                />
              )}
            </div>
          </div>
        </div>
      )}

      {/* LIGHTBOX COMPONENT */}
      {isLightboxOpen && lightboxImage && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[200000] bg-black/95 backdrop-blur-xl flex flex-col items-center justify-center select-none touch-none overscroll-contain"
          onMouseMove={handleMove}
          onMouseUp={handleEnd}
          onTouchMove={handleMove}
          onTouchEnd={handleEnd}
        >
          <div className="absolute top-5 right-5 z-[200001]">
            <button
              type="button"
              onClick={closeLightbox}
              aria-label="Tutup lightbox"
              className="w-10 h-10 flex items-center justify-center bg-white/10 hover:bg-white/20 rounded-full text-white font-bold"
            >
              ✕
            </button>
          </div>
          <div className="w-full h-full flex items-center justify-center overflow-hidden cursor-move p-4">
            <img
              src={lightboxImage}
              alt="Zoom"
              onMouseDown={handleStart}
              onTouchStart={handleStart}
              onError={(e) => {
                const img = e.currentTarget;
                if (img.dataset.fallbackApplied) return;
                img.dataset.fallbackApplied = "1";
                img.src = PRIMARY_HERO_PORTRAIT;
              }}
              style={{
                transform: `translate(${position.x}px, ${position.y}px) scale(${zoomLevel})`,
                cursor: isDragging ? "grabbing" : "grab",
              }}
              className="max-w-full max-h-full object-contain rounded-lg shadow-2xl"
              draggable="false"
            />
          </div>
          <div className="absolute bottom-8 px-5 py-1.5 bg-black/60 rounded-full text-white/75 text-xs">
            Drag to pan • Pinch / Scroll to zoom
          </div>
        </div>
      )}
    </>
  );
};

export default Hero;