import React, { useState, useEffect, useMemo, useRef } from "react";
import { getDb } from "../lib/firebase";
import {
  ShieldCheck,
  CheckCircle,
  XCircle,
  ArrowRight,
  PlayCircle,
  Sparkles,
  ChevronDown,
  MessageSquare,
  Award,
  FileText,
  Layers,
  Clock,
  Lock,
  Terminal,
  Copy,
  Check,
  Cpu,
  SlidersHorizontal,
  Compass,
} from "lucide-react";
import PaymentHandler from "./PaymentHandler";

interface Props {
  isDarkMode: boolean;
  lang: string;
}

type TierKey = "basic" | "premium" | "pro";

interface CustomPaymentLink {
  id: string;
  label: string;
  url: string;
  price: number;
  active: boolean;
}

interface PaymentLinksDoc {
  basic?: string;
  premium?: string;
  pro?: string;
  basicPrice?: number;
  premiumPrice?: number;
  proPrice?: number;
  prices?: {
    basic?: number;
    premium?: number;
    pro?: number;
  };
  customLinks?: CustomPaymentLink[];
}

interface PaymentLinksState {
  basic: string;
  premium: string;
  pro: string;
  basicPrice: number;
  premiumPrice: number;
  proPrice: number;
  customLinks: CustomPaymentLink[];
}

interface CoachTip {
  badge: string;
  textId: string;
  textEn: string;
  targetId: string;
}

const DEFAULT_PRICES: Record<TierKey, number> = {
  basic: 149000,
  premium: 560000,
  pro: 890000,
};

const formatIdr = (amount: number, isEn: boolean) => {
  const safe = Math.max(0, Math.round(Number(amount) || 0));
  if (isEn) {
    if (safe >= 1000 && safe % 1000 === 0) {
      return `IDR ${Math.round(safe / 1000)}K`;
    }
    return `IDR ${safe.toLocaleString("en-US")}`;
  }
  return `Rp ${safe.toLocaleString("id-ID")}`;
};

const normalizePaymentUrl = (url?: string): string => {
  const raw = (url || "").trim();
  if (!raw) return "";
  const candidate =
    raw.startsWith("app.midtrans.com/") || raw.startsWith("checkout.midtrans.com/")
      ? `https://${raw}`
      : raw;
  try {
    const parsed = new URL(candidate, window.location.origin);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
    return "";
  } catch {
    return "";
  }
};

const LIVE_COACH_TIPS: CoachTip[] = [
  {
    badge: "INFO 01 · PRIVASI",
    textId: "API key & repo tetap di tanganmu — tanpa serahkan akun utama.",
    textEn: "API keys & repos stay yours — never hand over primary accounts.",
    targetId: "pilih-paket",
  },
  {
    badge: "INFO 02 · VALIDASI",
    textId: "Uji konsep di Smart-Assist AI dulu sebelum buang waktu coding.",
    textEn: "Validate ideas in Smart-Assist AI before burning dev hours.",
    targetId: "pricing-section",
  },
  {
    badge: "INFO 03 · GARANSI",
    textId: "Garansi 100% uang kembali berlaku sesuai ketentuan paket VIP.",
    textEn: "100% money-back guarantee applies under VIP package terms.",
    targetId: "pilih-paket",
  },
];

const ROLE_CHIPS = [
  {
    name: "AI Riset",
    tag: "data siap",
    prompt:
      "Audit ide fitur: {target}, identifikasi risiko privasi, dan pecah 3 metrik validasi awal.",
    output: "Ringkasan scope + daftar asumsi yang wajib diuji sebelum coding.",
  },
  {
    name: "AI Konten",
    tag: "draft rapi",
    prompt:
      "Susun kerangka copy halaman untuk audiens {audience} tanpa klaim finansial berlebihan.",
    output:
      "Headline, 3 poin bukti, & CTA yang selaras dengan ketentuan iklan.",
  },
  {
    name: "AI Audit",
    tag: "cek celah",
    prompt:
      "Tinjau alur auth & Firestore rules untuk {target} guna mendeteksi kebocoran hak akses.",
    output: "Daftar celah izin + rekomendasi pemisahan env & token.",
  },
  {
    name: "AI Otomasi",
    tag: "alur jalan",
    prompt:
      "Rancang workflow berulang untuk {audience} dengan checkpoint persetujuan manual.",
    output: "Diagram langkah + fallback saat API gagal.",
  },
  {
    name: "AI Mandor",
    tag: "pantau proses",
    prompt:
      "Buat status harian proyek {target} dari tiket, blocker, dan target rilis mingguan.",
    output: "Laporan ringkas siap kirim ke tim atau manajemen.",
  },
  {
    name: "AI Rilis",
    tag: "siap deploy",
    prompt:
      "Cek readiness build Vite/React, meta tag, dan alur checkout untuk {target}.",
    output: "Pre-flight checklist rilis + rencana rollback.",
  },
];

const MARQUEE_ITEMS = [
  "Kendali Penuh Aset & Source Code",
  "Ekosistem Resmi Gemini",
  "Validasi Interaktif Smart-Assist AI",
  "Fullstack Web Dari Nol",
  "GerbangDigital.my.id Funnel",
  "Garansi 100% Uang Kembali",
];

