import React, { useEffect, useState, useRef } from "react";
import { useLanguage } from "../context/LanguageContext";
import { useTheme } from "../context/ThemeContext";
import { db } from "../lib/firebase";
import { doc, getDoc } from "firebase/firestore";

// Import Komponen Penawaran
import GerbangDigitalComplete from "./GerbangDigitalComplete";

const DEFAULT_HERO_PORTRAIT = "/images/hero-branding-30yo.png";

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
}

const ORBIT_NODES: OrbitNode[] = [
  {
    id: "research",
    code: "01",
    labelId: "AI Riset",
    labelEn: "AI Research",
    descId: "Saring kebutuhan pengguna & batas privasi sebelum coding.",
    descEn: "Validate user needs & privacy scope before writing code.",
    phaseOffset: 0,
    speedWeight: 1.04,
    accent: "from-cyan-400/25 via-sky-500/10 to-slate-950",
    flightSeedX: 1.18,
    flightSeedY: 0.72,
    radiusScale: 1.14,
  },
  {
    id: "audit",
    code: "02",
    labelId: "Audit Aset",
    labelEn: "Asset Audit",
    descId: "Jaga API key, repo, dan kredensial tetap di kendali penuh.",
    descEn: "Keep API keys, repos, and credentials under full ownership.",
    phaseOffset: 1 / 6,
    speedWeight: 0.94,
    accent: "from-emerald-400/25 via-teal-500/10 to-slate-950",
    flightSeedX: 1.42,
    flightSeedY: 1.08,
    radiusScale: 1.24,
  },
  {
    id: "fullstack",
    code: "03",
    labelId: "Fullstack Web",
    labelEn: "Fullstack Web",
    descId: "Arsitektur React, state, & routing yang bisa dirawat tim.",
    descEn: "Maintainable React, state, and routing foundations.",
    phaseOffset: 2 / 6,
    speedWeight: 1.15,
    accent: "from-blue-400/25 via-cyan-500/10 to-slate-950",
    flightSeedX: 2.05,
    flightSeedY: 0.95,
    radiusScale: 1.06,
  },
  {
    id: "automation",
    code: "04",
    labelId: "Otomasi Aman",
    labelEn: "Safe Automation",
    descId: "Alur kerja berulang dengan checkpoint persetujuan manusia.",
    descEn: "Repeatable workflows with human approval checkpoints.",
    phaseOffset: 3 / 6,
    speedWeight: 0.9,
    accent: "from-teal-400/25 via-emerald-500/10 to-slate-950",
    flightSeedX: 1.65,
    flightSeedY: 1.38,
    radiusScale: 1.28,
  },
  {
    id: "smart-assist",
    code: "05",
    labelId: "Smart-Assist AI",
    labelEn: "Smart-Assist AI",
    descId: "Validasi konsep interaktif agar tidak copy-paste mentah.",
    descEn: "Interactive validation instead of blind copy-paste.",
    phaseOffset: 4 / 6,
    speedWeight: 1.11,
    accent: "from-cyan-300/30 via-emerald-400/15 to-slate-950",
    flightSeedX: 2.4,
    flightSeedY: 0.84,
    radiusScale: 1.18,
  },
  {
    id: "deploy",
    code: "06",
    labelId: "Rilis Mandiri",
    labelEn: "Self Deploy",
    descId: "Deploy terukur ke domain sendiri tanpa ketergantungan vendor.",
    descEn: "Ship to your own domain without vendor lock-in.",
    phaseOffset: 5 / 6,
    speedWeight: 0.98,
    accent: "from-emerald-300/25 via-cyan-500/10 to-slate-950",
    flightSeedX: 1.88,
    flightSeedY: 1.26,
    radiusScale: 1.12,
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

const Hero = () => {
  const { currentLang } = useLanguage();

  // @ts-ignore
  const { isDark } = useTheme();

  const [heroData, setHeroData] = useState<HeroData | null>(null);
  const [loading, setLoading] = useState(true);
  const [spotlightIndex, setSpotlightIndex] = useState<number>(4);
  const [orbitAngle, setOrbitAngle] = useState<number>(0);
  const [tempoMode, setTempoMode] = useState<"SMOOTH" | "BURST" | "SLOW">(
    "SMOOTH",
  );
  const [isOrbitPaused, setIsOrbitPaused] = useState<boolean>(false);
  const [portraitFailed, setPortraitFailed] = useState<boolean>(false);
  const [isMobileViewport, setIsMobileViewport] = useState<boolean>(false);

  const content: Record<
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
      stageTag: string;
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
      stageTag: "3D Wide Flight Orbit · FHD",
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
      stageTag: "3D Wide Flight Orbit · FHD",
      videoTag: "Demo & Walkthrough",
    },
  };

  const t = content[currentLang] || content["ID"];
  const isEn = currentLang === "EN";
  const flowSteps = isEn ? WORKFLOW_STEPS_EN : WORKFLOW_STEPS_ID;
  const activeNode = ORBIT_NODES[spotlightIndex] || ORBIT_NODES[4];

  // STATE TYPEWRITER
  const [text, setText] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const [loopNum, setLoopNum] = useState(0);
  const [typingSpeed, setTypingSpeed] = useState(140);
  const words = t.typewriter || ["Smart-Assist AI"];

  // STATE CAROUSEL & LIGHTBOX
  const [isPaused, setIsPaused] = useState(false);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);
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

  useEffect(() => {
    const updateViewport = () => setIsMobileViewport(window.innerWidth < 640);
    updateViewport();
    window.addEventListener("resize", updateViewport, { passive: true });
    return () => window.removeEventListener("resize", updateViewport);
  }, []);

  useEffect(() => {
    const fetchHeroData = async () => {
      try {
        const docRef = doc(db, "content", "hero_sections");
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setHeroData(docSnap.data() as HeroData);
          setPortraitFailed(false);
        }
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchHeroData();
  }, []);

  // Koreografi 3D: ritme smooth -> burst cepat -> pelan + 1 per 1 maju ke depan
  useEffect(() => {
    if (isOrbitPaused || isLightboxOpen || loading) return;
    let frameId = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    let spotlightTimer = 0;
    let nextSpotlightInterval = 3.2;

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      elapsed += dt;
      spotlightTimer += dt;

      const burstWave = Math.pow(
        Math.max(0, Math.sin(elapsed * 1.05 + Math.cos(elapsed * 0.43))),
        5,
      );
      const slowDip = 0.55 + 0.45 * Math.sin(elapsed * 0.62);
      const speed = (0.18 + burstWave * 2.55) * slowDip;

      if (burstWave > 0.48) {
        setTempoMode("BURST");
      } else if (slowDip < 0.35) {
        setTempoMode("SLOW");
      } else {
        setTempoMode("SMOOTH");
      }

      setOrbitAngle((prev) => (prev + dt * speed) % (Math.PI * 2));

      if (spotlightTimer >= nextSpotlightInterval) {
        spotlightTimer = 0;
        nextSpotlightInterval = 2.6 + ((Math.sin(elapsed * 2.1) + 1) / 2) * 1.9;
        setSpotlightIndex((prev) => (prev + 1) % ORBIT_NODES.length);
      }

      frameId = requestAnimationFrame(tick);
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [isOrbitPaused, isLightboxOpen, loading]);

  const getEmbedUrl = (url: string) => {
    if (!url) return "";
    let videoId = "";
    if (url.includes("v=")) {
      videoId = url.split("v=")[1].split("&")[0];
    } else if (url.includes("youtu.be/")) {
      videoId = url.split("youtu.be/")[1].split("?")[0];
    } else if (url.includes("embed/")) {
      videoId = url.split("embed/")[1].split("?")[0];
    } else {
      videoId = url;
    }
    return `https://www.youtube.com/embed/${videoId}?autoplay=1&mute=1&controls=1&rel=0&modestbranding=1&iv_load_policy=3`;
  };

  useEffect(() => {
    const handleType = () => {
      const i = loopNum % words.length;
      const fullText = words[i];
      if (!fullText) return;
      setText(
        isDeleting
          ? fullText.substring(0, text.length - 1)
          : fullText.substring(0, text.length + 1),
      );
      setTypingSpeed(isDeleting ? 50 : 140);
      if (!isDeleting && text === fullText) {
        setTimeout(() => setIsDeleting(true), 2000);
      } else if (isDeleting && text === "") {
        setIsDeleting(false);
        setLoopNum((prev) => prev + 1);
      }
    };
    const timer = setTimeout(handleType, typingSpeed);
    return () => clearTimeout(timer);
  }, [text, isDeleting, loopNum, words, typingSpeed]);

  useEffect(() => {
    if (isPaused || isLightboxOpen || loading) return;
    const interval = setInterval(() => {
      if (scrollRef.current) {
        const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
        if (scrollLeft + clientWidth >= scrollWidth - 10) {
          scrollRef.current.scrollTo({ left: 0, behavior: "smooth" });
        } else {
          scrollRef.current.scrollBy({ left: 350, behavior: "smooth" });
        }
      }
    }, 3200);
    return () => clearInterval(interval);
  }, [isPaused, isLightboxOpen, loading]);

  const openLightbox = (imgUrl: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setLightboxImage(imgUrl);
    setIsLightboxOpen(true);
    setZoomLevel(1.5);
    setPosition({ x: 0, y: 0 });
    setIsPaused(true);
    document.body.style.overflow = "hidden";
  };

  const closeLightbox = () => {
    setIsLightboxOpen(false);
    setIsPaused(false);
    setZoomLevel(1);
    setPosition({ x: 0, y: 0 });
    document.body.style.overflow = "auto";
  };

  const handleStart = (e: any) => {
    if (zoomLevel <= 1) return;
    setIsDragging(true);
    const clientX = e.type.includes("touch") ? e.touches[0].clientX : e.clientX;
    const clientY = e.type.includes("touch") ? e.touches[0].clientY : e.clientY;
    setStartPos({ x: clientX - position.x, y: clientY - position.y });
  };

  const handleMove = (e: any) => {
    if (!isDragging || zoomLevel <= 1) return;
    e.preventDefault();
    const clientX = e.type.includes("touch") ? e.touches[0].clientX : e.clientX;
    const clientY = e.type.includes("touch") ? e.touches[0].clientY : e.clientY;
    setPosition({ x: clientX - startPos.x, y: clientY - startPos.y });
  };

  const handleEnd = () => setIsDragging(false);

  const isPortrait = heroData?.videoOrientation === "portrait";
  const showVideoStrip =
    heroData?.heroMediaType !== "image" && Boolean(heroData?.youtubeUrl);
  const portraitSrc =
    heroData?.heroImageUrl ||
    heroData?.heroPortraitUrl ||
    DEFAULT_HERO_PORTRAIT;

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
      `}</style>

      <section
        id="top"
        className="font-clean relative w-full min-h-screen bg-[#f6f8fa] dark:bg-[#06090f] transition-colors overflow-x-clip"
      >
        {/* Full-bleed Ambient Cyan & Emerald Glow */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[980px] h-[560px] bg-gradient-to-b from-cyan-500/20 via-emerald-500/12 to-transparent blur-[130px]" />
          <div className="absolute bottom-0 inset-x-0 h-44 bg-gradient-to-t from-[#f6f8fa] dark:from-[#06090f] to-transparent" />
        </div>

        <div className="w-full pt-20 sm:pt-24 pb-16 flex flex-col gap-12 sm:gap-16 relative z-10">
          {/* BAGIAN 1: FULL-BLEED 3D WIDE FLIGHT ORBIT STAGE */}
          <div className="w-full relative overflow-hidden">
            <div className="max-w-6xl mx-auto px-3 sm:px-6">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono text-cyan-400/90 mb-2">
                <span className="px-2.5 py-1 rounded-full bg-cyan-500/10 text-cyan-200 font-semibold">
                  {t.stageTag} · {tempoMode}
                </span>
                <button
                  type="button"
                  onClick={() => setIsOrbitPaused((p) => !p)}
                  className="px-2.5 py-1 rounded-full bg-white/5 text-emerald-300 hover:bg-white/10 transition"
                >
                  {isOrbitPaused ? "▶ Lanjut Orbit" : "⏸ Jeda Orbit"}
                </button>
              </div>
            </div>

            <div
              onMouseEnter={() => setIsOrbitPaused(true)}
              onMouseLeave={() => setIsOrbitPaused(false)}
              style={{ perspective: "1450px" }}
              className="relative w-full h-[520px] sm:h-[600px] flex items-end justify-center select-none"
            >
              {/* Ring Cahaya Orbit Luas di Area Badan */}
              <div className="absolute bottom-24 w-[320px] sm:w-[680px] h-[105px] sm:h-[156px] rounded-full border border-cyan-400/20 shadow-[0_0_90px_rgba(16,185,129,0.22)] pointer-events-none" />

              {/* Foto Branding di Tengah */}
              {!portraitFailed ? (
                <img
                  src={portraitSrc}
                  alt="Gerbang Digital Branding Portrait"
                  onError={() => setPortraitFailed(true)}
                  className="relative z-20 h-[86%] w-auto max-w-[78%] sm:max-w-[50%] object-contain object-bottom drop-shadow-[0_24px_48px_rgba(6,182,212,0.32)] pointer-events-none"
                />
              ) : (
                <div className="relative z-20 mb-24 px-5 py-3 rounded-2xl bg-cyan-500/10 text-cyan-200 text-xs font-mono">
                  Simpan foto di public/images/hero-branding-30yo.png atau
                  upload di Admin → Banner
                </div>
              )}

              {/* KARTU 3D TERBANG ACAK LUAS & MENJAUH LEBIH KECIL */}
              {ORBIT_NODES.map((node, idx) => {
                const isSpotlight = idx === spotlightIndex;
                const angle =
                  orbitAngle * node.speedWeight +
                  node.phaseOffset * Math.PI * 2;

                const baseRadiusX = isMobileViewport ? 148 : 375;
                const baseRadiusY = isMobileViewport ? 62 : 96;
                const radiusX = baseRadiusX * node.radiusScale;
                const radiusY = baseRadiusY * node.radiusScale;

                const driftX =
                  Math.sin(angle * 1.9 + node.flightSeedX) *
                  (isMobileViewport ? 22 : 52);
                const driftY =
                  Math.cos(angle * 2.4 + node.flightSeedY) *
                  (isMobileViewport ? 18 : 38);
                const bodyCenterY = isMobileViewport ? -68 : -96;

                const targetX = isSpotlight
                  ? 0
                  : Math.cos(angle) * radiusX + driftX;
                const targetY = isSpotlight
                  ? isMobileViewport
                    ? 60
                    : 68
                  : Math.sin(angle) * radiusY + bodyCenterY + driftY;

                const depth = (Math.sin(angle) + 1) / 2; // 0 (jauh di belakang) .. 1 (dekat)
                const targetZ = isSpotlight ? 210 : -240 + depth * 170;
                const targetScale = isSpotlight ? 1 : 0.44 + depth * 0.42;
                const rotY = isSpotlight ? -5 : Math.cos(angle) * 34;
                const rotX = isSpotlight ? 3 : -Math.sin(angle) * 16;

                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => setSpotlightIndex(idx)}
                    onMouseEnter={() => setSpotlightIndex(idx)}
                    style={{
                      transform: `translate3d(${targetX}px, ${targetY}px, ${targetZ}px) rotateX(${rotX}deg) rotateY(${rotY}deg) scale(${targetScale})`,
                      transformStyle: "preserve-3d",
                      zIndex: isSpotlight ? 45 : depth > 0.52 ? 30 : 10,
                      opacity: isSpotlight ? 1 : 0.42 + depth * 0.52,
                      backfaceVisibility: "hidden",
                      WebkitFontSmoothing: "antialiased",
                    }}
                    className={`group absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-left transition-all duration-300 ease-out antialiased ${
                      isSpotlight
                        ? "w-[260px] sm:w-[308px]"
                        : "w-[132px] sm:w-[154px]"
                    }`}
                  >
                    {/* Lapisan Ketebalan 3D Belakang */}
                    <div
                      aria-hidden="true"
                      style={{
                        transform: "translateZ(-10px) translateY(6px)",
                      }}
                      className={`absolute inset-0 rounded-2xl ${
                        isSpotlight
                          ? "bg-emerald-950/95 border border-emerald-400/40 shadow-[0_24px_45px_rgba(0,0,0,0.65)]"
                          : "bg-slate-950 border border-slate-700/70 shadow-[0_14px_24px_rgba(0,0,0,0.55)]"
                      }`}
                    />

                    {/* Permukaan Utama Kartu */}
                    <div
                      className={`relative rounded-2xl overflow-hidden border bg-gradient-to-br ${node.accent} ${
                        isSpotlight
                          ? "p-4 sm:p-5 bg-[#07111a] border-emerald-300/90 shadow-[0_10px_30px_rgba(16,185,129,0.28)]"
                          : "p-3 bg-[#09121d] border-cyan-300/30"
                      }`}
                    >
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -top-10 -left-10 w-28 h-48 rotate-12 bg-gradient-to-r from-white/18 via-white/5 to-transparent"
                      />

                      <div className="relative flex items-center justify-between gap-2 mb-2">
                        <div className="flex items-center gap-2">
                          <span
                            aria-hidden="true"
                            className={`inline-block rounded-sm border border-amber-200/70 bg-gradient-to-br from-amber-200 via-yellow-400/80 to-amber-600/80 shadow-inner ${
                              isSpotlight ? "w-6 h-4" : "w-4 h-3"
                            }`}
                          />
                          <span
                            className={`font-mono font-bold tracking-widest ${
                              isSpotlight
                                ? "text-[11px] text-cyan-200"
                                : "text-[9px] text-cyan-300"
                            }`}
                          >
                            {node.code}
                          </span>
                        </div>

                        {isSpotlight && (
                          <span className="text-[10px] font-black tracking-wider uppercase px-2 py-0.5 rounded-md bg-emerald-400 text-slate-950">
                            FOKUS
                          </span>
                        )}
                      </div>

                      <div
                        className={`relative font-artistic italic font-bold text-white leading-tight ${
                          isSpotlight
                            ? "text-xl sm:text-2xl drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]"
                            : "text-xs sm:text-sm whitespace-nowrap"
                        }`}
                      >
                        {isEn ? node.labelEn : node.labelId}
                      </div>

                      {isSpotlight && (
                        <p className="relative text-xs sm:text-[13px] font-medium text-slate-100 mt-1.5 leading-snug">
                          {isEn ? node.descEn : node.descId}
                        </p>
                      )}
                    </div>
                  </button>
                );
              })}

              {/* Inspector Strip Transparan di Bawah */}
              <div className="absolute inset-x-0 bottom-2 z-50 px-3 sm:px-6">
                <div className="max-w-3xl mx-auto rounded-2xl bg-[#070c13]/92 backdrop-blur-md px-4 py-2.5 flex items-center justify-between gap-3 border border-white/10">
                  <div className="min-w-0">
                    <div className="text-[10px] font-extrabold text-emerald-400">
                      {activeNode.code} ·{" "}
                      {isEn ? activeNode.labelEn : activeNode.labelId}
                    </div>
                    <p className="text-[11px] sm:text-xs text-slate-100 truncate">
                      {isEn ? activeNode.descEn : activeNode.descId}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={scrollToPricing}
                    className="shrink-0 px-3 py-1.5 rounded-xl bg-gradient-to-r from-cyan-400 to-emerald-400 text-slate-950 font-extrabold text-[11px]"
                  >
                    Akses →
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* BAGIAN 1B: HEADLINE, COPYWRITING & CTA */}
          <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-5 text-center">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-500/10">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-300 tracking-wide">
                {t.badge}
              </span>
            </div>

            <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black text-slate-900 dark:text-white leading-[1.16] tracking-tight">
              {t.title1}{" "}
              <span className="font-artistic italic font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-emerald-400 pr-1">
                {text}
                <span className="text-slate-900 dark:text-white not-italic animate-pulse">
                  |
                </span>
              </span>
            </h1>

            <p className="text-slate-600 dark:text-slate-300 text-xs sm:text-sm md:text-base max-w-2xl mx-auto leading-relaxed">
              {t.subtitle}
            </p>

            <div className="flex flex-wrap justify-center gap-2 text-[11px] font-semibold text-slate-700 dark:text-slate-200">
              <span className="px-3.5 py-1.5 rounded-full bg-white/80 dark:bg-white/[0.04]">
                ✓ {t.point1}
              </span>
              <span className="px-3.5 py-1.5 rounded-full bg-white/80 dark:bg-white/[0.04]">
                ✓ {t.point2}
              </span>
              <span className="px-3.5 py-1.5 rounded-full bg-white/80 dark:bg-white/[0.04]">
                ✓ {t.point3}
              </span>
            </div>

            <div className="pt-1 flex flex-col sm:flex-row gap-3 justify-center">
              <button
                type="button"
                onClick={scrollToPricing}
                className="px-7 py-3.5 bg-gradient-to-r from-cyan-500 to-emerald-500 text-slate-950 font-extrabold rounded-2xl shadow-lg shadow-emerald-500/20 hover:brightness-105 transition text-xs sm:text-sm"
              >
                🚀 {t.ctaButton}
              </button>
              <button
                type="button"
                onClick={() =>
                  scrollRef.current?.scrollIntoView({ behavior: "smooth" })
                }
                className="px-6 py-3.5 bg-white/80 dark:bg-white/[0.04] text-slate-800 dark:text-white font-bold rounded-2xl hover:bg-white dark:hover:bg-white/10 transition text-xs sm:text-sm"
              >
                {t.galleryTitle} ↓
              </button>
            </div>

            {showVideoStrip && (
              <div className="max-w-xl mx-auto pt-2">
                <div className="rounded-2xl bg-white/85 dark:bg-white/[0.04] p-2.5 flex items-center gap-3 text-left">
                  <div
                    className={`relative overflow-hidden rounded-xl bg-black shrink-0 ${
                      isPortrait ? "w-14 h-20" : "w-28 aspect-video"
                    }`}
                  >
                    {isDirectVideo(heroData!.youtubeUrl) ? (
                      <video
                        key={heroData!.youtubeUrl}
                        className="w-full h-full object-cover"
                        autoPlay
                        muted
                        loop
                        playsInline
                      >
                        <source src={heroData!.youtubeUrl} type="video/mp4" />
                      </video>
                    ) : (
                      <iframe
                        className="w-full h-full"
                        src={getEmbedUrl(heroData!.youtubeUrl)}
                        title="Smart-Assist AI Video"
                        allow="autoplay; encrypted-media"
                        allowFullScreen
                      />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-[10px] font-mono uppercase text-cyan-500">
                      {t.videoTag}
                    </div>
                    <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                      {isEn
                        ? "Watch workflow & validation overview"
                        : "Ringkasan alur validasi & blueprint"}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* BAGIAN 1C: ALUR 6 LANGKAH */}
          <div className="max-w-6xl mx-auto px-4 sm:px-6 w-full space-y-4">
            <div className="text-center sm:text-left">
              <span className="text-emerald-500 font-bold tracking-widest text-[10px] uppercase block">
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
                  className="rounded-2xl bg-white/80 dark:bg-white/[0.03] p-3.5 flex items-start gap-3"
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

          {/* BAGIAN 2: PENAWARAN (GERBANG DIGITAL COMPLETE) */}
          <div id="pricing-section" className="w-full scroll-mt-24">
            <GerbangDigitalComplete isDarkMode={isDark} lang={currentLang} />
          </div>

          {/* BAGIAN 3: GALERI CAROUSEL */}
          <div className="max-w-6xl mx-auto px-4 sm:px-6 w-full space-y-5 pt-2">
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
              className="flex gap-3.5 sm:gap-5 overflow-x-auto pb-6 pt-2 hide-scrollbar cursor-grab active:cursor-grabbing snap-x snap-mandatory"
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
                    src={item.image}
                    alt={item.title}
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

      {/* LIGHTBOX COMPONENT */}
      {isLightboxOpen && lightboxImage && (
        <div
          className="fixed inset-0 z-[150] bg-black/95 backdrop-blur-xl flex flex-col items-center justify-center select-none touch-none"
          onMouseMove={handleMove}
          onMouseUp={handleEnd}
          onTouchMove={handleMove}
          onTouchEnd={handleEnd}
        >
          <div className="absolute top-5 right-5 z-[160]">
            <button
              type="button"
              onClick={closeLightbox}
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
