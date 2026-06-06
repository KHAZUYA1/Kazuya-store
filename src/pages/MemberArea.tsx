import React, { useState, useEffect } from 'react';
import { collection, getDocs, doc, getDoc, query, orderBy } from 'firebase/firestore'; 
import { auth, db } from '../lib/firebase'; 
import { onAuthStateChanged } from 'firebase/auth'; 
import { useLanguage } from '../context/LanguageContext'; // ✅ KONEKSI KE RADAR BAHASA NAVBAR
import { 
  PlayCircle, Lock, ExternalLink,
  TrendingUp, X, CheckCircle,
  FileCode, BookOpen, Gift, Crown, ArrowLeft,
} from 'lucide-react';
import PaymentHandler from '../components/PaymentHandler';

const MemberArea = () => {
  // ✅ AMBIL DATA LANGSUNG MENGGUNAKAN 'currentLang' SESUAI DI LANGUAGE_CONTEXT ANDA!
  const { currentLang } = useLanguage(); 
  
  // Paksa ke huruf kecil ("id" / "en") agar sinkron dengan kunci kamus di bawah
  const cleanLang = String(currentLang || 'id').toLowerCase();

  // 1. STATE MANAGEMENT UTAMA
  const [curriculum, setCurriculum] = useState<any[]>([]);
  const [selectedModule, setSelectedModule] = useState<any>(null);
  const [isPayOpen, setIsPayOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState({ name: "", url: "" });
  const [paymentLinks, setPaymentLinks] = useState({ basic: '', premium: '', pro: '' });
  const [playingVideoUrl, setPlayingVideoUrl] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<any>(null); 
  const [isPremiumUser, setIsPremiumUser] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // 2. CEK STATUS USER & PEMBAYARAN (REAL-TIME)
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setCurrentUser(user);
        try {
          const userDoc = await getDoc(doc(db, "users", user.uid));
          if (userDoc.exists()) {
            const userData = userDoc.data();
            if (userData.status_bayar === "lunas" || userData.role === "admin") {
              setIsPremiumUser(true);
            }
          }
        } catch (error) { console.error(error); }
      } else {
        setCurrentUser(null);
      }
      setIsLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // 3. AMBIL DATA MATERI ASLI DARI DATABASE FIREBASE
  useEffect(() => {
    const fetchData = async () => {
      try {
        const paySnap = await getDoc(doc(db, "content", "payment_links"));
        if (paySnap.exists()) setPaymentLinks(paySnap.data() as any);

        const q = query(collection(db, "curriculum"), orderBy("order", "asc"));
        const snapshot = await getDocs(q);
        const dataModules = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setCurriculum(dataModules); 
      } catch (error) {
        console.error("Gagal load materi:", error);
      }
    };
    fetchData();
  }, []);

  const handleAccessContent = (item: any) => {
    if (!item.url) {
      alert(cleanLang === 'en' ? "Admin has not uploaded the material link for this section yet." : "Admin belum mengunggah link materi untuk bagian ini.");
      return;
    }
    if (item.type === 'video') {
      setPlayingVideoUrl(item.url);
    } else {
      window.open(item.url, "_blank");
    }
  };

  const getIcon = (type: string, isUnlocked: boolean) => {
     if (isUnlocked && type === 'video') return <PlayCircle size={32} />;
     switch(type) {
        case 'source_code': return <FileCode size={28} />;
        case 'ebook': return <BookOpen size={28} />;
        case 'bonus': return <Gift size={28} />;
        case 'asset': return <Crown size={28} />;
        default: return <Lock size={28} />;
     }
  };

  const getBadgeColor = (type: string) => {
     switch(type) {
        case 'source_code': return "bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-950/40 dark:text-blue-400";
        case 'strategy': return "bg-purple-100 text-purple-800 border-purple-200 dark:bg-purple-950/40 dark:text-purple-400";
        case 'bonus': return "bg-pink-100 text-pink-800 border-pink-200 dark:bg-pink-950/40 dark:text-pink-400";
        default: return "bg-slate-200 text-slate-700 border-slate-300 dark:bg-slate-800 dark:text-slate-300";
     }
  };

  // 🛡️ LOADING SCREEN HANDLER (MENDUKUNG MULTI-BAHASA)
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900 text-cyan-400 font-bold animate-pulse">
        {cleanLang === 'en' ? "Connecting to Server..." : "Menghubungkan ke Server..."}
      </div>
    );
  }

  // ✅ KAMUS BAHASA FIX 100% DI BAWAH LOADING (KUNCI UTAMA SUPAYA REAL-TIME BERUBAH)
  const translations: any = {
    id: {
      closeMaterial: "Tutup Materi",
      memberArea: "Member Area",
      vipActive: "👑 Akses VIP (Active)",
      trialMember: "Member Aktif (Trial)",
      unlockAll: "🔓 BUKA SEMUA",
      statusLunas: "STATUS: LUNAS",
      welcomeSultan: "Selamat Datang, Sultan!",
      welcomeSultanDesc: "Seluruh materi kurikulum di database sudah terbuka penuh untuk Anda.",
      bannerBadge: "💡 Fakta Terselubung Industri Digital",
      bannerTitle1: "Banyak yang Merasa Sudah Punya Bisnis Online,",
      bannerTitle2: "Padahal Profit Mereka Diam-diam Habis Dipotong Tagihan Misterius!",
      bannerDesc: "Sadar atau tidak, sebagian besar pebisnis terjebak membayar biaya langganan sistem tanpa akhir yang terus menguras kantong sebelum sempat menikmati untung murni. Saatnya keluar dari jebakan itu dan mulai bangun aset digital mandiri yang sepenuhnya Anda kuasai. Mulai buat akun Anda hari ini secara 100% GRATIS untuk langsung mempelajari 2 Materi Fondasi Inti di bawah.",
      bannerFooter: "🛡️ Siap Pegang Kendali Pasar? Tingkatkan kapasitas bisnis Anda kapan saja lewat pilihan paket resmi: Paket Starter, Builder, atau tingkatkan ke level tertinggi PRO (VIP)!",
      claimFreeBtn: "🎁 Klaim Akses Belajar Gratis",
      alreadyAccount: "Sudah punya akun? Login",
      curriculumTitle: "Kurikulum Lengkap",
      emptyDb: "Materi belum ada di database, silakan tambah lewat Dashboard Admin.",
      earlyAccessBadge: "🎁 AKSES AWAL (100% GRATIS)",
      lockRegisterLabel: "DAFTAR MEMBER DULU SECARA GRATIS", // ✅ REKUES TEKS AMAN
      lockUpgradeLabel: "DAFTAR MEMBER DULU SECARA GRATIS",   
      peekContent: "Intip Isi",
      premiumPopupTag: "KONTEN PREMIUM (VIP)",
      premiumPopupBtn: "🔥 LIHAT PILIHAN PAKET RESMI",
      durationMin: "Menit",
      btnMaterial: "AKSES MATERI",
      btnVideo: "TONTON VIDEO",
      btnEbook: "BACA / DOWNLOAD",
      
      // Bagian Bawah
      bottomBadge: "🚀 LEVEL UP: DARI PENONTON MENJADI PEMILIK SISTEM",
      bottomTitle1: "Akun Gratis Hanya Membuka Mata Anda,",
      bottomTitle2: "Paket Premium Yang Memberikan Anda Kendali Penuh!",
      bottomDesc: "Materi Fondasi Inti gratisan di atas sangat bagus untuk memberikan Anda kesadaran awal. Namun, teori saja tidak akan bisa menghentikan kebocoran profit bisnis Anda. Untuk benar-benar memutus rantai tagihan bulanan vendor, Anda butuh infrastruktur tempur yang matang.",
      tableFreeTitle: "❌ Jika Anda Bertahan di Akun Gratis:",
      tableFreeList: [
        "Hanya paham teori dasar bisnis tanpa eksekusi murni",
        "Bisnis tetap tergantung penuh pada sistem sewa milik orang lain",
        "Tidak mendapatkan source code premium & template siap pakai"
      ],
      tablePremiumTitle: "👑 Setelah Anda Ambil Paket Resmi:",
      tablePremiumList: [
        "Miliki infrastruktur mesin otomatisasi mandiri seumur hidup",
        "Akses ratusan template aplikasi siap guna (Tinggal Pakai)",
        "Pendampingan grup intensif langsung bersama mentor"
      ],
      bottomFooter: "*Tersedia pilihan Paket Starter, Builder, hingga level tertinggi PRO (VIP) sesuai skala kebutuhan bisnis Anda.",
      bottomCta: "🔥 AMBIL LISENSI SISTEM & PUTUS TAGIHAN BULANAN SEKARANG"
    },
    en: {
      closeMaterial: "Close Material",
      memberArea: "Member Area",
      vipActive: "👑 VIP Access (Active)",
      trialMember: "Active Member (Trial)",
      unlockAll: "🔓 UNLOCK ALL",
      statusLunas: "STATUS: PAID IN FULL",
      welcomeSultan: "Welcome Back, Chief!",
      welcomeSultanDesc: "All curriculum materials in the database are fully unlocked and ready for you.",
      bannerBadge: "💡 Hidden Facts of the Digital Industry",
      bannerTitle1: "Many Feel They Already Own an Online Business,",
      bannerTitle2: "Yet Their Profits Are Secretly Drained by Mysterious Subscriptions!",
      bannerDesc: "Whether you realize it or not, most entrepreneurs are trapped paying endless system subscription fees that drain their pockets before they even enjoy pure profit. It's time to break free from that trap and start building independent digital assets that you fully control. Start creating your account today 100% FREE to immediately learn the 2 Core Foundation Materials below.",
      bannerFooter: "🛡️ Ready to Control the Market? Upgrade your business capacity anytime through our official packages: Starter, Builder, or level up to the highest PRO (VIP) package!",
      claimFreeBtn: "🎁 Claim Free Learning Access",
      alreadyAccount: "Already have an account? Login",
      curriculumTitle: "Full Curriculum",
      emptyDb: "No materials in the database yet, please add them via the Admin Dashboard.",
      earlyAccessBadge: "🎁 EARLY ACCESS (100% FREE)",
      lockRegisterLabel: "REGISTER FREE ACCOUNT FIRST",
      lockUpgradeLabel: "REGISTER FREE ACCOUNT FIRST",
      peekContent: "Peek Content",
      premiumPopupTag: "PREMIUM CONTENT (VIP)",
      premiumPopupBtn: "🔥 VIEW OFFICIAL PACKAGES",
      durationMin: "Mins",
      btnMaterial: "ACCESS MATERIAL",
      btnVideo: "WATCH VIDEO",
      btnEbook: "READ / DOWNLOAD",

      // Bagian Bawah
      bottomBadge: "🚀 LEVEL UP: FROM SPECTATOR TO SYSTEM OWNER",
      bottomTitle1: "A Free Account Only Opens Your Eyes,",
      bottomTitle2: "A Premium Package Gives You Full Control!",
      bottomDesc: "The free Core Foundation Materials above are great for giving you initial awareness. However, theory alone will not stop your business profit leaks. To truly break the monthly vendor billing cycle, you need a battle-ready infrastructure.",
      tableFreeTitle: "❌ If You Stay on a Free Account:",
      tableFreeList: [
        "Only understand basic business theories without execution",
        "Your business remains fully dependent on other people's rented systems",
        "No access to premium source code & ready-to-use templates"
      ],
      tablePremiumTitle: "👑 After Upgrading to an Official Package:",
      tablePremiumList: [
        "Own your independent automation engine infrastructure for life",
        "Access hundreds of ready-to-use application templates (Plug & Play)",
        "Lifetime intensive group mentorship directly with mentors"
      ],
      bottomFooter: "*Starter, Builder, up to the highest PRO (VIP) packages are available depending on your business scale.",
      bottomCta: "🔥 CLAIM SYSTEM LICENSE & BREAK MONTHLY BILLS NOW"
    }
  };

  const t = translations[cleanLang] || translations['id'];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0a0a0a] text-slate-900 dark:text-white font-sans relative">
      
      {/* MODAL POPUP VIDEO PLAYER */}
      {playingVideoUrl && (
        <div className="fixed inset-0 z-[120] flex flex-col items-center justify-center bg-black/95 backdrop-blur-sm p-4 animate-fade-in">
          <div className="w-full max-w-4xl flex justify-end mb-4">
             <button onClick={() => setPlayingVideoUrl(null)} className="bg-slate-800 hover:bg-red-600 text-white px-5 py-2.5 rounded-full font-bold transition-all shadow-lg flex items-center gap-2">
                <X size={20} /> {t.closeMaterial}
              </button>
          </div>
          <div className="w-full max-w-4xl bg-black rounded-2xl overflow-hidden shadow-2xl relative border border-slate-800 aspect-video">
              <iframe src={playingVideoUrl} className="w-full h-full" allowFullScreen allow="autoplay; fullscreen"></iframe>
          </div>
        </div>
      )}

      {/* POPUP INTIP ISI */}
      {selectedModule && !isPremiumUser && !selectedModule.isFree && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/90 md:bg-black/80 md:backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-700 relative animate-scale-up">
            <button onClick={() => setSelectedModule(null)} className="absolute top-4 right-4 bg-slate-100 dark:bg-slate-800 p-2 rounded-full hover:bg-red-500 hover:text-white transition z-10"><X size={20} /></button>
            <div className="h-32 bg-gradient-to-r from-slate-900 to-slate-800 flex items-center justify-center relative overflow-hidden">
               <Lock size={48} className="text-white/10 scale-[3] absolute" />
               <div className="z-10 bg-yellow-500/20 text-yellow-400 border border-yellow-500/50 px-4 py-2 rounded-full flex items-center gap-2 font-bold text-sm">
                  <Lock size={16} /> {t.premiumPopupTag}
               </div>
            </div>
            <div className="p-8">
               <h3 className="text-xl font-black mb-4 leading-tight">{selectedModule.title}</h3>
               <p className="text-slate-600 dark:text-slate-300 mb-8 text-sm leading-relaxed font-medium">{selectedModule.longDesc || selectedModule.description}</p>
               <button onClick={() => window.location.href = '/#pricing-section'} className="w-full py-4 bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-black rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 hover:scale-[1.02]">
                 {t.premiumPopupBtn}
               </button>
            </div>
          </div>
        </div>
      )}

      {/* HEADER MEMBER AREA */}
      <div className="bg-white/95 dark:bg-[#111]/95 md:backdrop-blur-md border-b border-slate-200 dark:border-slate-800 p-4 sticky top-0 z-30 shadow-sm">
        <div className="container mx-auto flex justify-between items-center">
          <div className="flex items-center gap-4">
             <button onClick={() => window.location.href = '/'} className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition text-slate-500 hover:text-white"><ArrowLeft size={24} /></button>
             <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-cyan-500 rounded-xl flex items-center justify-center text-white font-black shadow-lg">G</div>
                <div className="hidden sm:block">
                    <h1 className="font-black text-xl leading-none tracking-tight">{t.memberArea}</h1>
                    <span className={`text-xs font-bold uppercase ${isPremiumUser ? 'text-green-500' : 'text-blue-500'}`}>
                      {isPremiumUser ? t.vipActive : t.trialMember}
                    </span>
                </div>
             </div>
          </div>
          {!isPremiumUser && (
            <button onClick={() => window.location.href = '/#pricing-section'} className="bg-gradient-to-r from-orange-500 to-red-600 text-white text-xs font-bold px-4 py-2.5 rounded-full md:animate-pulse">{t.unlockAll}</button>
          )}
        </div>
      </div>

      <div className="container mx-auto p-4 md:p-8 max-w-4xl">
        
        {/* BANNER STATUS */}
        {isPremiumUser ? (
           <div className="bg-gradient-to-r from-green-500 to-emerald-600 rounded-3xl p-8 shadow-2xl mb-12 text-white flex flex-col md:flex-row items-center gap-6 animate-fade-in">
              <Crown size={40} className="text-yellow-300" />
              <div className="text-center md:text-left">
                 <div className="inline-flex items-center gap-2 bg-yellow-400 text-slate-900 px-3 py-1 rounded-full text-xs font-black mb-3"><CheckCircle size={14}/> {t.statusLunas}</div>
                 <h2 className="text-2xl md:text-3xl font-black mb-2">{t.welcomeSultan}</h2>
                 <p className="text-green-100 text-sm">{t.welcomeSultanDesc}</p>
              </div>
           </div>
        ) : (
          <div className="bg-gradient-to-br from-slate-900 via-slate-950 to-blue-950 border border-slate-800 rounded-3xl p-6 md:p-10 shadow-2xl mb-12 text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10"><Crown size={120} /></div>
            <div className="relative z-10 text-center md:text-left flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="space-y-3 flex-1 max-w-2xl">
                <span className="bg-amber-500/10 text-amber-400 border border-amber-500/30 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest inline-block animate-pulse">
                   {t.bannerBadge}
                </span>
                <h2 className="text-xl md:text-3xl font-black tracking-tight leading-tight">
                   {t.bannerTitle1} <br/>{t.bannerTitle2}
                </h2>
                <p className="text-xs md:text-sm text-slate-300 leading-relaxed font-medium">
                   {t.bannerDesc}
                </p>
                <div className="text-[11px] text-slate-400 font-bold pt-1">
                   {t.bannerFooter}
                </div>
              </div>
              
              {!currentUser && (
                <div className="flex flex-col gap-2 shrink-0 w-full sm:w-auto">
                  <button onClick={() => window.location.href = '/register'} className="px-6 py-3.5 bg-gradient-to-r from-blue-600 to-cyan-500 text-white text-xs font-black rounded-xl shadow-lg active:scale-95 transition-transform uppercase tracking-wider">
                     {t.claimFreeBtn}
                  </button>
                  <button onClick={() => window.location.href = '/login'} className="text-xs text-slate-400 hover:text-white font-bold underline text-center">
                     {t.alreadyAccount}
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* --- DAFTAR MATERI DARI DATABASE --- */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8 gap-4">
            <h3 className="text-xl md:text-2xl font-black flex items-center gap-3 text-slate-900 dark:text-white">
                <TrendingUp className="text-blue-600" size={32} /> {t.curriculumTitle}
            </h3>
        </div>

        <div className="grid gap-4 mb-16">
          {curriculum.length === 0 ? (
            <div className="text-center py-20 text-slate-500 italic font-bold">{t.emptyDb}</div>
          ) : (
            curriculum.map((item) => {
              const isUnlocked = item.isFree || isPremiumUser;
              
              let btnBg = "bg-blue-600 hover:bg-blue-700";
              let btnLabel = t.btnMaterial;
              if (item.type === 'video') { btnBg = "bg-green-600 hover:bg-green-700"; btnLabel = t.btnVideo; }
              if (item.type === 'ebook') { btnBg = "bg-orange-500 hover:bg-orange-600"; btnLabel = t.btnEbook; }

              return (
                <div key={item.id} className={`relative overflow-hidden group rounded-2xl border-2 transition-all duration-300 ${isUnlocked ? 'bg-white dark:bg-slate-900 border-green-500/50 md:shadow-lg' : 'bg-slate-50 dark:bg-[#111] border-slate-200 dark:border-slate-800 opacity-90'}`}>
                  <div className="p-5 flex flex-col md:flex-row gap-5 items-start md:items-center justify-between">
                      <div className="flex items-start gap-4 flex-1">
                        <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 shadow-sm ${isUnlocked ? 'bg-green-100 text-green-700 dark:bg-green-900' : 'bg-white dark:bg-slate-800 text-slate-500'}`}>
                           {getIcon(item.type, isUnlocked)}
                        </div>
                        <div>
                           <h4 className={`font-black text-lg mb-1 leading-tight ${isUnlocked ? 'text-slate-900 dark:text-white' : 'text-slate-700 dark:text-slate-400'}`}>{item.title}</h4>
                           <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-1">{item.description || item.desc}</p>
                           <div className="flex flex-wrap gap-2 mt-3">
                              <span className={`text-[10px] font-bold border px-2 py-1 rounded-md ${getBadgeColor(item.type)}`}>
                                 {item.duration?.includes(":") ? `⏱ ${item.duration} ${t.durationMin}` : `📦 ${item.duration}`}
                              </span>
                              {item.isFree && <span className="text-[10px] font-black bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 px-2 py-1 rounded-md">{t.earlyAccessBadge}</span>}
                           </div>
                        </div>
                      </div>

                      <div className="w-full md:w-auto mt-2 md:mt-0">
                         {isUnlocked ? (
                            <button onClick={() => handleAccessContent(item)} className={`w-full md:w-auto px-6 py-3 text-white text-sm font-bold rounded-xl shadow-md transition-all active:scale-95 flex items-center justify-center gap-2 ${btnBg}`}>
                               {btnLabel}
                            </button>
                         ) : (
                            <div className="flex flex-row md:flex-col items-center md:items-end justify-between gap-3">
                               <div className="flex items-center gap-1.5 text-[10px] font-black text-blue-600 bg-blue-50 border border-blue-200 dark:bg-blue-950/30 dark:text-blue-400 dark:border-blue-900/50 px-2.5 py-1 rounded-md shadow-sm">
                                  <Lock size={12} /> 
                                  {!currentUser ? t.lockRegisterLabel : t.lockUpgradeLabel}
                               </div>
                               <button onClick={() => setSelectedModule(item)} className="text-sm font-bold text-blue-600 hover:underline cursor-pointer flex items-center gap-1">{t.peekContent} <ExternalLink size={12}/></button>
                            </div>
                         )}
                      </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* 🔥 KOTAK PENAWARAN PREMIUM */}
        {!isPremiumUser && (
          <div id="special-offer" className="bg-gradient-to-br from-slate-900 via-slate-950 to-blue-950 border-2 border-amber-500/40 p-8 md:p-12 rounded-3xl text-center relative overflow-hidden shadow-[0_0_50px_rgba(245,158,11,0.2)] animate-fade-in">
            <div className="absolute -top-24 -left-24 w-64 h-64 bg-amber-500/10 blur-[120px] rounded-full"></div>
            <div className="absolute -bottom-24 -right-24 w-64 h-64 bg-cyan-500/10 blur-[120px] rounded-full"></div>
            
            <div className="relative z-10 max-w-3xl mx-auto space-y-6">
              <span className="bg-amber-500/10 text-amber-400 border border-amber-500/30 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest inline-block">
                {t.bottomBadge}
              </span>
              
              <div className="space-y-3">
                <h3 className="text-xl md:text-3xl font-black text-white tracking-tight leading-tight uppercase">
                  {t.bottomTitle1} <br />
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-yellow-200">{t.bottomTitle2}</span>
                </h3>
                <p className="text-xs md:text-sm text-slate-300 max-w-2xl mx-auto leading-relaxed font-medium">
                  {t.bottomDesc}
                </p>
              </div>

              {/* Tabel Kontras Dinamis */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl mx-auto text-left pt-2">
                <div className="p-4 bg-white/5 rounded-2xl border border-white/5 backdrop-blur-sm">
                  <p className="text-xs font-black text-slate-400 uppercase tracking-wider mb-2">{t.tableFreeTitle}</p>
                  <ul className="text-[11px] text-slate-400 space-y-1.5 font-medium">
                    {t.tableFreeList.map((li: string, index: number) => (
                      <li key={index}>• {li}</li>
                    ))}
                  </ul>
                </div>
                <div className="p-4 bg-amber-500/5 rounded-2xl border border-amber-500/20 backdrop-blur-sm">
                  <p className="text-xs font-black text-amber-400 uppercase tracking-wider mb-2">{t.tablePremiumTitle}</p>
                  <ul className="text-[11px] text-slate-300 space-y-1.5 font-medium">
                    {t.tablePremiumList.map((li: string, index: number) => (
                      <li key={index}>• {li}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="space-y-4 pt-4">
                <p className="text-xs text-slate-400 font-bold italic">
                  {t.bottomFooter}
                </p>
                <button 
                  onClick={() => window.location.href = '/#pricing-section'} 
                  className="px-10 py-4 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black text-xs md:text-sm rounded-2xl shadow-xl transform active:scale-95 transition-all uppercase tracking-widest border border-amber-400 w-full sm:w-auto"
                >
                  {t.bottomCta}
                </button>
              </div>
            </div>
          </div>
        )}
        
      </div>

      <PaymentHandler isOpen={isPayOpen} onClose={() => setIsPayOpen(false)} planName={selectedPlan.name} paymentUrl={selectedPlan.url} />
    </div>
  );
};

export default MemberArea;