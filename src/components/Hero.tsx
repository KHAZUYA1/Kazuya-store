import React, { useEffect, useState, useRef } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import { db } from '../lib/firebase';
import { doc, getDoc } from 'firebase/firestore';

// Import Komponen Penawaran
import GerbangDigitalComplete from './GerbangDigitalComplete';

interface HeroData {
  youtubeUrl: string;
  videoOrientation?: 'landscape' | 'portrait';
  carouselImages: { image: string; title: string }[];
}

const Hero = () => {
  const { currentLang } = useLanguage();

  // @ts-ignore
  const { isDark } = useTheme();

  const [heroData, setHeroData] = useState<HeroData | null>(null);
  const [loading, setLoading] = useState(true);

  // KAMUS MINI HERO: SMART-ASSIST AI + KURIKULUM FULLSTACK WEB & AI AUTOMATION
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
    }
  > = {
    ID: {
      badge: 'Ekosistem Resmi Google Gemini • Aman & Tervalidasi',
      title1: 'Bangun Aplikasi & AI Terarah Pakai',
      typewriter: [
        'Smart-Assist AI',
        'Fullstack Dari Nol',
        'Validasi Interaktif',
        'Ekosistem Gemini',
      ],
      subtitle:
        'Hindari ketergantungan pada platform atau jasa tanpa dasar hukum dan privacy policy yang jelas. Pelajari Smart-Assist AI dengan validasi interaktif sekaligus kurikulum Fullstack Web & AI Automation dari nol.',
      point1: 'Ekosistem resmi & transparan',
      point2: 'Validasi konsep + fondasi kode',
      point3: 'Garansi 100% uang kembali',
      ctaButton: 'Lihat Paket & Blueprint',
      galleryTitle: 'Cuplikan Alur & Modul',
      gallerySubtitle: 'Blueprint & Modules',
      galleryHint: 'Geser atau scroll untuk melihat cuplikan →',
    },
    EN: {
      badge: 'Official Google Gemini Ecosystem • Safe & Validated',
      title1: 'Build Structured Apps & AI With',
      typewriter: [
        'Smart-Assist AI',
        'Fullstack From Scratch',
        'Interactive Validation',
        'Gemini Ecosystem',
      ],
      subtitle:
        'Avoid relying on platforms or services lacking clear legal accountability and privacy standards. Learn interactive validation with Smart-Assist AI alongside a Fullstack Web & AI Automation curriculum from scratch.',
      point1: 'Official & transparent stack',
      point2: 'Concept validation + code basics',
      point3: '100% money-back guarantee',
      ctaButton: 'View Plans & Blueprint',
      galleryTitle: 'Workflow & Module Preview',
      gallerySubtitle: 'Blueprint & Modules',
      galleryHint: 'Drag or scroll to explore →',
    },
  };

  const t = content[currentLang] || content['ID'];

  // STATE TYPEWRITER
  const [text, setText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const [loopNum, setLoopNum] = useState(0);
  const [typingSpeed, setTypingSpeed] = useState(140);
  const words = t.typewriter || ['Smart-Assist AI'];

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

  // DETEKSI JENIS VIDEO
  const isDirectVideo = (url: string) => {
    if (!url) return false;
    return url.includes('firebasestorage') || url.toLowerCase().endsWith('.mp4');
  };

  useEffect(() => {
    const fetchHeroData = async () => {
      try {
        const docRef = doc(db, 'content', 'hero_sections');
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) setHeroData(docSnap.data() as HeroData);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchHeroData();
  }, []);

  const getEmbedUrl = (url: string) => {
    if (!url) return '';
    let videoId = '';
    if (url.includes('v=')) {
      videoId = url.split('v=')[1].split('&')[0];
    } else if (url.includes('youtu.be/')) {
      videoId = url.split('youtu.be/')[1].split('?')[0];
    } else if (url.includes('embed/')) {
      videoId = url.split('embed/')[1].split('?')[0];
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
          : fullText.substring(0, text.length + 1)
      );
      setTypingSpeed(isDeleting ? 50 : 140);
      if (!isDeleting && text === fullText) {
        setTimeout(() => setIsDeleting(true), 2000);
      } else if (isDeleting && text === '') {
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
          scrollRef.current.scrollTo({ left: 0, behavior: 'smooth' });
        } else {
          scrollRef.current.scrollBy({ left: 350, behavior: 'smooth' });
        }
      }
    }, 3000);
    return () => clearInterval(interval);
  }, [isPaused, isLightboxOpen, loading]);

  // Lightbox Handlers
  const openLightbox = (imgUrl: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setLightboxImage(imgUrl);
    setIsLightboxOpen(true);
    setZoomLevel(1.5);
    setPosition({ x: 0, y: 0 });
    setIsPaused(true);
    document.body.style.overflow = 'hidden';
  };
  const closeLightbox = () => {
    setIsLightboxOpen(false);
    setIsPaused(false);
    setZoomLevel(1);
    setPosition({ x: 0, y: 0 });
    document.body.style.overflow = 'auto';
  };
  const handleStart = (e: any) => {
    if (zoomLevel <= 1) return;
    setIsDragging(true);
    const clientX = e.type.includes('touch') ? e.touches[0].clientX : e.clientX;
    const clientY = e.type.includes('touch') ? e.touches[0].clientY : e.clientY;
    setStartPos({ x: clientX - position.x, y: clientY - position.y });
  };
  const handleMove = (e: any) => {
    if (!isDragging || zoomLevel <= 1) return;
    e.preventDefault();
    const clientX = e.type.includes('touch') ? e.touches[0].clientX : e.clientX;
    const clientY = e.type.includes('touch') ? e.touches[0].clientY : e.clientY;
    setPosition({ x: clientX - startPos.x, y: clientY - startPos.y });
  };
  const handleEnd = () => setIsDragging(false);

  const isPortrait = heroData?.videoOrientation === 'portrait';

  // SCROLL PRESISI KE PAKET HARGA
  const scrollToPricing = () => {
    const target =
      document.getElementById('kunci-akses') ||
      document.getElementById('pricing-section') ||
      document.getElementById('penawaran');
    if (target) {
      const yOffset = -100;
      const y = target.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white dark:bg-[#080808] flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <>
      <section
        id="top"
        className="relative w-full min-h-screen bg-white dark:bg-[#080808] transition-colors overflow-hidden"
      >
        {/* Background Gradients */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
          <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] bg-blue-500/10 rounded-full blur-[100px]"></div>
          <div className="absolute bottom-[-10%] left-[-10%] w-[400px] h-[400px] bg-emerald-500/10 rounded-full blur-[100px]"></div>
        </div>

        {/* CONTAINER UTAMA */}
        <div className="max-w-7xl mx-auto px-4 md:px-6 pt-24 md:pt-40 pb-16 flex flex-col gap-12 md:gap-24">
          {/* BAGIAN 1: SPLIT SCREEN (TEXT & VIDEO) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-8 items-center">
            {/* KANAN (VIDEO PLAYER) */}
            <div
              className={`order-1 lg:order-2 w-full flex justify-center relative group ${
                isPortrait ? 'lg:justify-center' : ''
              }`}
            >
              <div
                className={`hidden lg:block absolute bg-gradient-to-r from-blue-600 to-emerald-500 rounded-none blur opacity-25 group-hover:opacity-50 transition duration-1000 ${
                  isPortrait ? 'inset-x-20 inset-y-4' : '-inset-1'
                }`}
              ></div>
              <div
                className={`
                  relative overflow-hidden shadow-2xl z-10
                  -mx-4 w-[calc(100%+2rem)] md:mx-0 md:w-full
                  rounded-none md:rounded-xl
                  border-y md:border border-slate-200 dark:border-white/10
                  bg-black
                  ${isPortrait ? 'aspect-[9/16] md:w-[350px] mx-auto' : 'aspect-video'}
                `}
              >
                {heroData?.youtubeUrl && isDirectVideo(heroData.youtubeUrl) ? (
                  <video
                    key={heroData.youtubeUrl}
                    className="absolute top-0 left-0 w-full h-full object-cover"
                    autoPlay
                    muted
                    loop
                    playsInline
                    controls
                  >
                    <source src={heroData.youtubeUrl} type="video/mp4" />
                    Your browser does not support the video tag.
                  </video>
                ) : (
                  <iframe
                    className="absolute top-0 left-0 w-full h-full"
                    src={getEmbedUrl(heroData?.youtubeUrl || '')}
                    title="Smart-Assist AI & Fullstack Blueprint Video"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                  ></iframe>
                )}
              </div>
            </div>

            {/* KIRI (TEXT HERO) */}
            <div className="order-2 lg:order-1 space-y-6 text-center lg:text-left z-10 mt-4 md:mt-0">
              <div className="inline-block px-4 py-1.5 rounded-full bg-emerald-50/90 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-700/50 backdrop-blur-sm mb-2">
                <span className="text-xs font-bold text-emerald-700 dark:text-emerald-300 tracking-wide uppercase">
                  🛡️ {t.badge}
                </span>
              </div>

              <h1 className="text-3xl sm:text-5xl lg:text-5xl font-black text-slate-900 dark:text-white leading-[1.15] tracking-tight">
                {t.title1} <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-emerald-500 dark:from-blue-400 dark:to-emerald-400">
                  {text}
                  <span className="text-slate-900 dark:text-white animate-pulse">|</span>
                </span>
              </h1>

              <p className="text-slate-600 dark:text-slate-300 text-base md:text-lg lg:max-w-xl mx-auto lg:mx-0 leading-relaxed">
                {t.subtitle}
              </p>

              {/* 3 Poin Keunggulan Singkat */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs font-semibold text-slate-700 dark:text-slate-200 pt-1">
                <div className="px-3 py-2 rounded-xl bg-slate-100/90 dark:bg-white/5 border border-slate-200/80 dark:border-white/10">
                  ✓ {t.point1}
                </div>
                <div className="px-3 py-2 rounded-xl bg-slate-100/90 dark:bg-white/5 border border-slate-200/80 dark:border-white/10">
                  ✓ {t.point2}
                </div>
                <div className="px-3 py-2 rounded-xl bg-slate-100/90 dark:bg-white/5 border border-slate-200/80 dark:border-white/10">
                  ✓ {t.point3}
                </div>
              </div>

              <div className="pt-4 flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                <button
                  onClick={scrollToPricing}
                  className="px-8 py-4 bg-gradient-to-r from-emerald-500 to-blue-600 text-white font-bold rounded-full shadow-lg shadow-emerald-500/25 hover:shadow-emerald-500/40 hover:scale-105 transition-all duration-300 active:scale-95"
                >
                  🚀 {t.ctaButton}
                </button>

                <button
                  onClick={() => scrollRef.current?.scrollIntoView({ behavior: 'smooth' })}
                  className="px-8 py-4 bg-white dark:bg-white/5 text-slate-700 dark:text-white font-bold rounded-full border border-slate-200 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-white/10 transition-all active:scale-95"
                >
                  {t.galleryTitle} ↓
                </button>
              </div>
            </div>
          </div>

          {/* BAGIAN 2: PENAWARAN (GERBANG DIGITAL COMPLETE) */}
          <div id="pricing-section" className="w-full scroll-mt-24">
            <div className="w-full h-px bg-gradient-to-r from-transparent via-slate-200 dark:via-slate-800 to-transparent mb-12"></div>
            <GerbangDigitalComplete isDarkMode={isDark} lang={currentLang} />
          </div>

          {/* BAGIAN 3: GALERI CAROUSEL */}
          <div className="w-full space-y-8 pt-8">
            <div className="flex flex-col md:flex-row justify-between items-end md:items-center px-2 gap-4">
              <div>
                <span className="text-blue-500 font-bold tracking-widest text-sm uppercase block mb-1">
                  {t.gallerySubtitle}
                </span>
                <h3 className="text-slate-900 dark:text-white font-bold text-2xl md:text-3xl">
                  {t.galleryTitle}
                </h3>
              </div>

              <div className="flex items-center gap-2 text-slate-400 text-sm">
                {isPaused && (
                  <span className="text-[10px] font-bold text-white bg-red-500 px-2 py-0.5 rounded-full animate-pulse">
                    PAUSED
                  </span>
                )}
                <span className="hidden md:inline">{t.galleryHint}</span>
              </div>
            </div>

            <div
              ref={scrollRef}
              onMouseEnter={() => setIsPaused(true)}
              onMouseLeave={() => !isLightboxOpen && setIsPaused(false)}
              className="flex gap-4 md:gap-6 overflow-x-auto pb-8 pt-4 hide-scrollbar px-2 cursor-grab active:cursor-grabbing snap-x snap-mandatory"
            >
              {(heroData?.carouselImages || []).map((item, index) => (
                <div
                  key={index}
                  onClick={() => setActiveIndex(index)}
                  className={`
                    snap-center shrink-0
                    w-[85vw] sm:w-[350px] md:w-[400px]
                    aspect-video rounded-2xl md:rounded-3xl overflow-hidden relative
                    border transition-all duration-500 group
                    ${
                      activeIndex === index
                        ? 'border-blue-500 scale-[1.02] shadow-2xl shadow-blue-500/10 ring-2 ring-blue-500/20'
                        : 'border-slate-200 dark:border-white/10 opacity-80 hover:opacity-100'
                    }
                  `}
                >
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />

                  <button
                    onClick={(e) => openLightbox(item.image, e)}
                    className="absolute top-4 right-4 w-10 h-10 flex items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-md z-30 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-blue-600"
                  >
                    🔍
                  </button>

                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent flex flex-col justify-end p-6 translate-y-2 group-hover:translate-y-0 transition-transform">
                    <h4 className="text-white font-bold text-lg md:text-xl tracking-tight leading-tight line-clamp-2 drop-shadow-md">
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
          className="fixed inset-0 z-[150] bg-black/95 backdrop-blur-xl flex flex-col items-center justify-center select-none touch-none animate-in fade-in duration-200"
          onMouseMove={handleMove}
          onMouseUp={handleEnd}
          onTouchMove={handleMove}
          onTouchEnd={handleEnd}
        >
          <div className="absolute top-6 right-6 z-[160] flex items-center gap-4">
            <button
              onClick={closeLightbox}
              className="w-12 h-12 flex items-center justify-center bg-white/10 hover:bg-white/20 rounded-full text-white font-bold transition-colors"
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
                cursor: isDragging ? 'grabbing' : 'grab',
              }}
              className="max-w-full max-h-full object-contain rounded-lg shadow-2xl"
              draggable="false"
            />
          </div>
          <div className="absolute bottom-10 px-6 py-2 bg-black/50 rounded-full text-white/70 text-sm pointer-events-none backdrop-blur-sm">
            Drag to pan • Pinch / Scroll to zoom
          </div>
        </div>
      )}
    </>
  );
};

export default Hero;