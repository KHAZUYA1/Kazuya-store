import React, { useState, useEffect, useRef } from "react";
import { X, MessageCircle } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";

const WhatsAppButton = () => {
  const { currentLang } = useLanguage();
  const isEN = currentLang === "EN";

  const [isVisible, setIsVisible] = useState(false);
  const [showLabel, setShowLabel] = useState(false);
  const [iconError, setIconError] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const lastScrollYRef = useRef(0);
  const bubbleRef = useRef<HTMLDivElement>(null);

  const waMessage = encodeURIComponent(
    isEN
      ? "Hello, I would like to ask about Smart-Assist AI and the Fullstack Web & AI Automation Blueprint."
      : "Halo, saya ingin bertanya seputar Smart-Assist AI dan Kurikulum Fullstack Web & AI Automation Blueprint.",
  );

  // 1. LOGIKA SCROLL PINTAR (tanpa stale closure)
  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      const prevScrollY = lastScrollYRef.current;

      if (currentScrollY < 120) {
        setIsVisible(false);
        setShowLabel(false);
      } else if (currentScrollY > prevScrollY + 4) {
        setIsVisible(false);
        setShowLabel(false);
      } else if (currentScrollY < prevScrollY - 4) {
        setIsVisible(true);
      }

      lastScrollYRef.current = currentScrollY;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // 2. LOGIKA AUTO-GREETING
  useEffect(() => {
    const timerShow = setTimeout(() => {
      if (window.scrollY > 120) setShowLabel(true);
    }, 3000);

    const timerHide = setTimeout(() => {
      setShowLabel(false);
    }, 10500);

    return () => {
      clearTimeout(timerShow);
      clearTimeout(timerHide);
    };
  }, []);

  const handleBubbleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (window.innerWidth < 768 || !bubbleRef.current) return;
    const rect = bubbleRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: -py * 8, y: px * 10 });
  };

  return (
    <div
      style={{ perspective: "1000px" }}
      className={`wa-font-clean fixed right-4 sm:right-6 z-[60] flex flex-col items-end gap-2.5 transition-all duration-300 ease-out ${
        isVisible
          ? "bottom-24 sm:bottom-24 opacity-100 translate-y-0"
          : "bottom-24 sm:bottom-24 opacity-0 translate-y-8 pointer-events-none"
      }`}
    >
      <style>{`
        .wa-font-artistic {
          font-family: 'Playfair Display', Georgia, serif;
          letter-spacing: -0.01em;
        }
        .wa-font-clean {
          font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
        }
        @keyframes waSheen {
          0% { transform: translateX(-140%) skewX(-18deg); }
          100% { transform: translateX(260%) skewX(-18deg); }
        }
        .wa-sheen {
          position: relative;
          overflow: hidden;
        }
        .wa-sheen::after {
          content: "";
          position: absolute;
          inset: 0;
          width: 42%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.22), transparent);
          animation: waSheen 4.8s ease-in-out infinite;
          pointer-events: none;
        }
      `}</style>

      {/* --- BALON CHAT 3D (GREETING) --- */}
      <div
        ref={bubbleRef}
        onMouseMove={handleBubbleMove}
        onMouseLeave={() => setTilt({ x: 0, y: 0 })}
        style={{
          transform: showLabel
            ? `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) scale(1)`
            : "scale(0.75) translateY(8px)",
          transformStyle: "preserve-3d",
        }}
        className={`relative transition-all duration-300 origin-bottom-right ${
          showLabel
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        }`}
      >
        <div className="wa-sheen bg-white/95 dark:bg-[#0c121b]/95 backdrop-blur-xl text-slate-800 dark:text-white p-4 rounded-2xl rounded-tr-none shadow-[0_20px_48px_rgba(2,6,23,0.45)] border border-cyan-400/30 max-w-[275px] relative">
          <button
            type="button"
            onClick={() => setShowLabel(false)}
            aria-label={isEN ? "Close greeting" : "Tutup sapaan"}
            className="absolute -top-2 -left-2 bg-slate-200 dark:bg-[#16202e] border border-white/10 p-1 rounded-full text-slate-500 hover:text-rose-400 transition-colors"
          >
            <X size={12} />
          </button>

          <div className="flex items-center gap-3 mb-2">
            <div className="relative">
              {!iconError ? (
                <img
                  src="https://upload.wikimedia.org/wikipedia/commons/6/6b/WhatsApp.svg"
                  alt="WhatsApp"
                  onError={() => setIconError(true)}
                  className="w-5 h-5"
                />
              ) : (
                <MessageCircle size={20} className="text-emerald-400" />
              )}
              <span className="absolute -bottom-1 -right-1 w-2.5 h-2.5 bg-emerald-400 border-2 border-[#0c121b] rounded-full" />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-[9px] font-mono font-bold text-cyan-400 uppercase tracking-wider">
                {isEN ? "Learning Support" : "Bantuan Belajar"}
              </span>
              <span className="wa-font-artistic italic font-bold text-sm text-white truncate pr-1">
                {isEN ? "Smart-Assist AI Team" : "Tim Smart-Assist AI"}
              </span>
            </div>
          </div>

          <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            {isEN
              ? "Hi! Need help choosing between Interactive Validation or the Fullstack Web track?"
              : "Halo! Ada yang bisa kami bantu terkait validasi interaktif atau jalur Fullstack Web dari nol?"}
          </p>

          <div className="mt-2.5 flex items-center justify-between text-[10px] font-mono text-emerald-400/90">
            <span>gerbangdigital.my.id</span>
            <span>● Online</span>
          </div>
        </div>
        <div className="absolute -bottom-1.5 right-4 w-3.5 h-3.5 bg-[#0c121b] transform rotate-45 border-b border-r border-cyan-400/30" />
      </div>

      {/* --- TOMBOL UTAMA 3D --- */}
      <a
        href={`https://wa.me/6282270189045?text=${waMessage}`}
        target="_blank"
        rel="noreferrer"
        onMouseEnter={() => setShowLabel(true)}
        aria-label={isEN ? "Chat on WhatsApp" : "Chat via WhatsApp"}
        className="wa-sheen group relative flex items-center justify-center w-14 h-14 md:w-16 md:h-16 bg-gradient-to-br from-emerald-400 via-[#25D366] to-teal-500 hover:brightness-105 rounded-full shadow-[0_14px_34px_rgba(16,185,129,0.45)] ring-2 ring-cyan-300/40 transition-all duration-300 hover:-translate-y-1 hover:scale-105 active:scale-95"
      >
        <span className="absolute inset-0 rounded-full bg-emerald-400/60 animate-ping group-hover:animate-none pointer-events-none" />

        {!iconError ? (
          <img
            src="https://upload.wikimedia.org/wikipedia/commons/6/6b/WhatsApp.svg"
            alt="Chat WhatsApp"
            onError={() => setIconError(true)}
            className="w-8 h-8 md:w-9 md:h-9 drop-shadow-md z-10 transition-transform duration-500 group-hover:rotate-[360deg]"
          />
        ) : (
          <MessageCircle size={28} className="text-slate-950 z-10" />
        )}

        <span className="wa-font-artistic italic font-bold absolute -top-1 -right-1 w-5 h-5 md:w-6 md:h-6 bg-gradient-to-br from-cyan-400 to-emerald-400 text-slate-950 text-[10px] md:text-xs rounded-full flex items-center justify-center border-2 border-[#06090f] shadow-sm">
          1
        </span>
      </a>
    </div>
  );
};

export default WhatsAppButton;