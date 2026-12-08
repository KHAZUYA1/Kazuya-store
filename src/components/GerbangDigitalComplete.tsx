import React, { useState, useEffect } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import {
  AlertTriangle,
  CheckCircle,
  XCircle,
  ShieldCheck,
  Lock,
  ArrowRight,
  PlayCircle,
  Crown,
  Sparkles,
  Terminal,
} from 'lucide-react';
import PaymentHandler from './PaymentHandler';

interface Props {
  isDarkMode: boolean;
  lang: string;
}

const texts = {
  id: {
    manifestoTitle: 'KEAMANAN & KEDAULATAN DI ERA AI',
    manifestoBody: `Menyerahkan data, sistem, atau bisnis ke aplikasi rakitan tanpa dasar hukum dan privacy policy yang jelas adalah risiko yang sering diabaikan.

Mengapa harus bergantung pada platform atau jasa pihak ketiga yang sewaktu-waktu bisa berubah aturan, hilang, atau menyandera asetmu, jika kamu bisa memilih ekosistem resmi dan memahami fondasinya sendiri?

Di era AI, mengandalkan copy-paste kode mentah tanpa paham alur dan validasi keamanan bisa membuatmu bingung saat ada masalah.

Inilah pendekatan yang lebih masuk akal: menggabungkan Smart-Assist AI (sistem validasi interaktif) dengan kurikulum Fullstack Web & AI Automation dari nol—agar kamu bisa bergerak cepat sekaligus memegang kendali.

Bukan sekadar ikut-ikutan tren. Bangun pemahaman, keamanan dasar, dan aset digital yang bisa diarahkan ke monetisasi.`,

    hookTag: '⚠️ PERINGATAN KEAMANAN & KETERGANTUNGAN',
    hookTitle: 'Jangan Serahkan Aset & Bisnis ke Aplikasi Tanpa Dasar Hukum.',
    hookSub: 'Pilih Mana: Ekosistem Resmi + Paham Fondasi atau Bergantung pada Platform Bodong?',
    hookDesc:
      'Banyak jasa pembuatan web/aplikasi dan platform instan tidak memiliki privacy policy atau pertanggungjawaban hukum yang jelas. Di sini, kamu belajar memanfaatkan ekosistem resmi Google Gemini dengan Smart-Assist AI yang melatih validasi kesadaran, sekaligus mempelajari coding web & fullstack dari nol.',

    probTitle: 'Masalah Nyata yang Sering Terjadi',
    prob1: 'Risiko Platform & Jasa Bodong',
    prob1Desc:
      'Banyak aplikasi atau jasa murah tanpa dasar hukum maupun kebijakan privasi yang jelas. Jika platform bermasalah atau tutup, data dan aset digital ikut terancam.',
    prob2: 'Copy-Paste Buta di Era AI',
    prob2Desc:
      'Banyak yang sekadar menyalin hasil AI tanpa memahami struktur dan logika dasarnya. Begitu muncul error atau celah keamanan, langsung buntu dan bingung memperbaikinya.',
    prob3: 'Takut Mulai Coding dari Nol',
    prob3Desc:
      'Merasa pemrograman terlalu sulit? Itu karena sering melompat tanpa peta belajar. Dengan kurikulum bertahap dari nol dan validasi interaktif, pemula bisa membangun fondasi langkah demi langkah.',
    probFooter: 'Prioritaskan keamanan ekosistem resmi dan pemahaman fondasi sebelum membangun aset jangka panjang.',

    solTitle: 'Dua Jalur Terpadu dalam Satu Blueprint:',
    solBrand: 'SMART-ASSIST AI + FULLSTACK WEB',
    solDesc:
      'Dirancang untuk membantu kamu eksekusi cepat berbasis AI tervalidasi sekaligus menguasai dasar pemrograman web agar tidak mudah dibohongi jasa atau platform abal-abal.',
    solList: [
      'Smart-Assist AI (Validasi Interaktif): Melatih kesadaran logika & keamanan di setiap langkah, bukan sekadar copy-paste jawaban mentah.',
      'Ekosistem Resmi Google Gemini: Memanfaatkan alur AI yang jelas dan terarah tanpa mengandalkan platform pihak ketiga yang tidak jelas legalitasnya.',
      'Kurikulum Fullstack Web dari Nol: Mempelajari dasar web, logika aplikasi, integrasi, dan deployment agar mampu membangun & memelihara aset sendiri.',
      'Siap Diarahkan ke Monetisasi: Panduan mengemas produk digital, layanan, atau sistem otomasi yang bisa menghasilkan (hasil bergantung pada praktik masing-masing).',
    ],

    stackTitle: 'Rincian Isi Blueprint & Kurikulum',
    stackList: [
      { item: 'Modul Smart-Assist AI & Validasi Interaktif', value: 'Termasuk' },
      { item: 'Panduan Aman Ekosistem Gemini & Anti Platform Bodong', value: 'Termasuk' },
      { item: 'Kurikulum Fullstack Web & AI Automation (Dari Nol)', value: 'Termasuk' },
      { item: 'Struktur Proyek, Integrasi & Alur Deployment', value: 'Termasuk' },
      { item: 'Panduan Monetisasi & Pengemasan Aset Digital', value: 'Termasuk' },
    ],
    stackTotalLabel: 'NILAI ESTIMASI KURIKULUM & MODUL:',
    stackTotalValue: 'Rp 5.250.000',
    stackBridge: 'Pilih paket sesuai kebutuhan belajarmu dengan akses jelas dan garansi uang kembali.',

    priceTitle: 'Pilih Paket Akses Blueprint',

    freeTitle: 'INGIN CEK AREA MEMBER TERLEBIH DAHULU?',
    freeSub: 'Masuk ke Member Area untuk melihat tampilan sistem dan informasi dasar sebelum menentukan pilihan.',
    freeBtn: 'BUKA MEMBER AREA',

    p1Name: 'PAKET STARTER',
    p1Sub: 'Fondasi Smart-Assist AI & Pengenalan Dasar',
    p1Price: 'Rp 149.000',
    p1Feat: [
      'Pengenalan Smart-Assist AI & Validasi Interaktif',
      'Panduan Keamanan Ekosistem Gemini (Anti Platform Bodong)',
      'Dasar Pola Pikir & Alur Kerja Web/AI',
      'Akses Komunitas & Informasi Dasar',
    ],
    p1Btn: 'AMBIL PAKET STARTER',

    p2Name: 'PAKET BUILDER',
    p2Sub: 'Fokus Kurikulum Fullstack Web dari Nol + Praktik',
    p2Price: 'Rp 560.000',
    p2Feat: [
      'Semua Isi Paket Starter',
      'Kurikulum Fullstack Web dari Nol (Struktur & Logika)',
      'Panduan Integrasi & Deployment Aset Web',
      'Dukungan Grup Diskusi Teknis',
    ],
    p2Btn: 'AMBIL PAKET BUILDER',

    p3Name: 'PAKET COMPLETE BLUEPRINT (VIP)',
    p3Badge: '🔥 PALING LENGKAP',
    p3Sub: 'Smart-Assist AI + Fullstack Web dari Nol + Monetisasi',
    p3Strike: 'Rp 1.890.000',
    p3Price: 'Rp 890.000',
    p3Feat: [
      'FULL AKSES: Smart-Assist AI + Fullstack Web dari Nol',
      'Panduan Lengkap AI Automation & Integrasi Gemini',
      'Blueprint Monetisasi & Pengemasan Produk/Jasa',
      'Prioritas Grup Diskusi & Update Materi Terkait',
      'Dilindungi Garansi 100% Uang Kembali',
    ],
    p3Btn: 'AMBIL COMPLETE BLUEPRINT 🚀',

    guaranteeTitle: 'GARANSI 100% UANG KEMBALI',
    guaranteeDesc:
      'Jika setelah mempelajari materi di dalam paket, kamu merasa isi materi tidak sesuai atau tidak bermanfaat sama sekali, uangmu dapat dikembalikan 100% sesuai ketentuan garansi yang berlaku.',
    closingHead: 'Mulai Bangun Pemahaman & Aset Digital yang Lebih Aman',
    closingText:
      'Pahami fondasinya, hindari risiko platform tanpa dasar hukum,\ndan bangun aset digital yang benar-benar kamu kuasai.',
    finalBtn: 'LIHAT PILIHAN PAKET SEKARANG 🚀',
  },
  en: {
    manifestoTitle: 'SECURITY & SOVEREIGNTY IN THE AI ERA',
    manifestoBody: `Handing data, systems, or business operations to unverified tools without clear legal backing or a privacy policy carries avoidable risk.

Why depend on third-party platforms or services that may change rules, disappear, or lock in your assets when you can use official ecosystems and understand the foundations yourself?

In the AI era, blindly copying and pasting raw AI code without understanding structure or validation can leave you stuck when issues arise.

This blueprint combines Smart-Assist AI (interactive validation) with a from-scratch Fullstack Web & AI Automation curriculum—so you can move fast while staying in control.

Build real understanding, safer foundations, and digital assets aimed at monetization.`,

    hookTag: '⚠️ SECURITY & DEPENDENCY WARNING',
    hookTitle: "Don't Hand Your Assets to Unverified Tools Without Legal Clarity.",
    hookSub: 'Choose: Official Ecosystem + Real Foundations or Risky Third-Party Lock-In?',
    hookDesc:
      'Many cheap web/app services and instant platforms lack a clear privacy policy or legal accountability. Here, you use the official Google Gemini ecosystem with Smart-Assist AI interactive validation while learning web & fullstack development from scratch.',

    probTitle: 'Common Roadblocks Before Building',
    prob1: 'Unverified Platforms & Services',
    prob1Desc:
      'Many tools or low-cost services operate without clear privacy policies or legal accountability. If a platform fails or shuts down, your data and assets are at risk.',
    prob2: 'Blind Copy-Pasting With AI',
    prob2Desc:
      'Copying AI outputs without understanding how things work makes debugging and security checks difficult when something breaks.',
    prob3: 'Hesitation Starting From Scratch',
    prob3Desc:
      'Coding can feel overwhelming without a clear step-by-step path. With structured foundations and interactive validation, beginners can progress steadily.',
    probFooter: 'Prioritize safer official ecosystems and foundational skills before scaling digital assets.',

    solTitle: 'Two Tracks Combined in One Blueprint:',
    solBrand: 'SMART-ASSIST AI + FULLSTACK WEB',
    solDesc:
      'Designed to help you execute faster with validated AI workflows while learning web fundamentals so you are not dependent on sketchy platforms.',
    solList: [
      'Smart-Assist AI (Interactive Validation): Builds logic and safety awareness step by step instead of raw copy-pasting.',
      'Official Google Gemini Ecosystem: Uses clear AI workflows without relying on unverified third-party wrappers.',
      'Fullstack Web From Scratch: Covers web fundamentals, application structure, integration, and deployment.',
      'Monetization Guidance: Practical ways to package digital products, services, or automation (results depend on individual execution).',
    ],

    stackTitle: 'Blueprint & Curriculum Breakdown',
    stackList: [
      { item: 'Smart-Assist AI & Interactive Validation Module', value: 'Included' },
      { item: 'Gemini Ecosystem Safety & Anti-Sketchy Platform Guide', value: 'Included' },
      { item: 'Fullstack Web & AI Automation Curriculum (From Scratch)', value: 'Included' },
      { item: 'Project Architecture, Integration & Deployment Guide', value: 'Included' },
      { item: 'Monetization & Digital Asset Packaging Guide', value: 'Included' },
    ],
    stackTotalLabel: 'ESTIMATED CURRICULUM & MODULE VALUE:',
    stackTotalValue: 'IDR 5,250,000',
    stackBridge: 'Choose the access tier that fits your learning path with clear terms and a money-back guarantee.',

    priceTitle: 'Choose Your Blueprint Access',

    freeTitle: 'WANT TO CHECK THE MEMBER AREA FIRST?',
    freeSub: 'Open the Member Area to inspect the platform layout and basic details before choosing a package.',
    freeBtn: 'OPEN MEMBER AREA',

    p1Name: 'STARTER PACK',
    p1Sub: 'Smart-Assist AI Basics & Core Foundations',
    p1Price: 'IDR 149K',
    p1Feat: [
      'Smart-Assist AI & Interactive Validation Intro',
      'Gemini Ecosystem Safety Guide (Anti-Sketchy Platforms)',
      'Foundational Web/AI Mindset & Workflow',
      'Community Access & Basic Overview',
    ],
    p1Btn: 'GET STARTER PACK',

    p2Name: 'BUILDER PACK',
    p2Sub: 'Fullstack Web From Scratch + Hands-On Flow',
    p2Price: 'IDR 560K',
    p2Feat: [
      'Everything in Starter Pack',
      'Fullstack Web Curriculum From Scratch',
      'Web Asset Integration & Deployment Guide',
      'Technical Discussion Group Support',
    ],
    p2Btn: 'GET BUILDER PACK',

    p3Name: 'COMPLETE BLUEPRINT (VIP)',
    p3Badge: '🔥 MOST COMPLETE',
    p3Sub: 'Smart-Assist AI + Fullstack From Scratch + Monetization',
    p3Strike: 'IDR 1,890K',
    p3Price: 'IDR 890K',
    p3Feat: [
      'FULL ACCESS: Smart-Assist AI + Fullstack From Scratch',
      'AI Automation & Gemini Integration Guide',
      'Monetization & Digital Offer Blueprint',
      'Priority Discussion Group & Related Updates',
      'Protected by 100% Money-Back Guarantee',
    ],
    p3Btn: 'GET COMPLETE BLUEPRINT 🚀',

    guaranteeTitle: '100% MONEY-BACK GUARANTEE',
    guaranteeDesc:
      'If after going through the material you find it unhelpful or not as described, you can request a 100% refund under the stated guarantee terms.',
    closingHead: 'Build Safer Understanding & Digital Assets',
    closingText:
      'Learn the fundamentals, avoid unverified platform risks,\nand build digital assets you truly understand.',
    finalBtn: 'VIEW PACKAGES NOW 🚀',
  },
};