const STEP_BREAKDOWN = [
  {
    no: "01",
    title: "Audit Privasi & Akses",
    summary: "Pisahkan API key, kredensial, dan hak akses sejak hari pertama.",
    detail:
      "Hindari menyerahkan repo atau akun utama ke pihak ketiga tanpa batas izin yang jelas.",
  },
  {
    no: "02",
    title: "Riset & Validasi Konsep",
    summary: "Saring ide fitur memakai Smart-Assist AI sebelum menulis kode.",
    detail:
      "Fokus ke masalah nyata pengguna agar tidak buang waktu membangun modul yang tidak terpakai.",
  },
  {
    no: "03",
    title: "Fondasi Web Terstruktur",
    summary: "Susun React, routing, state, dan komponen yang mudah dirawat.",
    detail:
      "Setiap bagian punya tanggung jawab jelas sehingga gampang di-debug saat skala naik.",
  },
  {
    no: "04",
    title: "Alur Gemini Terarah",
    summary:
      "Gunakan prompt berbasis konteks & aturan, bukan copy-paste mentah.",
    detail:
      "Hasil lebih konsisten dan tetap bisa ditinjau ulang oleh pemilik sistem.",
  },
  {
    no: "05",
    title: "AI Workflow & Otomasi",
    summary: "Otomatiskan tugas berulang dengan titik persetujuan manusia.",
    detail:
      "Keputusan penting tetap di tanganmu, sementara pekerjaan rutin berjalan lebih cepat.",
  },
  {
    no: "06",
    title: "Rilis, Funnel & Checkout",
    summary: "Sambungkan domain, katalog produk, member area, dan pembayaran.",
    detail:
      "Siap menerima trafik iklan Meta Ads dengan alur halaman yang runtut.",
  },
];

const COMPARISON_ITEMS = [
  {
    category: "ownership",
    label: "Kepemilikan Sistem",
    instant: "Bergantung vendor / template",
    builder: "Aset & alur bisa kamu audit",
  },
  {
    category: "workflow",
    label: "Cara Pakai AI",
    instant: "Sekali prompt, hasil acak",
    builder: "Validasi bertahap + konteks",
  },
  {
    category: "workflow",
    label: "Saat Ada Bug",
    instant: "Buntu / antre tiket luar",
    builder: "Paham peta struktur & perbaikan",
  },
  {
    category: "ownership",
    label: "Keamanan Data",
    instant: "Kebijakan sering buram",
    builder: "Fokus privasi & kontrol akses",
  },
];

const CURRICULUM = {
  day1: {
    badge: "Fase 01 · Fondasi",
    title: "Dari AI User Menjadi Pemilik Alur",
    progress: 50,
    modules: [
      {
        code: "M1",
        name: "Smart-Assist AI & Validasi",
        out: "Checklist kelayakan konsep & risiko",
      },
      {
        code: "M2",
        name: "Keamanan Ekosistem Gemini",
        out: "Pola pemisahan kredensial & aset",
      },
      {
        code: "M3",
        name: "Arsitektur Landing Page",
        out: "Struktur funnel siap trafik iklan",
      },
    ],
  },
  day2: {
    badge: "Fase 02 · Eksekusi",
    title: "Fullstack Web & AI Workflow Otomatis",
    progress: 100,
    modules: [
      {
        code: "M4",
        name: "Komponen & State React",
        out: "Halaman responsif mobile-first",
      },
      {
        code: "M5",
        name: "Integrasi Data & Member Area",
        out: "Alur akses, katalog & checkout",
      },
      {
        code: "M6",
        name: "Deployment & Monetisasi",
        out: "Rilis aman + pengemasan penawaran",
      },
    ],
  },
};

const DELIVERABLES = [
  {
    id: "cert",
    title: "Sertifikat & Rekap",
    heading: "Bukti Penyelesaian & Ringkasan Progres",
    desc: "Catatan struktur modul yang sudah kamu tuntaskan agar mudah dijadikan acuan tim atau portofolio.",
    icon: Award,
  },
  {
    id: "workbook",
    title: "Workbook Alur",
    heading: "Lembar Kerja Validasi & Prompt",
    desc: "Template pemetaan masalah, batas keamanan, dan alur halaman sebelum masuk ke kode produksi.",
    icon: FileText,
  },
  {
    id: "center",
    title: "Command Blueprint",
    heading: "Peta Peran AI & Kontrol Manusia",
    desc: "Panduan membagi tugas riset, konten, audit, dan otomasi tanpa melepas kendali keputusan.",
    icon: Layers,
  },
];

const FAQS = [
  {
    q: "Apakah cocok kalau masih pemula dan belum mahir coding?",
    a: "Ya. Materinya disusun bertahap dari pemahaman kerangka, validasi konsep, lalu praktik komponen inti agar kamu tidak sekadar menyalin kode tanpa arti.",
  },
  {
    q: "Apa bedanya Paket Starter, Builder, dan Complete Blueprint?",
    a: "Starter fokus ke validasi & keamanan dasar, Builder menambah fondasi fullstack & deployment, sedangkan Complete Blueprint menggabungkan keduanya plus otomasi & monetisasi.",
  },
  {
    q: "Bagaimana cara cek tampilan sistem sebelum membeli?",
    a: "Kamu bisa klik tombol Buka Member Area untuk melihat tata letak portal dan informasi dasar terlebih dahulu.",
  },
  {
    q: "Bagaimana ketentuan garansi 100% uang kembali?",
    a: "Jika isi materi tidak sesuai dengan deskripsi atau tidak membantu sama sekali, pengajuan mengikuti ketentuan garansi yang tertera pada halaman.",
  },
];

