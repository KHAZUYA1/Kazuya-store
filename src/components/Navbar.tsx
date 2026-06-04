import React, { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { auth, db } from '../lib/firebase'; 
import { onAuthStateChanged } from 'firebase/auth'; 
import { doc, getDoc } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom'; 
import { Globe, LogOut, MessageCircle } from 'lucide-react'; // ✅ Icon yang dibutuhkan

const Navbar = () => {
  const { t, currentLang, setLang, flags, setCategory } = useLanguage();
  const { isDark, toggleTheme } = useTheme();
  const { isAdmin } = useAuth();
  const navigate = useNavigate();
  
  // ✅ FIX: Default state KOSONG. Hanya akan terisi dari Database Firebase
  const [brandName, setBrandName] = useState("");
  const [logoUrl, setLogoUrl] = useState(""); 
  const [scrolled, setScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLangOpen, setIsLangOpen] = useState(false);
  const [isCategoryOpen, setIsCategoryOpen] = useState(false);
  
  const [currentUser, setCurrentUser] = useState<any>(null);

  // Kamus lokal Navbar
  const navText = {
    ID: { login: "Login", register: "Daftar Member", memberArea: "Member Area" },
    EN: { login: "Login", register: "Sign Up", memberArea: "Member Area" }
  };
  const nt = navText[currentLang === 'EN' ? 'EN' : 'ID'];

  // FETCH DATA DARI DATABASE
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', handleScroll);
    
    const fetchSettings = async () => {
      try {
        const docRef = doc(db, "content", "general_settings");
        const docSnap = await getDoc(docRef);
        
        if (docSnap.exists()) {
          const data = docSnap.data();
          // ✅ Otomatis ganti nama dan logo sesuai yang Mas Yuda ketik di Dashboard Admin
          if (data.siteName) setBrandName(data.siteName);
          if (data.logoUrl) setLogoUrl(data.logoUrl); 
        }
      } catch (error) { console.error("Gagal memuat pengaturan:", error); }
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
    { name: 'Home', href: '#top' },
    { name: 'Katalog', href: '#catalog' },
    { name: 'Testimoni', href: '#testimonials' },
    { name: 'FAQ', href: '#faq' },
    { name: 'Bantuan', href: '#contact' },
  ];

  const categories = [
    { id: 'code', icon: '💻', key: 'catCode' }, 
    { id: 'business', icon: '💼', key: 'catBusiness' },
    { id: 'marketing', icon: '📈', key: 'catMarketing' },
    { id: 'design', icon: '🎨', key: 'catDesign' }, 
    { id: 'development', icon: '⚙️', key: 'catDev' },
    { id: 'other', icon: '📦', key: 'catOther' }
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

  const handleFilter = (cat: string) => {
    setCategory(cat);
    setIsMenuOpen(false);
    const element = document.getElementById('catalog');
    if (element) element.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      {/* 1. RUNNING TEXT BAR */}
      <div className={`fixed top-0 left-0 w-full h-10 bg-blue-600 z-[101] flex items-center transition-transform duration-500 ${
        scrolled ? '-translate-y-full' : 'translate-y-0'
      }`}>
        <div className="whitespace-nowrap flex animate-marquee text-white text-[10px] font-black uppercase tracking-widest">
          <span className="mx-4">🔥 PROMO SPESIAL: Diskon 50% Untuk Semua Produk Digital! • {brandName || "Gerbang Digital"} Official Store • </span>
          <span className="mx-4">💎 E-book & Course dengan pendampingan intensif  • </span>
        </div>
      </div>

      {/* 2. NAVBAR UTAMA */}
      <nav className={`fixed left-0 w-full z-[100] transition-all duration-500 ${
        scrolled ? 'top-0 h-20 sm:h-24 bg-white dark:bg-[#080808] shadow-xl' : 'top-10 h-24 sm:h-28 bg-transparent'
      }`}>
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 h-full flex items-center justify-between">
          
         {/* ✅ LOGO AREA: Menyatu Sempurna dengan Lis Emas (Anti Garis Ganda) */}
          <a href="#" className="flex items-center group h-full py-2" onClick={(e) => navigateTo(e, '#top')}>
            {logoUrl ? (
                // Mengubah bg-slate-900/10 menjadi bg-white agar warna latar belakang kontainer sama persis dengan gambar logo Anda
                <div className={`relative w-auto flex items-center transform group-hover:scale-105 transition-all duration-300 origin-left border-2 border-[#FFD700] rounded-xl p-0.5 shadow-[0_0_15px_rgba(255,215,0,0.25)] bg-white ${
                  scrolled ? 'h-12 sm:h-16 md:h-20' : 'h-16 sm:h-20 md:h-24'
                }`}>
                  <img 
                    src={logoUrl} 
                    alt="Brand Logo" 
                    className="h-full w-auto object-contain rounded-lg"
                  />
                </div>
            ) : brandName ? (
                // ✅ JIKA LOGO KOSONG TAPI NAMA ADA: Tampilkan Simbol Inisial + Teks Nama
                <div className="flex items-center gap-3">
                  <div className="relative w-9 h-9 sm:w-10 sm:h-10 transform group-hover:rotate-12 transition-transform">
                    <div className="relative w-full h-full bg-gradient-to-br from-blue-400 to-indigo-600 rounded-lg flex items-center justify-center text-white font-black text-lg shadow-xl">
                      {brandName.charAt(0).toUpperCase()}
                    </div>
                  </div>
                  <span className="font-bold text-sm sm:text-base md:text-lg uppercase tracking-tighter text-slate-900 dark:text-white">
                    {brandName}
                  </span>
                </div>
            ) : (
                // ✅ JIKA DATABASE BENAR-BENAR KOSONG
                <span className="font-bold text-slate-400 italic text-xs">Loading...</span>
            )}
          </a>

          {/* CONTROLS (KANAN) */}
          <div className="flex items-center gap-2">
            
            {/* TOMBOL MEMBER / LOGIN (DESKTOP) */}
            <div className="hidden md:flex items-center gap-2 mr-2">
              {!currentUser ? (
                <>
                  <button onClick={() => navigate('/login')} className="text-sm font-bold text-slate-700 dark:text-slate-300 hover:text-blue-600 transition-colors px-3 py-2 rounded-lg">
                    {nt.login}
                  </button>
                  <button onClick={() => navigate('/register')} className="flex items-center gap-2 px-5 h-10 bg-gradient-to-r from-blue-600 to-cyan-500 text-white text-xs font-bold rounded-xl shadow-lg hover:scale-105 transition-transform">
                    {nt.register}
                  </button>
                </>
              ) : (
                <button onClick={() => navigate('/member-area')} className="flex items-center gap-2 px-4 h-10 bg-gradient-to-r from-orange-500 to-yellow-500 text-white text-xs font-bold rounded-xl shadow-lg hover:scale-105 transition-transform">
                   <span>🚀</span> {nt.memberArea}
                </button>
              )}
            </div>

            {/* TEMA TOGGLE */}
            <button onClick={toggleTheme} className="w-10 h-10 rounded-xl flex items-center justify-center shadow-lg active:scale-90 transition border backdrop-blur-md bg-white/80 dark:bg-white/10 text-slate-900 dark:text-white border-slate-200 dark:border-white/10">
              {isDark ? '🌞' : '🌙'}
            </button>

           {/* BAHASA TOGGLE */}
            <div className="relative">
              <button onClick={() => setIsLangOpen(!isLangOpen)} className="px-3 h-10 rounded-xl shadow-lg active:scale-90 transition border backdrop-blur-md text-xs font-black uppercase flex items-center gap-2 bg-white/80 dark:bg-white/10 text-slate-900 dark:text-white border-slate-200 dark:border-white/10">
                <span>{flags[currentLang]}</span> 
                <span className="hidden sm:inline">{currentLang}</span>
              </button>
              
              {isLangOpen && (
                <div className="absolute right-0 mt-3 w-32 rounded-2xl shadow-2xl border overflow-hidden z-[120] animate-fade-in bg-white dark:bg-[#121212] border-slate-100 dark:border-white/10">
                  {Object.entries(flags).filter(([code]) => code === 'ID' || code === 'EN').map(([code, flag]) => (
                    <button key={code} onClick={() => { setLang(code as any); setIsLangOpen(false); }} className="w-full p-3 flex items-center gap-3 transition-colors text-[10px] font-black uppercase text-left text-slate-700 dark:text-white hover:bg-blue-500 hover:text-white">
                      <span className="text-base">{flag}</span> {code}
                    </button>
                  ))}
                </div>
              )}
            </div>
            
            {/* HAMBURGER MENU (MOBILE) */}
            <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="relative w-12 h-12 flex flex-col items-center justify-center bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl shadow-xl border border-white/20 z-[110] active:scale-95 transition md:hidden">
              <div className="flex flex-col gap-1.5 transition-all">
                <span className={`w-6 h-0.5 bg-white rounded-full transition-all duration-300 ${isMenuOpen ? 'rotate-45 translate-y-2' : ''}`}></span>
                <span className={`w-6 h-0.5 bg-white rounded-full transition-all duration-300 ${isMenuOpen ? 'opacity-0 scale-0' : ''}`}></span>
                <span className={`w-6 h-0.5 bg-white rounded-full transition-all duration-300 ${isMenuOpen ? '-rotate-45 -translate-y-2' : ''}`}></span>
              </div>
            </button>
          </div>
        </div>
      </nav>

      {/* 3. SIDE-MENU MOBILE */}
      <div className={`fixed top-0 left-0 h-full w-[280px] sm:w-[320px] bg-white dark:bg-[#080808] z-[105] shadow-[10px_0_30px_rgba(0,0,0,0.1)] transition-transform duration-500 ease-in-out ${isMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex flex-col h-full pt-8 px-6 overflow-y-auto custom-scrollbar">
          
          <div className="flex items-center justify-between mb-10">
            <span className="text-xs font-black text-blue-500 tracking-widest uppercase">MENU UTAMA</span>
            <button onClick={() => setIsMenuOpen(false)} className="w-8 h-8 flex items-center justify-center bg-slate-100 dark:bg-white/5 rounded-lg text-slate-500 hover:bg-red-500 hover:text-white transition-all shadow-sm">✕</button>
          </div>

          <div className="space-y-6 mb-12">
            <p className="text-slate-400 font-black tracking-[0.4em] text-[8px] uppercase border-l-2 border-blue-500 pl-3">Navigation</p>
            <div className="flex flex-col gap-4 items-start w-full">
              
              <div className="w-full mb-4">
                {!currentUser ? (
                  <div className="flex gap-2 w-full">
                    <button onClick={() => { navigate('/login'); setIsMenuOpen(false); }} className="flex-1 py-3 bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white rounded-xl font-bold text-sm shadow-sm active:scale-95 transition-transform">{nt.login}</button>
                    <button onClick={() => { navigate('/register'); setIsMenuOpen(false); }} className="flex-1 py-3 bg-gradient-to-r from-blue-600 to-cyan-500 text-white rounded-xl font-bold text-sm shadow-lg active:scale-95 transition-transform">{nt.register.split(" ")[0]}</button>
                  </div>
                ) : (
                  <button onClick={() => { navigate('/member-area'); setIsMenuOpen(false); }} className="w-full py-3 bg-gradient-to-r from-orange-500 to-yellow-500 text-white rounded-xl font-bold shadow-lg flex items-center justify-center gap-2 active:scale-95 transition-transform">
                      <span>🚀</span> {nt.memberArea}
                  </button>
                )}
              </div>

              {navLinks.map((link) => (
                <a key={link.name} href={link.href} onClick={(e) => navigateTo(e, link.href)} className="text-lg font-bold text-slate-800 dark:text-white hover:text-blue-600 transition-all">{link.name}</a>
              ))}

              {isAdmin && <a href="/kazuya01" className="text-[9px] font-black text-red-500 px-3 py-1.5 border border-red-500/20 rounded-lg mt-2 uppercase">🔒 Panel Admin</a>}
            </div>
          </div>
          
          <div className="mt-auto pb-8">
            <p className="text-[7px] text-slate-400 dark:text-slate-600 font-black uppercase tracking-[0.4em] text-center">© 2026 {brandName || "Gerbang Digital"}</p>
          </div>
        </div>
      </div>
    </>
  );
};

export default Navbar;