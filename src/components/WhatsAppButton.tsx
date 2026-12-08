import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const WhatsAppButton = () => {
  const { currentLang } = useLanguage();
  const isEN = currentLang === 'EN';

  const [isVisible, setIsVisible] = useState(false);
  const [showLabel, setShowLabel] = useState(false);
  const [lastScrollY, setLastScrollY] = useState(0);

  const waMessage = encodeURIComponent(
    isEN
      ? 'Hello, I would like to ask about Smart-Assist AI and the Fullstack Web & AI Automation Blueprint.'
      : 'Halo, saya ingin bertanya seputar Smart-Assist AI dan Kurikulum Fullstack Web & AI Automation Blueprint.'
  );

  // 1. LOGIKA SCROLL PINTAR
  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;

      if (currentScrollY < 100) {
        setIsVisible(false);
        setShowLabel(false);
      } else if (currentScrollY > lastScrollY) {
        setIsVisible(false);
        setShowLabel(false);
      } else {
        setIsVisible(true);
      }

      setLastScrollY(currentScrollY);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [lastScrollY]);

  // 2. LOGIKA AUTO-GREETING
  useEffect(() => {
    const timerShow = setTimeout(() => {
      if (window.scrollY > 100) setShowLabel(true);
    }, 3000);

    const timerHide = setTimeout(() => {
      setShowLabel(false);
    }, 10000);

    return () => {
      clearTimeout(timerShow);
      clearTimeout(timerHide);
    };
  }, []);

  return (
    <div
      className={`fixed right-6 z-[100] flex flex-col items-end gap-2 transition-all duration-500 ease-in-out ${
        isVisible
          ? 'bottom-8 opacity-100 translate-y-0'
          : '-bottom-20 opacity-0 translate-y-10 pointer-events-none'
      }`}
    >
      {/* --- BALON CHAT (GREETING) --- */}
      <div
        className={`relative transition-all duration-500 origin-bottom-right ${
          showLabel
            ? 'opacity-100 scale-100 translate-x-0'
            : 'opacity-0 scale-50 translate-x-10 pointer-events-none'
        }`}
      >
        <div className="bg-white dark:bg-slate-800 text-slate-800 dark:text-white p-4 rounded-2xl rounded-tr-none shadow-2xl border border-slate-100 dark:border-slate-700 max-w-[260px] relative">
          <button
            onClick={() => setShowLabel(false)}
            aria-label={isEN ? 'Close greeting' : 'Tutup sapaan'}
            className="absolute -top-2 -left-2 bg-slate-200 dark:bg-slate-700 p-1 rounded-full text-slate-500 hover:text-red-500 transition-colors"
          >
            <X size={12} />
          </button>

          <div className="flex items-center gap-3 mb-2">
            <div className="relative">
              <img
                src="https://upload.wikimedia.org/wikipedia/commons/6/6b/WhatsApp.svg"
                alt="WhatsApp"
                className="w-5 h-5"
              />
              <span className="absolute -bottom-1 -right-1 w-2.5 h-2.5 bg-emerald-500 border-2 border-white rounded-full" />
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase">
                {isEN ? 'Learning Support' : 'Bantuan Belajar'}
              </span>
              <span className="text-xs font-bold">
                {isEN ? 'Smart-Assist AI Team' : 'Tim Smart-Assist AI'}
              </span>
            </div>
          </div>
          <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            {isEN
              ? 'Hi! Need help choosing between Interactive Validation or the Fullstack Web track?'
              : 'Halo! Ada yang bisa kami bantu terkait validasi interaktif atau jalur Fullstack Web dari nol?'}
          </p>
        </div>
        <div className="absolute -bottom-2 right-0 w-4 h-4 bg-white dark:bg-slate-800 transform rotate-45 translate-x-[-15px] translate-y-[-10px] border-b border-r border-slate-100 dark:border-slate-700" />
      </div>

      {/* --- TOMBOL UTAMA --- */}
      <a
        href={`https://wa.me/6282270189045?text=${waMessage}`}
        target="_blank"
        rel="noreferrer"
        onMouseEnter={() => setShowLabel(true)}
        aria-label={isEN ? 'Chat on WhatsApp' : 'Chat via WhatsApp'}
        className="group relative flex items-center justify-center w-14 h-14 md:w-16 md:h-16 bg-[#25D366] hover:bg-[#20bd5a] rounded-full shadow-[0_10px_30px_rgba(37,211,102,0.5)] transition-all duration-300 hover:scale-110 active:scale-90 z-50"
      >
        <span className="absolute inset-0 rounded-full bg-green-400 opacity-75 animate-ping group-hover:animate-none" />

        <img
          src="https://upload.wikimedia.org/wikipedia/commons/6/6b/WhatsApp.svg"
          alt="Chat WhatsApp"
          className="w-8 h-8 md:w-9 md:h-9 drop-shadow-md z-10 transition-transform duration-500 group-hover:rotate-[360deg]"
        />

        <span className="absolute -top-1 -right-1 w-5 h-5 md:w-6 md:h-6 bg-red-500 text-white text-[10px] md:text-xs font-bold rounded-full flex items-center justify-center border-2 border-white shadow-sm animate-bounce">
          1
        </span>
      </a>
    </div>
  );
};

export default WhatsAppButton;