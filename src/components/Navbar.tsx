import React, { useState, useEffect, useRef } from "react";
import { useLanguage } from "../context/LanguageContext";
import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";
import { auth, db } from "../lib/firebase";
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { useNavigate } from "react-router-dom";

interface TickerSlide {
  badge: string;
  message: string;
  badgeClass: string;
}

const Navbar = () => {
  const { currentLang, setLang, flags } = useLanguage();
  const { isDark, toggleTheme } = useTheme();
  const { isAdmin } = useAuth();
  const navigate = useNavigate();

  const [brandName, setBrandName] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [logoError, setLogoError] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeHash, setActiveHash] = useState("#top");
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLangOpen, setIsLangOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);

  const langBoxRef = useRef<HTMLDivElement>(null);
  const isEN = currentLang === "EN";

  const navText = {
    ID: {
      login: "Login",
      register: "Daftar Member",
      memberArea: "Member Area",
      home: "Beranda",
      offer: "Blueprint",
      catalog: "List Produk",
      reviews: "Testimoni",
      faq: "FAQ",
    },
    EN: {
      login: "Login",
      register: "Sign Up",
      memberArea: "Member Area",
      home: "Home",
      offer: "Blueprint",
      catalog: "Modules",
      reviews: "Testimoni",
      faq: "FAQ",
    },
  };
  const nt = navText[isEN ? "EN" : "ID"];

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 36);
    window.addEventListener("scroll", handleScroll, { passive: true });

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsMenuOpen(false);
        setIsLangOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);

    const handleClickOutside = (e: MouseEvent) => {
      if (
        langBoxRef.current &&
        !langBoxRef.current.contains(e.target as Node)
      ) {
        setIsLangOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);

    const fetchSettings = async () => {
      try {
        const docRef = doc(db, "content", "general_settings");
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          const data = docSnap.data();
          if (data.siteName) setBrandName(data.siteName);
          if (data.logoUrl) {
            setLogoUrl(data.logoUrl);
            setLogoError(false);
          }
        }
      } catch (error) {
        console.error("Gagal memuat pengaturan:", error);
      }
    };

    fetchSettings();

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
    });

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handleClickOutside);
      unsubscribe();
    };
  }, []);

  const navLinks = [
    { name: nt.home, href: "#top" },
    { name: nt.offer, href: "#pricing-section" },
    { name: nt.catalog, href: "#catalog" },
    { name: nt.reviews, href: "#testimonials" },
    { name: nt.faq, href: "#faq" },
  ];

  const navigateTo = (e: React.MouseEvent, target: string) => {
    e.preventDefault();
    setActiveHash(target);
    setIsMenuOpen(false);
    const element = document.querySelector(target);
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "start" });
    } else if (target === "#top") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const displayBrand = brandName || "Smart-Assist AI & Fullstack Blueprint";

  const tickerSlides: TickerSlide[] = isEN
    ? [
        {
          badge: "PROMO",
          message: `Complete Bundle Access for ${displayBrand} — 100% Money-Back Guarantee`,
          badgeClass:
            "bg-emerald-400/20 text-emerald-200 border-emerald-300/40",
        },
        {
          badge: "NEW INFO",
          message:
            "Interactive concept validation flow inside the official Google Gemini ecosystem is now live",
          badgeClass: "bg-cyan-300/20 text-cyan-100 border-cyan-200/40",
        },
        {
          badge: "SPOTLIGHT",
          message:
            "Master fullstack web foundations from scratch & structured AI workflows without guesswork",
          badgeClass: "bg-amber-300/20 text-amber-200 border-amber-200/40",
        },
        {
          badge: "OFFER",
          message:
            "Starter, Builder & Full Blueprint tiers available — pick what fits your current stage",
          badgeClass: "bg-indigo-300/20 text-indigo-100 border-indigo-200/40",
        },
      ]
    : [
        {
          badge: "PROMO SPESIAL",
          message: `Akses Bundle ${displayBrand} Lengkap — Garansi 100% Uang Kembali & Alur Terstruktur`,
          badgeClass:
            "bg-emerald-400/20 text-emerald-200 border-emerald-300/40",
        },
        {
          badge: "INFO TERBARU",
          message:
            "Sistem validasi interaktif Smart-Assist AI di ekosistem resmi Google Gemini sudah aktif",
          badgeClass: "bg-cyan-300/20 text-cyan-100 border-cyan-200/40",
        },
        {
          badge: "IKLAN UTAMA",
          message:
            "Bangun fondasi Fullstack Web dari nol & otomasi kerja cerdas tanpa sekadar copy-paste",
          badgeClass: "bg-amber-300/20 text-amber-200 border-amber-200/40",
        },
        {
          badge: "PENAWARAN",
          message:
            "Tersedia pilihan paket bertahap sesuai kebutuhan — mulai dari modul dasar hingga lengkap",
          badgeClass: "bg-indigo-300/20 text-indigo-100 border-indigo-200/40",
        },
      ];

  const renderTickerGroup = (keyPrefix: string) => (
    <div className="flex items-center shrink-0">
      {tickerSlides.map((slide, idx) => (
        <div
          key={`${keyPrefix}-${idx}`}
          className="flex items-center shrink-0 mx-4"
        >
          <span
            className={`text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded border mr-2 shadow-xs ${slide.badgeClass}`}
          >
            {slide.badge}
          </span>
          <span className="text-[11px] font-medium tracking-wide text-white/95">
            {slide.message}
          </span>
          <span className="ml-6 text-emerald-300/50 select-none">✦</span>
        </div>
      ))}
    </div>
  );

  return (
    <>
      <style>{`
        .nav-font-artistic {
          font-family: 'Playfair Display', Georgia, serif;
          letter-spacing: -0.01em;
        }
        .nav-font-clean {
          font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
        }
        @keyframes navbarTickerScroll {
          0% { transform: translate3d(0%, 0, 0); }
          100% { transform: translate3d(-50%, 0, 0); }
        }
        .animate-navbar-ticker {
          display: flex;
          width: max-content;
          animation: navbarTickerScroll 32s linear infinite;
        }
        .navbar-ticker-box:hover .animate-navbar-ticker {
          animation-play-state: paused;
        }
      `}</style>

      {/* 1. TOP TICKER BAR */}
      <div
        className={`nav-font-clean fixed top-0 left-0 w-full h-8 bg-gradient-to-r from-slate-950 via-cyan-950 to-slate-950 border-b border-white/10 z-[101] flex items-center overflow-hidden transition-transform duration-300 ${
          scrolled ? "-translate-y-full" : "translate-y-0"
        }`}
      >
        <div className="navbar-ticker-box w-full overflow-hidden">
          <div className="animate-navbar-ticker whitespace-nowrap flex items-center">
            {renderTickerGroup("group-a")}
            {renderTickerGroup("group-b")}
          </div>
        </div>
      </div>

      {/* 2. NAVBAR UTAMA */}
      <header
        className={`nav-font-clean fixed left-0 w-full z-[100] transition-all duration-300 ${
          scrolled ? "top-2.5 px-2.5 sm:px-6" : "top-8 px-0"
        }`}
      >
        <nav
          className={`mx-auto transition-all duration-300 border ${
            scrolled
              ? "max-w-6xl h-15 rounded-2xl bg-white/90 dark:bg-[#090e16]/92 backdrop-blur-xl border-cyan-400/35 shadow-[0_14px_40px_rgba(6,182,212,0.18)]"
              : "max-w-full h-16 sm:h-[68px] rounded-none bg-white/80 dark:bg-[#06090f]/82 backdrop-blur-md border-x-0 border-t-0 border-slate-200/60 dark:border-white/10"
          }`}
        >
          <div className="max-w-7xl mx-auto px-3 sm:px-6 h-full flex items-center justify-between gap-2">
            {/* LOGO / BRAND AREA */}
            <a
              href="#top"
              className="flex items-center gap-2.5 group min-w-0"
              onClick={(e) => navigateTo(e, "#top")}
            >
              {logoUrl && !logoError ? (
                <div className="h-9 sm:h-10 flex items-center rounded-xl border border-emerald-400/60 p-0.5 bg-white shrink-0 shadow-[0_6px_18px_rgba(16,185,129,0.2)] group-hover:-translate-y-0.5 transition-transform">
                  <img
                    src={logoUrl}
                    alt={displayBrand}
                    onError={() => setLogoError(true)}
                    className="h-full w-auto object-contain rounded-lg"
                  />
                </div>
              ) : (
                <div className="w-8 h-8 sm:w-9 sm:h-9 bg-gradient-to-br from-cyan-500 to-emerald-500 rounded-xl flex items-center justify-center text-slate-950 nav-font-artistic italic font-bold text-base shrink-0 shadow-[0_6px_18px_rgba(16,185,129,0.25)] group-hover:-translate-y-0.5 transition-transform">
                  {displayBrand.charAt(0).toUpperCase()}
                </div>
              )}
              <div className="min-w-0">
                <span className="nav-font-artistic italic font-bold block text-sm sm:text-base tracking-tight text-slate-900 dark:text-white truncate max-w-[160px] sm:max-w-[260px] pr-1 group-hover:text-emerald-400 transition-colors">
                  {displayBrand}
                </span>
                <span className="hidden sm:block text-[9px] font-mono uppercase tracking-wider text-emerald-400/90 leading-none">
                  gerbangdigital.com
                </span>
              </div>
            </a>

            {/* NAV LINKS (DESKTOP) */}
            <div className="hidden lg:flex items-center gap-1 rounded-xl bg-slate-100/80 dark:bg-white/[0.04] p-1 border border-slate-200/70 dark:border-white/10">
              {navLinks.map((link) => {
                const isActive = activeHash === link.href;
                return (
                  <a
                    key={link.name}
                    href={link.href}
                    onClick={(e) => navigateTo(e, link.href)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                      isActive
                        ? "bg-gradient-to-r from-cyan-500/20 to-emerald-500/20 text-emerald-300 border border-emerald-400/35 shadow-xs"
                        : "text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white hover:bg-white/60 dark:hover:bg-white/5"
                    }`}
                  >
                    {link.name}
                  </a>
                );
              })}
            </div>

            {/* CONTROLS (KANAN) */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <div className="hidden md:flex items-center gap-1.5 mr-1">
                {!currentUser ? (
                  <>
                    <button
                      type="button"
                      onClick={() => navigate("/login")}
                      className="text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-cyan-400 px-2.5 py-1.5 rounded-lg transition"
                    >
                      {nt.login}
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate("/register")}
                      className="px-3.5 h-8 bg-gradient-to-r from-cyan-500 to-emerald-500 text-slate-950 text-xs font-extrabold rounded-xl hover:brightness-105 transition shadow-[0_6px_16px_rgba(16,185,129,0.22)]"
                    >
                      {nt.register}
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => navigate("/member-area")}
                    className="px-3.5 h-8 bg-gradient-to-r from-cyan-500 to-emerald-500 text-slate-950 text-xs font-extrabold rounded-xl hover:brightness-105 transition shadow-[0_6px_16px_rgba(16,185,129,0.22)]"
                  >
                    {nt.memberArea}
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={toggleTheme}
                aria-label="Toggle theme"
                className="w-8 h-8 rounded-xl flex items-center justify-center border border-slate-200 dark:border-white/10 bg-white/80 dark:bg-white/5 text-xs hover:border-cyan-500/50 transition"
              >
                {isDark ? "🌞" : "🌙"}
              </button>

              <div className="relative" ref={langBoxRef}>
                <button
                  type="button"
                  onClick={() => setIsLangOpen(!isLangOpen)}
                  className="px-2.5 h-8 rounded-xl border border-slate-200 dark:border-white/10 bg-white/80 dark:bg-white/5 text-[11px] font-bold uppercase flex items-center gap-1.5 hover:border-emerald-500/50 transition"
                >
                  <span>{flags[currentLang]}</span>
                  <span className="hidden sm:inline">{currentLang}</span>
                </button>

                {isLangOpen && (
                  <div className="absolute right-0 mt-2 w-28 rounded-xl shadow-xl border overflow-hidden z-[120] bg-white dark:bg-[#0e141c] border-slate-200 dark:border-white/10">
                    {Object.entries(flags)
                      .filter(([code]) => code === "ID" || code === "EN")
                      .map(([code, flag]) => (
                        <button
                          key={code}
                          type="button"
                          onClick={() => {
                            setLang(code as any);
                            setIsLangOpen(false);
                          }}
                          className="w-full px-3 py-2 flex items-center gap-2 text-[11px] font-bold uppercase text-left hover:bg-emerald-500 hover:text-slate-950 transition"
                        >
                          <span>{flag}</span> {code}
                        </button>
                      ))}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                aria-label="Toggle menu"
                className="w-9 h-9 flex flex-col items-center justify-center gap-1 bg-gradient-to-br from-cyan-500 to-emerald-500 text-slate-950 rounded-xl lg:hidden shadow-[0_6px_16px_rgba(16,185,129,0.22)]"
              >
                <span
                  className={`w-4 h-0.5 bg-slate-950 transition ${isMenuOpen ? "rotate-45 translate-y-1.5" : ""}`}
                />
                <span
                  className={`w-4 h-0.5 bg-slate-950 transition ${isMenuOpen ? "opacity-0" : ""}`}
                />
                <span
                  className={`w-4 h-0.5 bg-slate-950 transition ${isMenuOpen ? "-rotate-45 -translate-y-1.5" : ""}`}
                />
              </button>
            </div>
          </div>
        </nav>
      </header>

      {/* BACKDROP MOBILE */}
      {isMenuOpen && (
        <div
          onClick={() => setIsMenuOpen(false)}
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-[104] lg:hidden"
        />
      )}

      {/* 3. SIDE-MENU MOBILE */}
      <div
        className={`nav-font-clean fixed top-0 left-0 h-full w-[275px] bg-white dark:bg-[#090d12] z-[105] shadow-2xl border-r border-slate-200 dark:border-white/10 transition-transform duration-300 ${
          isMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex flex-col h-full pt-6 px-5 overflow-y-auto">
          <div className="flex items-center justify-between mb-6 pb-3 border-b border-slate-200/70 dark:border-white/10">
            <div>
              <span className="nav-font-artistic italic font-bold block text-base text-emerald-400">
                Gerbang Digital
              </span>
              <span className="text-[10px] font-mono text-slate-400">
                MENU NAVIGASI
              </span>
            </div>
            <button
              type="button"
              onClick={() => setIsMenuOpen(false)}
              className="w-7 h-7 flex items-center justify-center rounded-lg bg-slate-100 dark:bg-white/10 text-xs"
            >
              ✕
            </button>
          </div>

          <div className="flex gap-2 mb-6">
            {!currentUser ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    navigate("/login");
                    setIsMenuOpen(false);
                  }}
                  className="flex-1 py-2.5 bg-slate-100 dark:bg-white/10 rounded-xl font-bold text-xs"
                >
                  {nt.login}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    navigate("/register");
                    setIsMenuOpen(false);
                  }}
                  className="flex-1 py-2.5 bg-gradient-to-r from-cyan-500 to-emerald-500 text-slate-950 rounded-xl font-extrabold text-xs"
                >
                  {nt.register.split(" ")[0]}
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => {
                  navigate("/member-area");
                  setIsMenuOpen(false);
                }}
                className="w-full py-2.5 bg-gradient-to-r from-cyan-500 to-emerald-500 text-slate-950 rounded-xl font-extrabold text-xs"
              >
                {nt.memberArea}
              </button>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            {navLinks.map((link) => {
              const isActive = activeHash === link.href;
              return (
                <a
                  key={link.name}
                  href={link.href}
                  onClick={(e) => navigateTo(e, link.href)}
                  className={`text-sm font-bold px-3 py-2 rounded-xl transition ${
                    isActive
                      ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                      : "text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-white/5"
                  }`}
                >
                  {link.name}
                </a>
              );
            })}

            {isAdmin && (
              <a
                href="/kazuya01"
                className="text-[11px] font-bold text-rose-400 px-3 py-2 border border-rose-500/30 rounded-xl mt-3 uppercase"
              >
                🔒 Panel Admin
              </a>
            )}
          </div>

          <div className="mt-auto pb-6 pt-8">
            <p className="text-[10px] text-slate-400 text-center">
              © 2026 {displayBrand}
            </p>
          </div>
        </div>
      </div>
    </>
  );
};

export default Navbar;
