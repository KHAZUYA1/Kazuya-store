import { useState, useEffect } from 'react';
import { getAuthInstance, getDb } from '../lib/firebase';
import { useLanguage } from '../context/LanguageContext';
import {
  PlayCircle,
  Lock,
  ExternalLink,
  TrendingUp,
  X,
  CheckCircle,
  FileCode,
  BookOpen,
  Gift,
  Crown,
  ArrowLeft,
} from 'lucide-react';
import PaymentHandler from '../components/PaymentHandler';

interface CurriculumItem {
  id: string;
  title?: string;
  description?: string;
  desc?: string;
  longDesc?: string;
  url?: string;
  type?: string;
  duration?: string;
  isFree?: boolean;
  order?: number;
}

interface PaymentLinks {
  basic: string;
  premium: string;
  pro: string;
}

const getEmbedUrl = (url: string): string => {
  if (!url) return '';
  if (url.includes('youtube.com/watch?v=')) {
    const id = url.split('watch?v=')[1].split('&')[0];
    return `https://www.youtube.com/embed/${id}`;
  }
  if (url.includes('youtu.be/')) {
    const id = url.split('youtu.be/')[1].split('?')[0];
    return `https://www.youtube.com/embed/${id}`;
  }
  return url;
};

const MemberArea = () => {
  const { currentLang } = useLanguage();
  const cleanLang = String(currentLang || 'id').toLowerCase();

  // 1. STATE MANAGEMENT UTAMA
  const [curriculum, setCurriculum] = useState<CurriculumItem[]>([]);
  const [selectedModule, setSelectedModule] = useState<CurriculumItem | null>(null);
  const [isPayOpen, setIsPayOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState({ name: '', url: '' });
  const [, setPaymentLinks] = useState<PaymentLinks>({
    basic: '',
    premium: '',
    pro: '',
  });
  const [playingVideoUrl, setPlayingVideoUrl] = useState<string | null>(null);
  const [hasUser, setHasUser] = useState(false);
  const [isPremiumUser, setIsPremiumUser] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // 2. CEK STATUS USER & PEMBAYARAN (LAZY AUTH + FIRESTORE)
  useEffect(() => {
    let active = true;
    let unsubscribe: (() => void) | undefined;

    const initAuth = async () => {
      try {
        const [auth, { onAuthStateChanged }, firestoreDb, { doc, getDoc }] =
          await Promise.all([
            getAuthInstance(),
            import('firebase/auth'),
            getDb(),
            import('firebase/firestore'),
          ]);

        if (!active) return;

        unsubscribe = onAuthStateChanged(auth, async (user) => {
          if (!active) return;
          if (user) {
            setHasUser(true);
            try {
              const userDoc = await getDoc(doc(firestoreDb, 'users', user.uid));
              if (active && userDoc.exists()) {
                const userData = userDoc.data() as {
                  status_bayar?: string;
                  role?: string;
                };
                if (
                  userData.status_bayar === 'lunas' ||
                  userData.role === 'admin'
                ) {
                  setIsPremiumUser(true);
                }
              }
            } catch (error) {
              console.error(error);
            }
          } else {
            setHasUser(false);
            setIsPremiumUser(false);
          }
          if (active) setIsLoading(false);
        });
      } catch (error) {
        console.error('Gagal inisialisasi Auth di MemberArea:', error);
        if (active) setIsLoading(false);
      }
    };

    initAuth();
    return () => {
      active = false;
      unsubscribe?.();
    };
  }, []);

  // 3. AMBIL DATA MATERI ASLI DARI DATABASE FIREBASE (LAZY FIRESTORE)
  useEffect(() => {
    let active = true;
    const fetchData = async () => {
      try {
        const [
          firestoreDb,
          { collection, getDocs, doc, getDoc, query, orderBy },
        ] = await Promise.all([getDb(), import('firebase/firestore')]);

        const paySnap = await getDoc(doc(firestoreDb, 'content', 'payment_links'));
        if (active && paySnap.exists()) {
          const data = paySnap.data() as Partial<PaymentLinks>;
          setPaymentLinks({
            basic: data.basic ?? '',
            premium: data.premium ?? '',
            pro: data.pro ?? '',
          });
        }

        const q = query(
          collection(firestoreDb, 'curriculum'),
          orderBy('order', 'asc')
        );
        const snapshot = await getDocs(q);
        if (!active) return;

        const dataModules: CurriculumItem[] = snapshot.docs.map((itemDoc) => ({
          id: itemDoc.id,
          ...(itemDoc.data() as Omit<CurriculumItem, 'id'>),
        }));
        setCurriculum(dataModules);
      } catch (error) {
        console.error('Gagal load materi:', error);
      }
    };

    fetchData();
    return () => {
      active = false;
    };
  }, []);

  const handleAccessContent = (item: CurriculumItem) => {
    if (!item.url) {
      window.alert(
        cleanLang === 'en'
          ? 'Admin has not uploaded the material link for this section yet.'
          : 'Admin belum mengunggah link materi untuk bagian ini.'
      );
      return;
    }
    if (item.type === 'video') {
      setPlayingVideoUrl(getEmbedUrl(item.url));
    } else {
      window.open(item.url, '_blank', 'noopener,noreferrer');
    }
  };

  const getIcon = (type: string | undefined, isUnlocked: boolean) => {
    if (isUnlocked && type === 'video') return <PlayCircle size={32} />;
    switch (type) {
      case 'source_code':
        return <FileCode size={28} />;
      case 'ebook':
        return <BookOpen size={28} />;
      case 'bonus':
        return <Gift size={28} />;
      case 'asset':
        return <Crown size={28} />;
      default:
        return <Lock size={28} />;
    }
  };

  const getBadgeColor = (type: string | undefined) => {
    switch (type) {
      case 'source_code':
        return 'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-950/40 dark:text-blue-400';
      case 'strategy':
        return 'bg-purple-100 text-purple-800 border-purple-200 dark:bg-purple-950/40 dark:text-purple-400';
      case 'bonus':
        return 'bg-pink-100 text-pink-800 border-pink-200 dark:bg-pink-950/40 dark:text-pink-400';
      default:
        return 'bg-slate-200 text-slate-700 border-slate-300 dark:bg-slate-800 dark:text-slate-300';
    }
  };

  // LOADING SCREEN HANDLER
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900 text-cyan-400 font-bold animate-pulse">
        {cleanLang === 'en'
          ? 'Connecting to Server...'
          : 'Menghubungkan ke Server...'}
      </div>
    );
  }

  // KAMUS BAHASA MEMBER AREA (SMART-ASSIST AI + FULLSTACK BLUEPRINT)
  const translations = {
    id: {
      closeMaterial: 'Tutup Materi',
      memberArea: 'Member Area',
      vipActive: '👑 Akses Lengkap (Aktif)',
      trialMember: 'Member Aktif (Akses Dasar)',
      unlockAll: '🔓 BUKA SEMUA MODUL',
      statusLunas: 'STATUS: AKTIF',
      welcomeSultan: 'Selamat Datang di Member Area!',
      welcomeSultanDesc:
        'Seluruh modul kurikulum Smart-Assist AI & Fullstack Web sudah terbuka untuk Anda.',
      bannerBadge: '🛡️ Keamanan Ekosistem & Fondasi Teknis',
      bannerTitle1: 'Hindari Ketergantungan pada Alat Tanpa Dasar Hukum,',
      bannerTitle2: 'Bangun Pemahaman Smart-Assist AI & Fullstack dari Nol!',
      bannerDesc:
        'Mengandalkan platform tanpa privacy policy yang jelas atau sekadar copy-paste hasil AI tanpa validasi sering menimbulkan risiko saat sistem berkembang. Di sini Anda belajar memanfaatkan ekosistem resmi Google Gemini dengan validasi interaktif sekaligus mempelajari kurikulum Fullstack Web & AI Automation langkah demi langkah. Buat akun gratis untuk mengakses modul pembuka.',
      bannerFooter:
        '✓ Tersedia jalur Paket Starter, Builder, hingga Complete Blueprint (VIP) sesuai kebutuhan belajar Anda.',
      claimFreeBtn: '🎁 Daftar Akun Gratis',
      alreadyAccount: 'Sudah punya akun? Login',
      curriculumTitle: 'Kurikulum & Modul Pembelajaran',
      emptyDb:
        'Materi belum ada di database, silakan tambah lewat Dashboard Admin.',
      earlyAccessBadge: '🎁 AKSES AWAL (GRATIS)',
      lockRegisterLabel: 'DAFTAR AKUN DULU',
      lockUpgradeLabel: 'TERKUNCI DI PAKET LANJUTAN',
      peekContent: 'Intip Isi',
      premiumPopupTag: 'MODUL LANJUTAN',
      premiumPopupBtn: '🚀 LIHAT PILIHAN PAKET',
      durationMin: 'Menit',
      btnMaterial: 'AKSES MATERI',
      btnVideo: 'TONTON VIDEO',
      btnEbook: 'BACA / UNDUH',

      bottomBadge: '🚀 TINGKATKAN FONDASI & KEMANDIRIAN TEKNIS',
      bottomTitle1: 'Akses Awal Membantu Pemahaman Dasar,',
      bottomTitle2: 'Kurikulum Lengkap Membantu Praktik Menyeluruh!',
      bottomDesc:
        'Modul awal membantu Anda memahami alur validasi Smart-Assist AI dan keamanan ekosistem resmi. Untuk mempelajari struktur fullstack dari nol, integrasi, deployment, hingga pengemasan aset digital secara lebih lengkap, Anda dapat memilih paket sesuai tahap belajar.',
      tableFreeTitle: '• Dengan Akses Dasar / Awal:',
      tableFreeList: [
        'Mengenal konsep validasi interaktif Smart-Assist AI',
        'Memahami risiko platform tanpa dasar hukum & privacy policy',
        'Akses terbatas ke modul pembuka yang tersedia',
      ],
      tablePremiumTitle: '✓ Dengan Paket Blueprint Lanjutan:',
      tablePremiumList: [
        'Kurikulum Fullstack Web & AI Automation bertahap dari nol',
        'Struktur proyek, integrasi, dan alur deployment yang lebih terarah',
        'Panduan pengemasan produk/aset digital untuk peluang monetisasi',
      ],
      bottomFooter:
        '*Hasil praktik dan monetisasi bergantung pada konsistensi belajar serta penerapan masing-masing peserta.',
      bottomCta: '🚀 LIHAT PAKET SMART-ASSIST AI & FULLSTACK',
    },
    en: {
      closeMaterial: 'Close Material',
      memberArea: 'Member Area',
      vipActive: '👑 Full Access (Active)',
      trialMember: 'Active Member (Starter Access)',
      unlockAll: '🔓 UNLOCK ALL MODULES',
      statusLunas: 'STATUS: ACTIVE',
      welcomeSultan: 'Welcome to the Member Area!',
      welcomeSultanDesc:
        'All Smart-Assist AI & Fullstack Web curriculum modules are unlocked for you.',
      bannerBadge: '🛡️ Ecosystem Safety & Technical Foundations',
      bannerTitle1: 'Avoid Unverified Tools Without Legal Clarity,',
      bannerTitle2: 'Learn Smart-Assist AI & Fullstack From Scratch!',
      bannerDesc:
        'Relying on tools lacking clear privacy policies or blindly copy-pasting AI code without validation can create avoidable risks. Here you learn the official Google Gemini ecosystem with interactive validation alongside a step-by-step Fullstack Web & AI Automation curriculum. Create a free account to access introductory modules.',
      bannerFooter:
        '✓ Available in Starter, Builder, and Complete Blueprint (VIP) tiers tailored to your learning goals.',
      claimFreeBtn: '🎁 Create Free Account',
      alreadyAccount: 'Already have an account? Login',
      curriculumTitle: 'Curriculum & Learning Modules',
      emptyDb:
        'No materials in the database yet, please add them via the Admin Dashboard.',
      earlyAccessBadge: '🎁 STARTER ACCESS (FREE)',
      lockRegisterLabel: 'REGISTER ACCOUNT FIRST',
      lockUpgradeLabel: 'LOCKED IN HIGHER TIER',
      peekContent: 'Peek Content',
      premiumPopupTag: 'EXTENDED MODULE',
      premiumPopupBtn: '🚀 VIEW PACKAGE OPTIONS',
      durationMin: 'Mins',
      btnMaterial: 'ACCESS MATERIAL',
      btnVideo: 'WATCH VIDEO',
      btnEbook: 'READ / DOWNLOAD',

      bottomBadge: '🚀 BUILD STRONGER TECHNICAL FOUNDATIONS',
      bottomTitle1: 'Starter Access Covers Core Concepts,',
      bottomTitle2: 'Full Blueprint Covers End-to-End Practice!',
      bottomDesc:
        'Introductory modules help you grasp interactive AI validation and safer official ecosystems. To explore from-scratch fullstack structure, integration, deployment, and digital asset packaging in depth, choose the tier that matches your pace.',
      tableFreeTitle: '• With Starter / Introductory Access:',
      tableFreeList: [
        'Introduces Smart-Assist AI interactive validation concepts',
        'Highlights risks of unverified tools without clear privacy terms',
        'Access limited to available introductory modules',
      ],
      tablePremiumTitle: '✓ With Full Blueprint Access:',
      tablePremiumList: [
        'Step-by-step Fullstack Web & AI Automation curriculum from scratch',
        'Structured project architecture, integration, and deployment flow',
        'Practical guidance on packaging digital assets for monetization',
      ],
      bottomFooter:
        '*Learning outcomes and monetization efforts vary depending on individual practice and execution.',
      bottomCta: '🚀 VIEW SMART-ASSIST AI & FULLSTACK PACKAGES',
    },
  };

  const t = cleanLang === 'en' ? translations.en : translations.id;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0a0a0a] text-slate-900 dark:text-white font-sans relative">
      {/* MODAL POPUP VIDEO PLAYER */}
      {playingVideoUrl && (
        <div className="fixed inset-0 z-[120] flex flex-col items-center justify-center bg-black/95 backdrop-blur-sm p-4 animate-fade-in">
          <div className="w-full max-w-4xl flex justify-end mb-4">
            <button
              type="button"
              onClick={() => setPlayingVideoUrl(null)}
              className="bg-slate-800 hover:bg-red-600 text-white px-5 py-2.5 rounded-full font-bold transition-all shadow-lg flex items-center gap-2"
            >
              <X size={20} /> {t.closeMaterial}
            </button>
          </div>
          <div className="w-full max-w-4xl bg-black rounded-2xl overflow-hidden shadow-2xl relative border border-slate-800 aspect-video">
            <iframe
              src={playingVideoUrl}
              title="Module Video Player"
              className="w-full h-full"
              allowFullScreen
              allow="autoplay; fullscreen"
            />
          </div>
        </div>
      )}

      {/* POPUP INTIP ISI */}
      {selectedModule && !isPremiumUser && !selectedModule.isFree && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/90 md:bg-black/80 md:backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-700 relative animate-scale-up">
            <button
              type="button"
              onClick={() => setSelectedModule(null)}
              className="absolute top-4 right-4 bg-slate-100 dark:bg-slate-800 p-2 rounded-full hover:bg-red-500 hover:text-white transition z-10"
            >
              <X size={20} />
            </button>
            <div className="h-32 bg-gradient-to-r from-slate-900 to-slate-800 flex items-center justify-center relative overflow-hidden">
              <Lock size={48} className="text-white/10 scale-[3] absolute" />
              <div className="z-10 bg-amber-500/20 text-amber-300 border border-amber-500/50 px-4 py-2 rounded-full flex items-center gap-2 font-bold text-sm">
                <Lock size={16} /> {t.premiumPopupTag}
              </div>
            </div>
            <div className="p-8">
              <h3 className="text-xl font-black mb-4 leading-tight">
                {selectedModule.title}
              </h3>
              <p className="text-slate-600 dark:text-slate-300 mb-8 text-sm leading-relaxed font-medium">
                {selectedModule.longDesc || selectedModule.description}
              </p>
              <button
                type="button"
                onClick={() => {
                  window.location.href = '/#pricing-section';
                }}
                className="w-full py-4 bg-gradient-to-r from-blue-600 to-emerald-500 text-white font-black rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 hover:scale-[1.02]"
              >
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
            <button
              type="button"
              onClick={() => {
                window.location.href = '/';
              }}
              className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition text-slate-500 hover:text-white"
            >
              <ArrowLeft size={24} />
            </button>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-emerald-500 rounded-xl flex items-center justify-center text-white font-black shadow-lg">
                SA
              </div>
              <div className="hidden sm:block">
                <h1 className="font-black text-xl leading-none tracking-tight">
                  {t.memberArea}
                </h1>
                <span
                  className={`text-xs font-bold uppercase ${
                    isPremiumUser ? 'text-emerald-500' : 'text-blue-500'
                  }`}
                >
                  {isPremiumUser ? t.vipActive : t.trialMember}
                </span>
              </div>
            </div>
          </div>
          {!isPremiumUser && (
            <button
              type="button"
              onClick={() => {
                window.location.href = '/#pricing-section';
              }}
              className="bg-gradient-to-r from-blue-600 to-emerald-500 text-white text-xs font-bold px-4 py-2.5 rounded-full"
            >
              {t.unlockAll}
            </button>
          )}
        </div>
      </div>

      <div className="container mx-auto p-4 md:p-8 max-w-4xl">
        {/* BANNER STATUS */}
        {isPremiumUser ? (
          <div className="bg-gradient-to-r from-emerald-600 to-blue-600 rounded-3xl p-8 shadow-2xl mb-12 text-white flex flex-col md:flex-row items-center gap-6 animate-fade-in">
            <Crown size={40} className="text-amber-300 shrink-0" />
            <div className="text-center md:text-left">
              <div className="inline-flex items-center gap-2 bg-amber-300 text-slate-900 px-3 py-1 rounded-full text-xs font-black mb-3">
                <CheckCircle size={14} /> {t.statusLunas}
              </div>
              <h2 className="text-2xl md:text-3xl font-black mb-2">
                {t.welcomeSultan}
              </h2>
              <p className="text-emerald-50 text-sm">{t.welcomeSultanDesc}</p>
            </div>
          </div>
        ) : (
          <div className="bg-gradient-to-br from-slate-900 via-slate-950 to-blue-950 border border-slate-800 rounded-3xl p-6 md:p-10 shadow-2xl mb-12 text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <Crown size={120} />
            </div>
            <div className="relative z-10 text-center md:text-left flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="space-y-3 flex-1 max-w-2xl">
                <span className="bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest inline-block">
                  {t.bannerBadge}
                </span>
                <h2 className="text-xl md:text-3xl font-black tracking-tight leading-tight">
                  {t.bannerTitle1} <br />
                  {t.bannerTitle2}
                </h2>
                <p className="text-xs md:text-sm text-slate-300 leading-relaxed font-medium">
                  {t.bannerDesc}
                </p>
                <div className="text-[11px] text-slate-400 font-bold pt-1">
                  {t.bannerFooter}
                </div>
              </div>

              {!hasUser && (
                <div className="flex flex-col gap-2 shrink-0 w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={() => {
                      window.location.href = '/register';
                    }}
                    className="px-6 py-3.5 bg-gradient-to-r from-blue-600 to-emerald-500 text-white text-xs font-black rounded-xl shadow-lg active:scale-95 transition-transform uppercase tracking-wider"
                  >
                    {t.claimFreeBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      window.location.href = '/login';
                    }}
                    className="text-xs text-slate-400 hover:text-white font-bold underline text-center"
                  >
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
            <div className="text-center py-20 text-slate-500 italic font-bold">
              {t.emptyDb}
            </div>
          ) : (
            curriculum.map((item) => {
              const isUnlocked = Boolean(item.isFree || isPremiumUser);

              let btnBg = 'bg-blue-600 hover:bg-blue-700';
              let btnLabel = t.btnMaterial;
              if (item.type === 'video') {
                btnBg = 'bg-emerald-600 hover:bg-emerald-700';
                btnLabel = t.btnVideo;
              }
              if (item.type === 'ebook') {
                btnBg = 'bg-amber-600 hover:bg-amber-700';
                btnLabel = t.btnEbook;
              }

              return (
                <div
                  key={item.id}
                  className={`relative overflow-hidden group rounded-2xl border-2 transition-all duration-300 ${
                    isUnlocked
                      ? 'bg-white dark:bg-slate-900 border-emerald-500/50 md:shadow-lg'
                      : 'bg-slate-50 dark:bg-[#111] border-slate-200 dark:border-slate-800 opacity-90'
                  }`}
                >
                  <div className="p-5 flex flex-col md:flex-row gap-5 items-start md:items-center justify-between">
                    <div className="flex items-start gap-4 flex-1">
                      <div
                        className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 shadow-sm ${
                          isUnlocked
                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900'
                            : 'bg-white dark:bg-slate-800 text-slate-500'
                        }`}
                      >
                        {getIcon(item.type, isUnlocked)}
                      </div>
                      <div>
                        <h4
                          className={`font-black text-lg mb-1 leading-tight ${
                            isUnlocked
                              ? 'text-slate-900 dark:text-white'
                              : 'text-slate-700 dark:text-slate-400'
                          }`}
                        >
                          {item.title}
                        </h4>
                        <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-1">
                          {item.description || item.desc}
                        </p>
                        <div className="flex flex-wrap gap-2 mt-3">
                          <span
                            className={`text-[10px] font-bold border px-2 py-1 rounded-md ${getBadgeColor(
                              item.type
                            )}`}
                          >
                            {item.duration?.includes(':')
                              ? `⏱ ${item.duration} ${t.durationMin}`
                              : `📦 ${item.duration}`}
                          </span>
                          {item.isFree && (
                            <span className="text-[10px] font-black bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 px-2 py-1 rounded-md">
                              {t.earlyAccessBadge}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="w-full md:w-auto mt-2 md:mt-0">
                      {isUnlocked ? (
                        <button
                          type="button"
                          onClick={() => handleAccessContent(item)}
                          className={`w-full md:w-auto px-6 py-3 text-white text-sm font-bold rounded-xl shadow-md transition-all active:scale-95 flex items-center justify-center gap-2 ${btnBg}`}
                        >
                          {btnLabel}
                        </button>
                      ) : (
                        <div className="flex flex-row md:flex-col items-center md:items-end justify-between gap-3">
                          <div className="flex items-center gap-1.5 text-[10px] font-black text-blue-600 bg-blue-50 border border-blue-200 dark:bg-blue-950/30 dark:text-blue-400 dark:border-blue-900/50 px-2.5 py-1 rounded-md shadow-sm">
                            <Lock size={12} />
                            {!hasUser
                              ? t.lockRegisterLabel
                              : t.lockUpgradeLabel}
                          </div>
                          <button
                            type="button"
                            onClick={() => setSelectedModule(item)}
                            className="text-sm font-bold text-blue-600 hover:underline cursor-pointer flex items-center gap-1"
                          >
                            {t.peekContent} <ExternalLink size={12} />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* KOTAK PENAWARAN LANJUTAN */}
        {!isPremiumUser && (
          <div
            id="special-offer"
            className="bg-gradient-to-br from-slate-900 via-slate-950 to-blue-950 border-2 border-emerald-500/40 p-8 md:p-12 rounded-3xl text-center relative overflow-hidden shadow-[0_0_50px_rgba(16,185,129,0.15)] animate-fade-in"
          >
            <div className="absolute -top-24 -left-24 w-64 h-64 bg-emerald-500/10 blur-[120px] rounded-full" />
            <div className="absolute -bottom-24 -right-24 w-64 h-64 bg-blue-500/10 blur-[120px] rounded-full" />

            <div className="relative z-10 max-w-3xl mx-auto space-y-6">
              <span className="bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest inline-block">
                {t.bottomBadge}
              </span>

              <div className="space-y-3">
                <h3 className="text-xl md:text-3xl font-black text-white tracking-tight leading-tight uppercase">
                  {t.bottomTitle1} <br />
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-300">
                    {t.bottomTitle2}
                  </span>
                </h3>
                <p className="text-xs md:text-sm text-slate-300 max-w-2xl mx-auto leading-relaxed font-medium">
                  {t.bottomDesc}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl mx-auto text-left pt-2">
                <div className="p-4 bg-white/5 rounded-2xl border border-white/5 backdrop-blur-sm">
                  <p className="text-xs font-black text-slate-300 uppercase tracking-wider mb-2">
                    {t.tableFreeTitle}
                  </p>
                  <ul className="text-[11px] text-slate-400 space-y-1.5 font-medium">
                    {t.tableFreeList.map((li: string, index: number) => (
                      <li key={index}>• {li}</li>
                    ))}
                  </ul>
                </div>
                <div className="p-4 bg-emerald-500/5 rounded-2xl border border-emerald-500/20 backdrop-blur-sm">
                  <p className="text-xs font-black text-emerald-400 uppercase tracking-wider mb-2">
                    {t.tablePremiumTitle}
                  </p>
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
                  type="button"
                  onClick={() => {
                    window.location.href = '/#pricing-section';
                  }}
                  className="px-10 py-4 bg-gradient-to-r from-emerald-500 to-blue-600 hover:from-emerald-400 hover:to-blue-500 text-white font-black text-xs md:text-sm rounded-2xl shadow-xl transform active:scale-95 transition-all uppercase tracking-widest border border-emerald-400/50 w-full sm:w-auto"
                >
                  {t.bottomCta}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <PaymentHandler
        isOpen={isPayOpen}
        onClose={() => setIsPayOpen(false)}
        planName={selectedPlan.name}
        paymentUrl={selectedPlan.url}
      />
    </div>
  );
};

export default MemberArea;