const GerbangDigitalComplete: React.FC<Props> = ({ isDarkMode, lang }) => {
  const isEn = lang === "EN";

  const [activeStep, setActiveStep] = useState(0);
  const [activePhase, setActivePhase] = useState<"day1" | "day2">("day1");
  const [activeDeliv, setActiveDeliv] = useState(0);
  const [selectedRole, setSelectedRole] = useState(0);
  const [coachIdx, setCoachIdx] = useState(0);
  const [targetScope, setTargetScope] = useState("Smart-Assist AI Web");
  const [audienceScope, setAudienceScope] = useState("Builder & UMKM");
  const [sandboxTilt, setSandboxTilt] = useState({ x: 0, y: 0 });
  const sandboxRef = useRef<HTMLDivElement>(null);

  const [comparisonFilter, setComparisonFilter] = useState<
    "all" | "ownership" | "workflow"
  >("all");
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [selectedPlanId, setSelectedPlanId] = useState<string>("pro");
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const [needsFullstack, setNeedsFullstack] = useState(true);
  const [needsAutomation, setNeedsAutomation] = useState(true);

  const [isPayOpen, setIsPayOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState({
    name: "",
    url: "",
    priceLabel: "",
  });
  const [paymentLinks, setPaymentLinks] = useState<PaymentLinksState>({
    basic: "",
    premium: "",
    pro: "",
    basicPrice: DEFAULT_PRICES.basic,
    premiumPrice: DEFAULT_PRICES.premium,
    proPrice: DEFAULT_PRICES.pro,
    customLinks: [],
  });

  const [secondsLeft, setSecondsLeft] = useState(
    14 * 86400 + 4 * 3600 + 27 * 60 + 41,
  );
  useEffect(() => {
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 14 * 86400));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const coachTimer = window.setInterval(() => {
      setCoachIdx((prev) => (prev + 1) % LIVE_COACH_TIPS.length);
    }, 4200);
    return () => window.clearInterval(coachTimer);
  }, []);

  useEffect(() => {
    if (!isPayOpen) return;
    const handleVisibilityOrBlur = () => {
      if (document.hidden) {
        document.body.style.overflow = "";
        document.documentElement.style.overflow = "";
        setIsPayOpen(false);
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityOrBlur);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityOrBlur);
    };
  }, [isPayOpen]);

  const countdown = useMemo(() => {
    const days = Math.floor(secondsLeft / 86400);
    const hours = Math.floor((secondsLeft % 86400) / 3600);
    const mins = Math.floor((secondsLeft % 3600) / 60);
    const secs = secondsLeft % 60;
    const pad = (n: number) => String(n).padStart(2, "0");
    return {
      days: pad(days),
      hours: pad(hours),
      mins: pad(mins),
      secs: pad(secs),
    };
  }, [secondsLeft]);

  useEffect(() => {
    let active = true;
    const fetchLinks = async () => {
      try {
        const [db, { doc, getDoc }] = await Promise.all([
          getDb(),
          import("firebase/firestore"),
        ]);
        const docSnap = await getDoc(doc(db, "content", "payment_links"));
        if (!active || !docSnap.exists()) return;
        const data = docSnap.data() as PaymentLinksDoc;

        const normalizedCustom = Array.isArray(data.customLinks)
          ? data.customLinks
              .filter(
                (item) =>
                  item && item.active !== false && Boolean(item.url?.trim()),
              )
              .map((item, idx) => ({
                id: item.id || `custom-${idx}`,
                label: item.label?.trim() || "Paket Tambahan",
                url: item.url.trim(),
                price: Math.max(0, Number(item.price) || 0),
                active: true,
              }))
          : [];

        setPaymentLinks({
          basic: data.basic?.trim() ?? "",
          premium: data.premium?.trim() ?? "",
          pro: data.pro?.trim() ?? "",
          basicPrice: Math.max(
            0,
            Number(
              data.basicPrice ?? data.prices?.basic ?? DEFAULT_PRICES.basic,
            ) || 0,
          ),
          premiumPrice: Math.max(
            0,
            Number(
              data.premiumPrice ??
                data.prices?.premium ??
                DEFAULT_PRICES.premium,
            ) || 0,
          ),
          proPrice: Math.max(
            0,
            Number(data.proPrice ?? data.prices?.pro ?? DEFAULT_PRICES.pro) || 0,
          ),
          customLinks: normalizedCustom,
        });
      } catch (error) {
        console.error("Error fetching payment links:", error);
      }
    };
    fetchLinks();
    return () => {
      active = false;
    };
  }, []);

  const plans = useMemo(() => {
    const baseCards = [
      {
        id: "basic",
        name: isEn ? "Starter Pack" : "Paket Starter",
        priceNum: paymentLinks.basicPrice,
        priceLabel: formatIdr(paymentLinks.basicPrice, isEn),
        strikeLabel: "",
        badge: isEn ? "Validation Base" : "Fondasi Awal",
        url: paymentLinks.basic,
        desc: isEn
          ? "Smart-Assist AI validation & Gemini safety basics."
          : "Validasi Smart-Assist AI & keamanan dasar ekosistem Gemini.",
        features: isEn
          ? [
              "Interactive validation intro",
              "Gemini safety checklist",
              "Community overview",
            ]
          : [
              "Pengenalan validasi interaktif",
              "Checklist keamanan Gemini",
              "Akses ringkasan komunitas",
            ],
      },
      {
        id: "premium",
        name: isEn ? "Builder Pack" : "Paket Builder",
        priceNum: paymentLinks.premiumPrice,
        priceLabel: formatIdr(paymentLinks.premiumPrice, isEn),
        strikeLabel: "",
        badge: isEn ? "Fullstack Track" : "Jalur Fullstack",
        url: paymentLinks.premium,
        desc: isEn
          ? "From-scratch web architecture, integration & deployment."
          : "Kurikulum fullstack web dari nol, integrasi & deployment.",
        features: isEn
          ? [
              "Everything in Starter",
              "Web & API structure guide",
              "Technical discussion group",
            ]
          : [
              "Semua isi Starter",
              "Struktur web & deployment",
              "Grup diskusi teknis",
            ],
      },
      {
        id: "pro",
        name: isEn ? "Complete Blueprint (VIP)" : "Complete Blueprint (VIP)",
        priceNum: paymentLinks.proPrice,
        priceLabel: formatIdr(paymentLinks.proPrice, isEn),
        strikeLabel:
          paymentLinks.proPrice > 0
            ? formatIdr(Math.max(paymentLinks.proPrice * 2, 1890000), isEn)
            : "",
        badge: isEn ? "Most Complete" : "Paling Lengkap",
        url: paymentLinks.pro,
        desc: isEn
          ? "Full access: Smart-Assist AI + Fullstack + AI automation & offer playbook."
          : "Akses penuh: Smart-Assist AI + Fullstack + otomasi & monetisasi.",
        features: isEn
          ? [
              "Full Smart-Assist AI & Fullstack track",
              "AI workflow & Gemini integration",
              "Offer & monetization blueprint",
              "100% money-back guarantee terms",
            ]
          : [
              "Full Smart-Assist AI & Fullstack",
              "Alur otomasi & integrasi Gemini",
              "Blueprint monetisasi & penawaran",
              "Garansi 100% uang kembali",
            ],
      },
    ];

    const customCards = paymentLinks.customLinks.map((item) => ({
      id: `custom:${item.id}`,
      name: item.label,
      priceNum: item.price,
      priceLabel: formatIdr(item.price, isEn),
      strikeLabel: "",
      badge: isEn ? "Custom Link" : "Link Tambahan",
      url: item.url,
      desc: isEn
        ? "Configured payment link from Admin Console."
        : "Link & nominal pembayaran aktif dari Admin Console.",
      features: isEn
        ? ["Direct payment link checkout", "Price synced with Firestore"]
        : ["Checkout link aktif", "Nominal tersinkron Firestore"],
    }));

    return [...baseCards, ...customCards];
  }, [isEn, paymentLinks]);

  const activePlanObj =
    plans.find((p) => p.id === selectedPlanId) || plans[2] || plans[0];
  const activeRole = ROLE_CHIPS[selectedRole] || ROLE_CHIPS[0];
  const activeCoach = LIVE_COACH_TIPS[coachIdx] || LIVE_COACH_TIPS[0];

  const compiledPrompt = useMemo(
    () =>
      activeRole.prompt
        .replace("{target}", targetScope.trim() || "proyek web")
        .replace("{audience}", audienceScope.trim() || "pengguna awal"),
    [activeRole.prompt, targetScope, audienceScope],
  );

  const visibleComparisons = useMemo(() => {
    if (comparisonFilter === "all") return COMPARISON_ITEMS;
    return COMPARISON_ITEMS.filter(
      (item) => item.category === comparisonFilter,
    );
  }, [comparisonFilter]);

  const handleSandboxMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!sandboxRef.current) return;
    const rect = sandboxRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setSandboxTilt({ x: -py * 10, y: px * 12 });
  };

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard?.writeText(compiledPrompt);
      setCopiedPrompt(true);
      window.setTimeout(() => setCopiedPrompt(false), 1800);
    } catch {
      setCopiedPrompt(false);
    }
  };

  const handleBuy = (
    planName: string,
    url: string,
    priceValue: number,
    priceLabel: string,
  ) => {
    const win = window as Window & { fbq?: (...args: unknown[]) => void };
    if (typeof window !== "undefined" && win.fbq) {
      win.fbq("track", "InitiateCheckout", {
        content_name: planName,
        content_category: "Digital Blueprint",
        value: priceValue,
        currency: "IDR",
      });
    }
    const safeUrl = normalizePaymentUrl(url);
    if (!safeUrl) {
      window.alert(
        isEn
          ? "Payment link is not configured yet."
          : "⚠️ Link pembayaran belum disetting oleh Admin.",
      );
      return;
    }

    document.body.style.overflow = "";
    document.documentElement.style.overflow = "";

    const openedWin = window.open(safeUrl, "_blank", "noopener,noreferrer");
    setSelectedPlan({ name: planName, url: safeUrl, priceLabel });

    if (openedWin) {
      setIsPayOpen(false);
      return;
    }

    setIsPayOpen(true);
  };

  const handleFreeAccess = () => {
    document.body.style.overflow = "";
    document.documentElement.style.overflow = "";
    const win = window as Window & { fbq?: (...args: unknown[]) => void };
    if (typeof window !== "undefined" && win.fbq) {
      win.fbq("track", "Lead", {
        content_name: "Buka Member Area",
      });
    }
    window.location.assign("/member-area");
  };

  const surface = isDarkMode
    ? "bg-[#090d12] text-slate-100 border-white/10"
    : "bg-[#f6f8fa] text-slate-900 border-slate-200";
  const panel = isDarkMode
    ? "bg-[#101720] border-white/10"
    : "bg-white border-slate-200 shadow-xs";
  const muted = isDarkMode ? "text-slate-400" : "text-slate-600";

  return (
    <div
      id="gerbang-digital-complete"
      className={`font-clean w-full max-w-6xl mx-auto rounded-none sm:rounded-[2rem] border-y sm:border overflow-hidden my-6 sm:my-12 relative ${surface}`}
    >
      <style>{`
        .gdc-font-artistic {
          font-family: 'Playfair Display', Georgia, serif;
          letter-spacing: -0.01em;
        }
        @keyframes gdcMarquee {
          0% { transform: translate3d(0%, 0, 0); }
          100% { transform: translate3d(-50%, 0, 0); }
        }
        .gdc-marquee-track {
          display: flex;
          width: max-content;
          animation: gdcMarquee 26s linear infinite;
        }
        .gdc-marquee-box:hover .gdc-marquee-track {
          animation-play-state: paused;
        }
        @keyframes gdcTextLift {
          0%, 100% { transform: translate3d(0, 0, 0) rotateX(0deg) rotateY(0deg); }
          50% { transform: translate3d(0, -4px, 24px) rotateX(7deg) rotateY(-2deg); }
        }
        @keyframes gdcSheenSweep {
          0% { transform: translateX(-140%) skewX(-18deg); }
          100% { transform: translateX(260%) skewX(-18deg); }
        }
        .gdc-text-3d-extrude {
          transform-style: preserve-3d;
          animation: gdcTextLift 4.2s ease-in-out infinite;
          text-shadow:
            0 1px 0 rgba(34, 211, 238, 0.35),
            0 2px 0 rgba(16, 185, 129, 0.28),
            0 12px 28px rgba(6, 182, 212, 0.28);
        }
        .gdc-sheen-layer {
          position: relative;
          overflow: hidden;
        }
        .gdc-sheen-layer::after {
          content: "";
          position: absolute;
          inset: 0;
          width: 45%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.14), transparent);
          animation: gdcSheenSweep 5.5s ease-in-out infinite;
          pointer-events: none;
        }
        .gdc-3d-wrap {
          perspective: 1200px;
        }
      `}</style>

      {/* 1. COMPACT HOOK + 3D LIVING TEXT CALLOUT + INTERACTIVE SANDBOX */}
      <div className="px-4 sm:px-8 pt-7 pb-6 bg-gradient-to-br from-cyan-500/20 via-emerald-500/10 to-transparent border-b border-inherit">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
            <ShieldCheck size={13} />
            {isEn
              ? "Official Gemini Stack • Privacy First"
              : "Ekosistem Resmi Gemini • Privasi Terjaga"}
          </span>
          <span className={`text-[11px] font-mono ${muted}`}>
            gerbangdigital.my.id
          </span>
        </div>

        <div className="gdc-3d-wrap mb-4">
          <div className="gdc-sheen-layer gdc-text-3d-extrude rounded-2xl border border-cyan-400/40 bg-gradient-to-r from-[#091522] via-[#0b2526] to-[#08121b] px-3.5 py-2.5 flex items-center justify-between gap-3 shadow-[0_16px_34px_rgba(6,182,212,0.2)]">
            <button
              type="button"
              onClick={() => {
                setCoachIdx((prev) => (prev + 1) % LIVE_COACH_TIPS.length);
                document
                  .getElementById(activeCoach.targetId)
                  ?.scrollIntoView({ behavior: "smooth", block: "nearest" });
              }}
              className="min-w-0 flex-1 flex items-center gap-2.5 text-left"
            >
              <Compass size={16} className="text-emerald-300 shrink-0" />
              <div className="min-w-0">
                <div className="text-[10px] font-mono font-extrabold text-cyan-300 tracking-wider">
                  {activeCoach.badge}
                </div>
                <p className="text-[11px] sm:text-xs font-semibold text-white truncate">
                  {isEn ? activeCoach.textEn : activeCoach.textId}
                </p>
              </div>
            </button>

            <div className="flex items-center gap-1 shrink-0">
              {LIVE_COACH_TIPS.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  aria-label={`Info ${idx + 1}`}
                  onClick={() => setCoachIdx(idx)}
                  className={`h-1.5 rounded-full transition-all ${
                    coachIdx === idx
                      ? "w-4 bg-emerald-400"
                      : "w-1.5 bg-white/30"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        <h2 className="gdc-text-3d-extrude gdc-font-artistic italic font-bold text-2xl sm:text-4xl tracking-tight leading-snug max-w-3xl pr-1">
          {isEn
            ? "Build Structured Web & AI Workflows Without Handing Over Control"
            : "Bangun Web & AI Workflow Terarah Tanpa Menyerahkan Kendali"}
        </h2>
        <p
          className={`text-xs sm:text-sm mt-2 max-w-2xl leading-relaxed ${muted}`}
        >
          {isEn
            ? "Combine Smart-Assist AI interactive validation with a from-scratch fullstack curriculum—keep credentials, code, and decisions yours."
            : "Gabungkan validasi interaktif Smart-Assist AI dengan kurikulum fullstack dari nol—kredensial, kode, dan keputusan tetap di tanganmu."}
        </p>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {ROLE_CHIPS.map((chip, idx) => {
            const active = selectedRole === idx;
            return (
              <button
                key={chip.name}
                type="button"
                onClick={() => setSelectedRole(idx)}
                className={`px-3 py-1.5 rounded-full text-[11px] font-semibold transition-all border ${
                  active
                    ? "bg-gradient-to-r from-cyan-500 to-emerald-500 text-slate-950 border-transparent shadow-md shadow-emerald-500/20 -translate-y-0.5"
                    : `${panel} ${muted} hover:border-cyan-500/40`
                }`}
              >
                <span className="gdc-font-artistic italic font-bold">
                  {chip.name}
                </span>{" "}
                <span className="opacity-75">· {chip.tag}</span>
              </button>
            );
          })}
        </div>

        <div
          ref={sandboxRef}
          onMouseMove={handleSandboxMove}
          onMouseLeave={() => setSandboxTilt({ x: 0, y: 0 })}
          className="gdc-3d-wrap mt-4"
        >
          <div
            style={{
              transform: `rotateX(${sandboxTilt.x}deg) rotateY(${sandboxTilt.y}deg)`,
              transformStyle: "preserve-3d",
            }}
            className={`gdc-sheen-layer rounded-2xl border border-cyan-500/35 p-3.5 sm:p-4 transition-transform duration-200 ease-out space-y-3 shadow-[0_14px_32px_rgba(2,6,23,0.35)] ${panel}`}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-[10px] font-mono uppercase text-cyan-400">
                <Terminal size={12} />
                <span>{activeRole.name} · 3D Live Sandbox</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                <input
                  value={targetScope}
                  onChange={(e) => setTargetScope(e.target.value)}
                  aria-label="Target proyek"
                  className="px-2.5 py-1 rounded-lg text-[11px] bg-black/20 dark:bg-white/5 border border-white/10 focus:outline-none focus:border-emerald-400"
                />
                <input
                  value={audienceScope}
                  onChange={(e) => setAudienceScope(e.target.value)}
                  aria-label="Target audiens"
                  className="px-2.5 py-1 rounded-lg text-[11px] bg-black/20 dark:bg-white/5 border border-white/10 focus:outline-none focus:border-cyan-400"
                />
              </div>
            </div>

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="space-y-1 min-w-0">
                <p className="text-xs font-semibold break-words">
                  “{compiledPrompt}”
                </p>
                <p className={`text-[11px] ${muted}`}>
                  Output:{" "}
                  <span className="text-emerald-400">{activeRole.output}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopyPrompt}
                className="shrink-0 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-300 text-[11px] font-bold hover:bg-emerald-500/20 transition"
              >
                {copiedPrompt ? <Check size={13} /> : <Copy size={13} />}
                <span>{copiedPrompt ? "Tersalin" : "Salin Pola"}</span>
              </button>
            </div>
          </div>
        </div>

        <div className="mt-5 flex flex-col sm:flex-row gap-2.5">
          <a
            href="#pilih-paket"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 text-slate-950 font-extrabold text-xs sm:text-sm hover:brightness-105 transition shadow-md shadow-emerald-500/20"
          >
            <Sparkles size={15} />
            {isEn ? "Choose Access Package" : "Pilih Paket Akses"}
          </a>
          <button
            type="button"
            onClick={handleFreeAccess}
            className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border text-xs sm:text-sm font-bold transition ${panel}`}
          >
            <PlayCircle size={15} className="text-emerald-500" />
            {isEn ? "Preview Member Area" : "Cek Member Area Dulu"}
          </button>
        </div>
      </div>

      {/* 2. LIVE MARQUEE STRIP */}
      <div className="gdc-marquee-box overflow-hidden border-b border-inherit bg-emerald-500/10 py-2">
        <div className="gdc-marquee-track whitespace-nowrap text-[11px] font-semibold text-emerald-400">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((txt, i) => (
            <span
              key={`${txt}-${i}`}
              className="inline-flex items-center gap-2 mx-5"
            >
              <span>✦</span>
              <span>{txt}</span>
            </span>
          ))}
        </div>
      </div>

      <div className="p-4 sm:p-8 space-y-8">
        {/* 3. INTERACTIVE 6-STEP 3D BREAKDOWN */}
        <section className="space-y-3 gdc-3d-wrap">
          <div className="flex items-center justify-between">
            <h3 className="gdc-text-3d-extrude gdc-font-artistic italic font-bold text-lg sm:text-2xl tracking-tight flex items-center gap-2 pr-1">
              <Cpu size={16} className="text-cyan-400 not-italic" />
              {isEn
                ? "6-Step 3D Funnel Breakdown"
                : "Breakdown 3D Alur 6 Langkah"}
            </h3>
            <span className={`text-[11px] ${muted}`}>
              {isEn ? "Tap a node" : "Tap node"}
            </span>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
            {STEP_BREAKDOWN.map((st, idx) => (
              <button
                key={st.no}
                type="button"
                onClick={() => setActiveStep(idx)}
                className={`p-2.5 rounded-xl border text-left transition-all ${
                  activeStep === idx
                    ? "border-emerald-400 bg-gradient-to-br from-cyan-500/20 to-emerald-500/20 text-emerald-200 -translate-y-1 shadow-[0_12px_24px_rgba(16,185,129,0.22)]"
                    : `${panel} ${muted} hover:-translate-y-0.5`
                }`}
              >
                <div className="text-[10px] font-mono font-bold">{st.no}</div>
                <div className="text-[11px] font-bold truncate mt-0.5">
                  {st.title}
                </div>
              </button>
            ))}
          </div>

          <div
            className={`gdc-sheen-layer rounded-2xl border border-emerald-500/25 p-4 bg-gradient-to-r from-cyan-500/[0.07] via-transparent to-emerald-500/[0.07] ${panel}`}
          >
            <div className="gdc-font-artistic italic font-bold text-base sm:text-lg text-cyan-400">
              {STEP_BREAKDOWN[activeStep].no} ·{" "}
              {STEP_BREAKDOWN[activeStep].title}
            </div>
            <div className="text-xs sm:text-sm font-semibold mt-1">
              {STEP_BREAKDOWN[activeStep].summary}
            </div>
            <p className={`text-xs mt-1 ${muted}`}>
              {STEP_BREAKDOWN[activeStep].detail}
            </p>
          </div>
        </section>

        {/* 4. COMPARISON & 2-PHASE CURRICULUM */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className={`rounded-2xl border p-4 sm:p-5 space-y-2.5 ${panel}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="gdc-font-artistic italic font-bold text-base sm:text-lg text-cyan-400 pr-1">
                {isEn
                  ? "Instant Lock-In vs Owned System"
                  : "Instan Pihak Ketiga vs Kendali Sendiri"}
              </h3>
              <div className="inline-flex rounded-lg border border-inherit p-0.5 text-[10px]">
                {(["all", "ownership", "workflow"] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setComparisonFilter(tab)}
                    className={`px-2 py-0.5 rounded-md font-bold capitalize ${
                      comparisonFilter === tab
                        ? "bg-cyan-500 text-slate-950"
                        : muted
                    }`}
                  >
                    {tab === "all"
                      ? "Semua"
                      : tab === "ownership"
                        ? "Aset"
                        : "Alur"}
                  </button>
                ))}
              </div>
            </div>
            {visibleComparisons.map((row) => (
              <div
                key={row.label}
                className="rounded-xl border border-inherit p-2.5 text-xs space-y-1"
              >
                <div className="font-bold">{row.label}</div>
                <div className="flex flex-col sm:flex-row sm:justify-between gap-1 text-[11px]">
                  <span className="inline-flex items-center gap-1 text-rose-400">
                    <XCircle size={12} /> {row.instant}
                  </span>
                  <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold">
                    <CheckCircle size={12} /> {row.builder}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div
            className={`rounded-2xl border p-4 sm:p-5 flex flex-col justify-between ${panel}`}
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <h3 className="gdc-font-artistic italic font-bold text-base sm:text-lg text-emerald-400 pr-1">
                  {isEn ? "Curriculum Map" : "Peta Kurikulum"}
                </h3>
                <div className="inline-flex rounded-lg border border-inherit p-0.5 text-[11px]">
                  {(["day1", "day2"] as const).map((k) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => setActivePhase(k)}
                      className={`px-2.5 py-1 rounded-md font-bold transition ${
                        activePhase === k
                          ? "bg-emerald-500 text-slate-950"
                          : muted
                      }`}
                    >
                      {k === "day1"
                        ? isEn
                          ? "Phase 1"
                          : "Fase 1"
                        : isEn
                          ? "Phase 2"
                          : "Fase 2"}
                    </button>
                  ))}
                </div>
              </div>

              <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden mb-3">
                <div
                  style={{ width: `${CURRICULUM[activePhase].progress}%` }}
                  className="h-full bg-gradient-to-r from-cyan-400 to-emerald-400 transition-all duration-300"
                />
              </div>

              <div className="text-xs font-bold mb-2">
                {CURRICULUM[activePhase].badge} —{" "}
                {CURRICULUM[activePhase].title}
              </div>

              <div className="space-y-2">
                {CURRICULUM[activePhase].modules.map((m) => (
                  <div
                    key={m.code}
                    className="flex items-start justify-between gap-3 rounded-xl border border-inherit p-2.5 text-xs"
                  >
                    <div>
                      <span className="font-mono text-cyan-400 mr-1.5">
                        {m.code}
                      </span>
                      <span className="font-bold">{m.name}</span>
                    </div>
                    <span
                      className={`text-[11px] text-right shrink-0 ${muted}`}
                    >
                      {m.out}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 5. COMMUNITY PREVIEW & DELIVERABLES */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className={`rounded-2xl border p-4 sm:p-5 space-y-2.5 ${panel}`}>
            <div className="flex items-center justify-between">
              <span className="gdc-font-artistic italic font-bold text-sm inline-flex items-center gap-1.5">
                <MessageSquare
                  size={14}
                  className="text-emerald-400 not-italic"
                />
                {isEn ? "Member Group Preview" : "Cuplikan Diskusi Komunitas"}
              </span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400">
                ACTIVE
              </span>
            </div>
            <div className="space-y-2 text-xs">
              <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/20 p-2.5">
                <div className="font-bold text-emerald-400 text-[11px]">
                  Mentor · Alur Rilis
                </div>
                <p className="mt-0.5">
                  Pastikan aturan Firestore & variabel lingkungan rapi sebelum
                  mengarahkan trafik iklan.
                </p>
              </div>
              <div className="rounded-xl border border-inherit p-2.5">
                <div className="font-bold text-[11px]">
                  Peserta · Web Builder
                </div>
                <p className={`mt-0.5 ${muted}`}>
                  Setelah pisahkan alur checkout, halaman lebih ringan dan tidak
                  membingungkan pengunjung.
                </p>
              </div>
            </div>
          </div>

          <div className={`rounded-2xl border p-4 sm:p-5 space-y-3 ${panel}`}>
            <div className="flex flex-wrap gap-1.5">
              {DELIVERABLES.map((d, idx) => {
                const Icon = d.icon;
                return (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => setActiveDeliv(idx)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold border transition ${
                      activeDeliv === idx
                        ? "border-cyan-500 bg-cyan-500/15 text-cyan-400"
                        : `border-inherit ${muted}`
                    }`}
                  >
                    <Icon size={12} />
                    {d.title}
                  </button>
                );
              })}
            </div>
            <div>
              <h4 className="gdc-font-artistic italic font-bold text-base">
                {DELIVERABLES[activeDeliv].heading}
              </h4>
              <p className={`text-xs mt-1 leading-relaxed ${muted}`}>
                {DELIVERABLES[activeDeliv].desc}
              </p>
            </div>
          </div>
        </section>

        {/* 6. INTERACTIVE READINESS + 3D PACKAGES + ORDER SUMMARY */}
        <section
          id="pilih-paket"
          data-section="pilih-paket"
          className="scroll-mt-24 space-y-4 gdc-3d-wrap"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="gdc-text-3d-extrude gdc-font-artistic italic font-bold text-xl sm:text-3xl pr-1">
                {isEn
                  ? "Choose Your Access Tier"
                  : "Pilih Paket & Lanjutkan Akses"}
              </h3>
              <p className={`text-xs ${muted}`}>
                {isEn
                  ? "Toggle your needs or tap a 3D card to update checkout."
                  : "Aktifkan kebutuhanmu atau tap kartu 3D untuk menyesuaikan paket."}
              </p>
            </div>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border border-amber-500/30 bg-amber-500/10 text-amber-400 text-[11px] font-mono font-bold self-start">
              <Clock size={13} />
              <span>
                {countdown.days}h : {countdown.hours}j : {countdown.mins}m :{" "}
                {countdown.secs}d
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span
              className={`inline-flex items-center gap-1.5 font-semibold ${muted}`}
            >
              <SlidersHorizontal size={13} className="text-cyan-400" />
              Kebutuhan:
            </span>
            <button
              type="button"
              onClick={() => {
                const next = !needsFullstack;
                setNeedsFullstack(next);
                if (needsAutomation && next) setSelectedPlanId("pro");
                else if (next) setSelectedPlanId("premium");
                else setSelectedPlanId("basic");
              }}
              className={`px-3 py-1 rounded-full border text-[11px] font-bold transition ${
                needsFullstack
                  ? "border-cyan-400 bg-cyan-500/15 text-cyan-300"
                  : `${panel} ${muted}`
              }`}
            >
              {needsFullstack ? "✓ Fullstack Web" : "+ Fullstack Web"}
            </button>
            <button
              type="button"
              onClick={() => {
                const next = !needsAutomation;
                setNeedsAutomation(next);
                if (next && needsFullstack) setSelectedPlanId("pro");
                else if (needsFullstack) setSelectedPlanId("premium");
                else setSelectedPlanId("basic");
              }}
              className={`px-3 py-1 rounded-full border text-[11px] font-bold transition ${
                needsAutomation
                  ? "border-emerald-400 bg-emerald-500/15 text-emerald-300"
                  : `${panel} ${muted}`
              }`}
            >
              {needsAutomation ? "✓ AI Otomasi" : "+ AI Otomasi"}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            {plans.map((p) => {
              const isSelected = activePlanObj.id === p.id;
              return (
                <div
                  key={p.id}
                  onClick={() => setSelectedPlanId(p.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) =>
                    e.key === "Enter" && setSelectedPlanId(p.id)
                  }
                  className={`gdc-sheen-layer cursor-pointer rounded-2xl border p-4 flex flex-col justify-between transition-all duration-200 ${
                    isSelected
                      ? "border-emerald-400 ring-2 ring-emerald-500/25 bg-gradient-to-b from-emerald-500/[0.14] to-cyan-500/[0.05] -translate-y-1.5 shadow-[0_20px_38px_rgba(16,185,129,0.22)]"
                      : `${panel} hover:border-cyan-500/40 hover:-translate-y-0.5`
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-400">
                        {p.badge}
                      </span>
                      {isSelected && (
                        <CheckCircle size={15} className="text-emerald-400" />
                      )}
                    </div>
                    <h4 className="gdc-text-3d-extrude gdc-font-artistic italic font-bold text-lg sm:text-xl mt-2.5 pr-1">
                      {p.name}
                    </h4>
                    <div className="mt-1 flex items-baseline gap-2">
                      <span className="text-xl font-black">{p.priceLabel}</span>
                      {p.strikeLabel && (
                        <span className={`text-[11px] line-through ${muted}`}>
                          {p.strikeLabel}
                        </span>
                      )}
                    </div>
                    <p className={`text-xs mt-1.5 ${muted}`}>{p.desc}</p>
                    <ul className="mt-3 space-y-1.5 text-xs">
                      {p.features.map((f) => (
                        <li key={f} className="flex items-start gap-1.5">
                          <span className="text-emerald-400 font-bold">•</span>
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              );
            })}
          </div>

          <div
            className={`rounded-2xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${panel}`}
          >
            <div className="text-xs">
              <div className={muted}>
                {isEn ? "Selected Package" : "Paket Terpilih"}
              </div>
              <div className="text-sm font-extrabold">
                <span className="gdc-font-artistic italic font-bold text-base">
                  {activePlanObj.name}
                </span>{" "}
                —{" "}
                <span className="text-emerald-400">
                  {activePlanObj.priceLabel}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                handleBuy(
                  activePlanObj.name,
                  activePlanObj.url,
                  activePlanObj.priceNum,
                  activePlanObj.priceLabel,
                )
              }
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 text-slate-950 font-extrabold text-xs sm:text-sm hover:brightness-105 transition shadow-md shadow-emerald-500/20"
            >
              <span>{isEn ? "Continue to Payment" : "Lanjut Pembayaran"}</span>
              <ArrowRight size={15} />
            </button>
          </div>
        </section>

        {/* 7. COMPACT GUARANTEE + FAQ ACCORDION */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="gdc-sheen-layer rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 flex flex-col justify-between">
            <div>
              <div className="gdc-font-artistic italic font-bold text-base inline-flex items-center gap-1.5 text-emerald-400">
                <Lock size={14} className="not-italic" />
                {isEn ? "100% Guarantee" : "Garansi 100% Uang Kembali"}
              </div>
              <p className="text-xs mt-2 leading-relaxed">
                {isEn
                  ? "If the content does not match what was promised after review, request a refund under the stated terms."
                  : "Jika materi tidak sesuai atau tidak membantu setelah dipelajari, pengajuan mengikuti ketentuan garansi yang berlaku."}
              </p>
            </div>
          </div>

          <div
            className={`lg:col-span-2 rounded-2xl border divide-y divide-inherit ${panel}`}
          >
            {FAQS.map((item, idx) => {
              const open = openFaq === idx;
              return (
                <div key={item.q} className="p-3.5">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(open ? null : idx)}
                    className="w-full flex items-center justify-between gap-3 text-left text-xs sm:text-sm font-bold"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      size={16}
                      className={`shrink-0 transition-transform ${open ? "rotate-180" : ""}`}
                    />
                  </button>
                  {open && (
                    <p className={`text-xs mt-2 leading-relaxed ${muted}`}>
                      {item.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>

      <PaymentHandler
        isOpen={isPayOpen}
        onClose={() => setIsPayOpen(false)}
        planName={selectedPlan.name}
        paymentUrl={selectedPlan.url}
        priceLabel={selectedPlan.priceLabel}
      />
    </div>
  );
};

export default GerbangDigitalComplete;