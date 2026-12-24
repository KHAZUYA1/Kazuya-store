import React, { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { auth, db } from '../lib/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';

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

  const [brandName, setBrandName] = useState('');
  const [brandSymbol, setBrandSymbol] = useState('');
  const [logoUrl, setLogoUrl] = useState('');
  const [logoError, setLogoError] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLangOpen, setIsLangOpen] = useState(false);

  const [currentUser, setCurrentUser] = useState<any>(null);

  const isEN = currentLang === 'EN';

  const navText = {
    ID: {
      login: 'Login',
      register: 'Daftar Member',
      memberArea: 'Member Area',
      home: 'Beranda',
      offer: 'Blueprint',
      catalog: 'List Produk',
      reviews: 'Testimoni',
      faq: 'FAQ',
    },
    EN: {
      login: 'Login',
      register: 'Sign Up',
      memberArea: 'Member Area',
      home: 'Home',
      offer: 'Blueprint',
      catalog: 'Modules',
      reviews: 'Testimoni',
      faq: 'FAQ',
    },
  };
  const nt = navText[isEN ? 'EN' : 'ID'];

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', handleScroll);

    const fetchSettings = async () => {
      try {
        const docRef = doc(db, 'content', 'general_settings');
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          const data = docSnap.data();
          if (data.siteName) setBrandName(data.siteName);
          if (typeof data.brandSymbol === 'string') setBrandSymbol(data.brandSymbol);
          if (data.logoUrl) {
            setLogoUrl(data.logoUrl);
            setLogoError(false);
          }
        }
      } catch (error) {
        console.error('Gagal memuat pengaturan:', error);
      }
    };

    fetchSettings();

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
    });

    return () => {
      window.removeEventListener('scroll', handleScroll);
      unsubscribe();
    };
  }, []);

  const navLinks = [
    { name: nt.home, href: '#top' },
    { name: nt.offer, href: '#pricing-section' },
    { name: nt.catalog, href: '#catalog' },
    { name: nt.reviews, href: '#testimonials' },
    { name: nt.faq, href: '#faq' },
  ];

  const navigateTo = (e: React.MouseEvent, target: string) => {
    e.preventDefault();
    setIsMenuOpen(false);
    const element = document.querySelector(target);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else if (target === '#top') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const displayBrand = brandName || 'Smart-Assist AI & Fullstack Blueprint';
  const displaySymbol = (brandSymbol.trim() || displayBrand.charAt(0) || 'G')
    .slice(0, 2)
    .toUpperCase();

  const tickerSlides: TickerSlide[] = isEN
    ? [
        {
          badge: 'PROMO',
          message: `Complete Bundle Access for ${displayBrand} — 100% Money-Back Guarantee`,
          badgeClass: 'bg-emerald-400/20 text-emerald-200 border-emerald-300/40',
        },
        {
          badge: 'NEW INFO',
          message: 'Interactive concept validation flow inside the official Google Gemini ecosystem is now live',
          badgeClass: 'bg-cyan-300/20 text-cyan-100 border-cyan-200/40',
        },
        {
          badge: 'SPOTLIGHT',
          message: 'Master fullstack web foundations from scratch & structured AI workflows without guesswork',
          badgeClass: 'bg-amber-300/20 text-amber-200 border-amber-200/40',
        },
        {
          badge: 'OFFER',
          message: 'Starter, Builder & Full Blueprint tiers available — pick what fits your current stage',
          badgeClass: 'bg-indigo-300/20 text-indigo-100 border-indigo-200/40',
        },
      ]
    : [
        {
          badge: 'PROMO SPESIAL',
          message: `Akses Bundle ${displayBrand} Lengkap — Garansi 100% Uang Kembali & Alur Terstruktur`,
          badgeClass: 'bg-emerald-400/20 text-emerald-200 border-emerald-300/40',
        },
        {
          badge: 'INFO TERBARU',
          message: 'Sistem validasi interaktif Smart-Assist AI di ekosistem resmi Google Gemini sudah aktif',
          badgeClass: 'bg-cyan-300/20 text-cyan-100 border-cyan-200/40',
        },
        {
          badge: 'IKLAN UTAMA',
          message: 'Bangun fondasi Fullstack Web dari nol & otomasi kerja cerdas tanpa sekadar copy-paste',
          badgeClass: 'bg-amber-300/20 text-amber-200 border-amber-200/40',
        },
        {
          badge: 'PENAWARAN',
          message: 'Tersedia pilihan paket bertahap sesuai kebutuhan — mulai dari modul dasar hingga lengkap',
          badgeClass: 'bg-indigo-300/20 text-indigo-100 border-indigo-200/40',
        },
      ];

  const renderTickerGroup = (keyPrefix: string) => (
    <div className="flex items-center shrink-0">
      {tickerSlides.map((slide, idx) => (
        <div key={`${keyPrefix}-${idx}`} className="flex items-center shrink-0 mx-5">
          <span
            className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded border mr-2.5 ${slide.badgeClass}`}
          >
            {slide.badge}
          </span>
          <span className="text-[11px] font-bold tracking-wide text-white">
            {slide.message}
          </span>
          <span className="ml-7 text-white/40 select-none">✦</span>
        </div>
      ))}
    </div>
  );

  return (
    <>
      <style>{`
        @keyframes navbarTickerScroll {
          0% {
            transform: translate3d(0%, 0, 0);
          }
          100% {
            transform: translate3d(-50%, 0, 0);
          }
        }
        .animate-navbar-ticker {
          display: flex;
          width: max-content;
          animation: navbarTickerScroll 30s linear infinite;
        }
        .navbar-ticker-box:hover .animate-navbar-ticker {
          animation-play-state: paused;
        }
      `}</style>

      {/* 1. TOP TICKER BAR (IKLAN, INFO TERBARU & PROMO) */}
      <div
        className={`fixed top-0 left-0 w-full h-10 bg-gradient-to-r from-cyan-800 via-teal-800 to-slate-900 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 border-b border-white/15 z-[101] flex items-center overflow-hidden transition-transform duration-500 ${
          scrolled ? '-translate-y-full' : 'translate-y-0'
        }`}
      >
        <div className="navbar-ticker-box w-full overflow-hidden">
          <div className="animate-navbar-ticker whitespace-nowrap flex items-center">
            {renderTickerGroup('group-a')}
            {renderTickerGroup('group-b')}
          </div>
        </div>
      </div>

      {/* 2. NAVBAR UTAMA */}
      <nav
        className={`fixed left-0 w-full z-[100] transition-all duration-500 ${
          scrolled
            ? 'top-0 h-20 sm:h-24 bg-white/95 dark:bg-[#080808]/95 backdrop-blur-md shadow-xl'
            : 'top-10 h-24 sm:h-28 bg-transparent'
        }`}
      >
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 h-full flex items-center justify-between">
          {/* LOGO / BRAND AREA */}
          <a
            href="#top"
            className="flex items-center gap-3 group h-full py-2"
            onClick={(e) => navigateTo(e, '#top')}
          >
            {logoUrl && !logoError ? (
              <div
                className={`relative w-auto flex items-center transform group-hover:scale-105 transition-all duration-300 origin-left border-2 border-emerald-400/70 rounded-xl p-0.5 shadow-md bg-white ${
                  scrolled ? 'h-12 sm:h-14 md:h-16' : 'h-14 sm:h-16 md:h-20'
                }`}
              >
                <img
                  src={logoUrl}
                  alt={displayBrand}
                  onError={() => setLogoError(true)}
                  className="h-full w-auto object-contain rounded-lg"
                />
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <div className="relative w-9 h-9 sm:w-10 sm:h-10 transform group-hover:rotate-6 transition-transform">
                  <div className="relative w-full h-full bg-gradient-to-br from-cyan-500 to-emerald-500 rounded-xl flex items-center justify-center text-slate-950 font-black text-lg shadow-lg">
                    {displaySymbol}
                  </div>
                </div>
                <span className="font-black text-sm sm:text-base md:text-lg tracking-tight text-slate-900 dark:text-white">
                  {displayBrand}
                </span>
              </div>
            )}
          </a>

          {/* NAV LINKS (DESKTOP) */}
          <div className="hidden lg:flex items-center gap-6">
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                onClick={(e) => navigateTo(e, link.href)}
                className="text-sm font-bold text-slate-700 dark:text-slate-200 hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors"
              >
                {link.name}
              </a>
            ))}
          </div>

          {/* CONTROLS (KANAN) */}
          <div className="flex items-center gap-2">
            <div className="hidden md:flex items-center gap-2 mr-2">
              {!currentUser ? (
                <>
                  <button
                    onClick={() => navigate('/login')}
                    className="text-sm font-bold text-slate-700 dark:text-slate-300 hover:text-cyan-600 transition-colors px-3 py-2 rounded-lg"
                  >
                    {nt.login}
                  </button>
                  <button
                    onClick={() => navigate('/register')}
                    className="flex items-center gap-2 px-5 h-10 bg-gradient-to-r from-cyan-600 to-emerald-600 text-white text-xs font-bold rounded-xl shadow-lg hover:scale-105 transition-transform"
                  >
                    {nt.register}
                  </button>
                </>
              ) : (
                <button
                  onClick={() => navigate('/member-area')}
                  className="flex items-center gap-2 px-4 h-10 bg-gradient-to-r from-cyan-600 to-emerald-600 text-white text-xs font-bold rounded-xl shadow-lg hover:scale-105 transition-transform"
                >
                  <span>🚀</span> {nt.memberArea}
                </button>
              )}
            </div>

            <button
              onClick={toggleTheme}
              className="w-10 h-10 rounded-xl flex items-center justify-center shadow-lg active:scale-90 transition border backdrop-blur-md bg-white/80 dark:bg-white/10 text-slate-900 dark:text-white border-slate-200 dark:border-white/10"
            >
              {isDark ? '🌞' : '🌙'}
            </button>

            <div className="relative">
              <button
                onClick={() => setIsLangOpen(!isLangOpen)}
                className="px-3 h-10 rounded-xl shadow-lg active:scale-90 transition border backdrop-blur-md text-xs font-black uppercase flex items-center gap-2 bg-white/80 dark:bg-white/10 text-slate-900 dark:text-white border-slate-200 dark:border-white/10"
              >
                <span>{flags[currentLang]}</span>
                <span className="hidden sm:inline">{currentLang}</span>
              </button>

              {isLangOpen && (
                <div className="absolute right-0 mt-3 w-32 rounded-2xl shadow-2xl border overflow-hidden z-[120] animate-fade-in bg-white dark:bg-[#121212] border-slate-100 dark:border-white/10">
                  {Object.entries(flags)
                    .filter(([code]) => code === 'ID' || code === 'EN')
                    .map(([code, flag]) => (
                      <button
                        key={code}
                        onClick={() => {
                          setLang(code as any);
                          setIsLangOpen(false);
                        }}
                        className="w-full p-3 flex items-center gap-3 transition-colors text-[10px] font-black uppercase text-left text-slate-700 dark:text-white hover:bg-cyan-600 hover:text-white"
                      >
                        <span className="text-base">{flag}</span> {code}
                      </button>
                    ))}
                </div>
              )}
            </div>

            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="relative w-12 h-12 flex flex-col items-center justify-center bg-gradient-to-br from-cyan-600 to-emerald-600 rounded-xl shadow-xl border border-white/20 z-[110] active:scale-95 transition lg:hidden"
            >
              <div className="flex flex-col gap-1.5 transition-all">
                <span
                  className={`w-6 h-0.5 bg-white rounded-full transition-all duration-300 ${
                    isMenuOpen ? 'rotate-45 translate-y-2' : ''
                  }`}
                ></span>
                <span
                  className={`w-6 h-0.5 bg-white rounded-full transition-all duration-300 ${
                    isMenuOpen ? 'opacity-0 scale-0' : ''
                  }`}
                ></span>
                <span
                  className={`w-6 h-0.5 bg-white rounded-full transition-all duration-300 ${
                    isMenuOpen ? '-rotate-45 -translate-y-2' : ''
                  }`}
                ></span>
              </div>
            </button>
          </div>
        </div>
      </nav>

      {/* 3. SIDE-MENU MOBILE */}
      <div
        className={`fixed top-0 left-0 h-full w-[280px] sm:w-[320px] bg-white dark:bg-[#080808] z-[105] shadow-[10px_0_30px_rgba(0,0,0,0.1)] transition-transform duration-500 ease-in-out ${
          isMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col h-full pt-8 px-6 overflow-y-auto custom-scrollbar">
          <div className="flex items-center justify-between mb-10">
            <span className="text-xs font-black text-cyan-500 tracking-widest uppercase">
              MENU UTAMA
            </span>
            <button
              onClick={() => setIsMenuOpen(false)}
              className="w-8 h-8 flex items-center justify-center bg-slate-100 dark:bg-white/5 rounded-lg text-slate-500 hover:bg-rose-500 hover:text-white transition-all shadow-sm"
            >
              ✕
            </button>
          </div>

          <div className="space-y-6 mb-12">
            <p className="text-slate-400 font-black tracking-[0.4em] text-[8px] uppercase border-l-2 border-cyan-500 pl-3">
              Navigation
            </p>
            <div className="flex flex-col gap-4 items-start w-full">
              <div className="w-full mb-4">
                {!currentUser ? (
                  <div className="flex gap-2 w-full">
                    <button
                      onClick={() => {
                        navigate('/login');
                        setIsMenuOpen(false);
                      }}
                      className="flex-1 py-3 bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white rounded-xl font-bold text-sm shadow-sm active:scale-95 transition-transform"
                    >
                      {nt.login}
                    </button>
                    <button
                      onClick={() => {
                        navigate('/register');
                        setIsMenuOpen(false);
                      }}
                      className="flex-1 py-3 bg-gradient-to-r from-cyan-600 to-emerald-600 text-white rounded-xl font-bold text-sm shadow-lg active:scale-95 transition-transform"
                    >
                      {nt.register.split(' ')[0]}
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => {
                      navigate('/member-area');
                      setIsMenuOpen(false);
                    }}
                    className="w-full py-3 bg-gradient-to-r from-cyan-600 to-emerald-600 text-white rounded-xl font-bold shadow-lg flex items-center justify-center gap-2 active:scale-95 transition-transform"
                  >
                    <span>🚀</span> {nt.memberArea}
                  </button>
                )}
              </div>

              {navLinks.map((link) => (
                <a
                  key={link.name}
                  href={link.href}
                  onClick={(e) => navigateTo(e, link.href)}
                  className="text-lg font-bold text-slate-800 dark:text-white hover:text-cyan-600 transition-all"
                >
                  {link.name}
                </a>
              ))}

              {isAdmin && (
                <a
                  href="/kazuya01"
                  className="text-[9px] font-black text-rose-500 px-3 py-1.5 border border-rose-500/20 rounded-lg mt-2 uppercase"
                >
                  🔒 Panel Admin
                </a>
              )}
            </div>
          </div>

          <div className="mt-auto pb-8">
            <p className="text-[7px] text-slate-400 dark:text-slate-600 font-black uppercase tracking-[0.4em] text-center">
              © 2026 {displayBrand}
            </p>
          </div>
        </div>
      </div>
    </>
  );
};

export default Navbar;