const GerbangDigitalComplete: React.FC<Props> = ({ isDarkMode, lang }) => {
  const t = lang === 'EN' ? texts.en : texts.id;

  const bgBase = isDarkMode ? 'bg-slate-900/95 md:bg-slate-900/80' : 'bg-white/95 md:bg-white/90';
  const textMain = isDarkMode ? 'text-white' : 'text-slate-900';
  const cardBg = isDarkMode
    ? 'bg-slate-800 border-slate-700'
    : 'bg-white border-slate-200 shadow-sm md:shadow-md';

  const manifestoBg = isDarkMode
    ? 'bg-[#0A0A0A] border-white/10'
    : 'bg-slate-50 border-slate-200 shadow-inner';
  const manifestoTitleColor = isDarkMode ? 'text-white' : 'text-slate-900';
  const manifestoBodyColor = isDarkMode ? 'text-slate-300' : 'text-slate-700';

  const [isPayOpen, setIsPayOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState({ name: '', url: '' });

  const [paymentLinks, setPaymentLinks] = useState({
    basic: '',
    premium: '',
    pro: '',
  });

  useEffect(() => {
    const fetchLinks = async () => {
      try {
        const docRef = doc(db, 'content', 'payment_links');
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setPaymentLinks(docSnap.data() as any);
        }
      } catch (error) {
        console.error('Error fetching payment links:', error);
      }
    };
    fetchLinks();
  }, []);

  const handleBuy = (planName: string, type: 'basic' | 'premium' | 'pro', priceValue: number) => {
    if (typeof window !== 'undefined' && (window as any).fbq) {
      (window as any).fbq('track', 'InitiateCheckout', {
        content_name: planName,
        content_category: 'Digital Blueprint',
        value: priceValue,
        currency: 'IDR',
      });
    }

    const url = paymentLinks[type];
    if (!url) {
      alert('⚠️ Link pembayaran belum disetting oleh Admin.');
      return;
    }
    setSelectedPlan({ name: planName, url });
    setIsPayOpen(true);
  };

  const handleFreeAccess = () => {
    if (typeof window !== 'undefined' && (window as any).fbq) {
      (window as any).fbq('track', 'Lead', {
        content_name: 'Buka Member Area',
      });
    }
    window.location.href = '/member';
  };

  const scrollToPricing = () => {
    const pricingSection = document.getElementById('pricing-grid');
    if (pricingSection) pricingSection.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div
      id="pricing-section"
      className={`w-full max-w-7xl mx-auto font-sans transition-colors duration-300 ${bgBase} md:backdrop-blur-xl rounded-none md:rounded-[2.5rem] border-y md:border border-slate-500/20 p-4 lg:p-16 my-8 md:my-16 shadow-none md:shadow-2xl`}
    >
      {/* 0. MANIFESTO / FILOSOFI */}
      <div
        className={`relative overflow-hidden rounded-3xl p-8 md:p-12 mb-16 lg:mb-24 border transition-colors duration-500 ${manifestoBg}`}
      >
        <div className="absolute top-0 right-0 w-[300px] h-[300px] bg-cyan-600/10 rounded-full blur-[100px] pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-[200px] h-[200px] bg-emerald-600/10 rounded-full blur-[80px] pointer-events-none"></div>

        <div className="relative z-10 text-center max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-bold tracking-widest uppercase mb-6">
            <Crown size={14} /> {lang === 'ID' ? 'PRINSIP UTAMA' : 'CORE PRINCIPLE'}
          </div>
          <h2
            className={`text-2xl md:text-5xl font-black mb-8 tracking-tight leading-tight ${manifestoTitleColor}`}
          >
            {t.manifestoTitle}
          </h2>
          <div className="space-y-6">
            <p
              className={`whitespace-pre-line text-base md:text-xl font-medium leading-relaxed italic ${manifestoBodyColor}`}
            >
              "{t.manifestoBody}"
            </p>
          </div>
          <div className="mt-10">
            <div className="h-1 w-24 bg-gradient-to-r from-transparent via-emerald-500/50 to-transparent mx-auto rounded-full"></div>
          </div>
        </div>
      </div>

      {/* 1. HERO HOOK */}
      <div className="text-center mb-10 lg:mb-24 max-w-5xl mx-auto pt-4 md:pt-0">
        <div className="inline-block bg-rose-600/90 text-white text-[10px] lg:text-sm font-bold px-4 py-1.5 rounded-full mb-6 md:animate-pulse border border-rose-500 shadow-lg tracking-wider">
          {t.hookTag}
        </div>
        <h2 className={`text-2xl lg:text-6xl font-black mb-6 leading-tight ${textMain}`}>
          {t.hookTitle} <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-500 to-emerald-500 block mt-2">
            {t.hookSub}
          </span>
        </h2>
        <p
          className={`text-sm lg:text-xl leading-relaxed max-w-4xl mx-auto font-medium ${
            isDarkMode ? 'text-slate-300' : 'text-slate-800'
          }`}
        >
          {t.hookDesc}
        </p>
      </div>

      {/* 2. PROBLEM */}
      <div className={`text-center mb-8 ${textMain}`}>
        <h3 className="text-xl lg:text-3xl font-bold">{t.probTitle}</h3>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-10 mb-16">
        {[
          {
            icon: <XCircle size={40} />,
            title: t.prob1,
            desc: t.prob1Desc,
            color: 'text-rose-500',
          },
          {
            icon: <AlertTriangle size={40} />,
            title: t.prob2,
            desc: t.prob2Desc,
            color: 'text-amber-500',
          },
          {
            icon: <Lock size={40} />,
            title: t.prob3,
            desc: t.prob3Desc,
            color: isDarkMode ? 'text-slate-400' : 'text-gray-500',
          },
        ].map((item, i) => (
          <div
            key={i}
            className={`p-6 lg:p-10 rounded-3xl border ${cardBg} flex flex-col items-center text-center md:hover:border-cyan-500/30 transition-all duration-300 md:hover:-translate-y-2 md:hover:shadow-2xl`}
          >
            <div className={`mb-4 ${item.color} p-4 bg-white/5 rounded-full`}>{item.icon}</div>
            <h4 className={`font-bold text-lg mb-3 ${textMain}`}>{item.title}</h4>
            <p
              className={`text-sm leading-relaxed ${
                isDarkMode ? 'text-slate-300' : 'text-slate-800'
              }`}
            >
              {item.desc}
            </p>
          </div>
        ))}
        <div className="col-span-1 md:col-span-3 mt-2 p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl text-center">
          <p className="text-sm lg:text-lg font-bold text-emerald-500 flex items-center justify-center gap-2">
            <ShieldCheck size={20} /> {t.probFooter}
          </p>
        </div>
      </div>

      {/* 3. SOLUSI & RINCIAN ISI */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16 mb-16">
        <div
          className={`p-8 lg:p-12 rounded-3xl md:rounded-[2.5rem] border border-cyan-500/30 bg-gradient-to-br from-cyan-900/10 to-transparent flex flex-col justify-center relative overflow-hidden`}
        >
          <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/10 rounded-full blur-[80px] pointer-events-none"></div>
          <h3 className={`text-xl lg:text-4xl font-black mb-4 relative z-10 ${textMain}`}>
            {t.solTitle} <br />
            <span className="text-cyan-500 text-2xl lg:text-4xl mt-2 block">{t.solBrand}</span>
          </h3>
          <p
            className={`text-sm lg:text-lg mb-6 italic relative z-10 ${
              isDarkMode ? 'text-slate-300' : 'text-slate-800'
            }`}
          >
            "{t.solDesc}"
          </p>
          <div className="space-y-4 relative z-10">
            {t.solList.map((item, i) => (
              <div
                key={i}
                className="flex items-start gap-3 p-3 rounded-xl bg-white/5 border border-white/10"
              >
                <CheckCircle size={20} className="text-emerald-500 shrink-0 mt-0.5" />
                <span className={`text-xs lg:text-base font-bold ${textMain}`}>{item}</span>
              </div>
            ))}
          </div>
        </div>

        <div
          className={`p-8 lg:p-12 rounded-3xl md:rounded-[2.5rem] border-2 border-dashed ${
            isDarkMode ? 'border-slate-700 bg-slate-800/30' : 'border-slate-300 bg-slate-50'
          } flex flex-col justify-center`}
        >
          <h3 className={`text-lg lg:text-3xl font-bold text-center mb-8 ${textMain}`}>
            {t.stackTitle}
          </h3>
          <div className="space-y-4 mb-8">
            {t.stackList.map((item, i) => (
              <div
                key={i}
                className="flex justify-between items-center text-xs lg:text-lg border-b border-gray-500/20 pb-3"
              >
                <span
                  className={`text-left font-bold ${
                    isDarkMode ? 'text-slate-300' : 'text-slate-700'
                  }`}
                >
                  {item.item}
                </span>
                <span className={`font-black whitespace-nowrap ml-2 text-right text-emerald-500`}>
                  {item.value}
                </span>
              </div>
            ))}
          </div>
          <div className="text-center bg-slate-500/10 p-6 rounded-2xl mb-4">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-[0.2em] mb-2">
              {t.stackTotalLabel}
            </p>
            <p className="text-3xl lg:text-5xl font-black text-slate-400 line-through decoration-rose-500 decoration-2 md:decoration-4">
              {t.stackTotalValue}
            </p>
            <p className="text-xs lg:text-sm text-slate-500 dark:text-slate-400 mt-3">
              {t.stackBridge}
            </p>
          </div>
        </div>
      </div>

      {/* 4. PRICING */}
      <div id="kunci-akses" className={`text-center mb-10 scroll-mt-32 ${textMain}`}>
        <h3 className="text-2xl lg:text-5xl font-black uppercase tracking-tight">
          {t.priceTitle}
        </h3>
      </div>

      {/* MEMBER AREA ACCESS BANNER */}
      <div className="max-w-4xl mx-auto mb-10 md:hover:scale-[1.02] transition-transform duration-300">
        <div className="bg-gradient-to-r from-cyan-600 to-emerald-600 rounded-3xl p-[2px]">
          <div
            className={`rounded-[22px] p-6 md:p-8 ${
              isDarkMode ? 'bg-slate-900' : 'bg-white'
            } flex flex-col md:flex-row items-center justify-between gap-6`}
          >
            <div className="text-center md:text-left flex-1">
              <div className="inline-flex items-center gap-2 bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full text-xs font-bold mb-3 border border-emerald-200">
                <CheckCircle size={14} /> MEMBER PORTAL
              </div>
              <h4 className="text-xl md:text-2xl font-black text-slate-800 dark:text-white mb-2">
                {t.freeTitle}
              </h4>
              <p className="text-slate-600 dark:text-slate-300 text-xs md:text-base">{t.freeSub}</p>
            </div>
            <button
              onClick={handleFreeAccess}
              className="w-full md:w-auto px-6 py-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer relative z-10 whitespace-normal md:whitespace-nowrap text-center"
            >
              <PlayCircle size={20} className="shrink-0" /> {t.freeBtn}
            </button>
          </div>
        </div>
      </div>

      {/* PRICING GRID */}
      <div
        id="pricing-grid"
        className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-end mb-24 relative px-2"
      >
        {/* STARTER */}
        <div
          className={`rounded-3xl md:rounded-[2rem] p-6 lg:p-10 border ${cardBg} h-full flex flex-col justify-between`}
        >
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-cyan-500 mb-2">
              <Sparkles size={14} /> JALUR VALIDASI AI
            </div>
            <h4 className="font-bold text-slate-700 dark:text-slate-200 text-lg lg:text-2xl mb-1">
              {t.p1Name}
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-400 mb-6 font-bold">{t.p1Sub}</p>
            <div className="text-3xl lg:text-5xl font-black mb-6 text-slate-900 dark:text-white">
              {t.p1Price}
            </div>
            <ul className="space-y-3 mb-8 text-left">
              {t.p1Feat.map((f, i) => (
                <li
                  key={i}
                  className="flex gap-3 text-xs lg:text-base font-bold text-slate-700 dark:text-slate-300"
                >
                  <span className="text-emerald-500">•</span> {f}
                </li>
              ))}
            </ul>
          </div>
          <button
            onClick={() => handleBuy(t.p1Name, 'basic', 149000)}
            className="w-full py-4 rounded-xl font-bold text-white bg-emerald-600 hover:bg-emerald-700 transition-all active:scale-95"
          >
            {t.p1Btn}
          </button>
        </div>

        {/* BUILDER */}
        <div
          className={`rounded-3xl md:rounded-[2rem] p-6 lg:p-10 border ${cardBg} h-full flex flex-col justify-between`}
        >
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-500 mb-2">
              <Terminal size={14} /> FONDASI DARI NOL
            </div>
            <h4 className="font-bold text-slate-700 dark:text-slate-200 text-lg lg:text-2xl mb-1">
              {t.p2Name}
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-400 mb-6 font-bold">{t.p2Sub}</p>
            <div className="text-3xl lg:text-5xl font-black mb-6 text-slate-900 dark:text-white">
              {t.p2Price}
            </div>
            <ul className="space-y-3 mb-8 text-left">
              {t.p2Feat.map((f, i) => (
                <li
                  key={i}
                  className="flex gap-3 text-xs lg:text-base font-bold text-slate-700 dark:text-slate-300"
                >
                  <span className="text-blue-500">•</span> {f}
                </li>
              ))}
            </ul>
          </div>
          <button
            onClick={() => handleBuy(t.p2Name, 'premium', 560000)}
            className="w-full py-4 rounded-xl font-bold text-white bg-blue-600 hover:bg-blue-700 transition-all active:scale-95"
          >
            {t.p2Btn}
          </button>
        </div>

        {/* COMPLETE BLUEPRINT */}
        <div
          className={`relative rounded-3xl md:rounded-[2.5rem] p-8 lg:p-12 border-2 border-emerald-500 shadow-none md:shadow-[0_0_60px_rgba(16,185,129,0.2)] ${
            isDarkMode ? 'bg-slate-800' : 'bg-white'
          } transform lg:-translate-y-8 z-10 flex flex-col justify-between h-full`}
        >
          <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-gradient-to-r from-cyan-600 to-emerald-600 text-white text-xs lg:text-base font-bold px-6 lg:px-10 py-2 lg:py-3 rounded-full shadow-lg whitespace-nowrap tracking-wide">
            {t.p3Badge}
          </div>
          <div>
            <div className="text-center mb-6 mt-4">
              <h4 className="font-black text-emerald-600 dark:text-emerald-400 text-xl lg:text-3xl">
                {t.p3Name}
              </h4>
              <p className="text-xs lg:text-base text-slate-600 dark:text-slate-300 mb-4 font-black">
                {t.p3Sub}
              </p>
              <div className="flex flex-col items-center justify-center gap-1">
                <span className="text-xs lg:text-base text-slate-500 line-through font-bold">
                  {t.p3Strike}
                </span>
                <span className="text-4xl lg:text-6xl font-black text-slate-900 dark:text-white">
                  {t.p3Price}
                </span>
              </div>
            </div>
            <ul className="space-y-4 mb-10 text-left">
              {t.p3Feat.map((f, i) => (
                <li
                  key={i}
                  className="flex gap-3 items-start text-xs lg:text-lg font-bold text-slate-800 dark:text-slate-100"
                >
                  <CheckCircle size={24} className="text-emerald-500 shrink-0 mt-0.5" />{' '}
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          </div>
          <button
            onClick={() => handleBuy(t.p3Name, 'pro', 890000)}
            className="w-full py-5 bg-gradient-to-r from-cyan-600 to-emerald-600 text-white font-bold rounded-2xl shadow-lg md:hover:scale-105 transition text-lg lg:text-xl tracking-wide flex items-center justify-center gap-2"
          >
            {t.p3Btn} <ArrowRight size={24} />
          </button>
        </div>
      </div>

      {/* 5. GARANSI & CLOSING */}
      <div className="text-center border-t border-slate-500/20 pt-10">
        <div className="inline-block p-6 rounded-3xl bg-emerald-500/5 border border-emerald-500/20 mb-8 max-w-4xl mx-auto">
          <div className="flex items-center justify-center gap-3 mb-2">
            <ShieldCheck size={32} className="text-emerald-500" />
            <h4 className="font-bold text-xl lg:text-3xl text-emerald-600">
              {t.guaranteeTitle}
            </h4>
          </div>
          <p
            className={`text-sm lg:text-xl leading-relaxed font-medium ${
              isDarkMode ? 'text-slate-300' : 'text-slate-700'
            }`}
          >
            {t.guaranteeDesc}
          </p>
        </div>
        <div className="max-w-4xl mx-auto">
          <h3 className={`text-xl lg:text-5xl font-black mb-6 ${textMain}`}>{t.closingHead}</h3>
          <p
            className={`whitespace-pre-line text-lg lg:text-2xl mb-8 leading-relaxed font-medium italic ${
              isDarkMode ? 'text-slate-300' : 'text-slate-700'
            }`}
          >
            "{t.closingText}"
          </p>
          <button
            onClick={scrollToPricing}
            className="w-full md:w-auto px-8 py-4 bg-gradient-to-r from-cyan-600 to-emerald-600 text-white font-bold rounded-full shadow-lg md:hover:scale-105 transition-all duration-300 text-lg md:text-2xl flex items-center justify-center gap-3 mx-auto"
          >
            {t.finalBtn} <ArrowRight size={24} />
          </button>
        </div>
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

export default GerbangDigitalComplete;