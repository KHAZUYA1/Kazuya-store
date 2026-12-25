import React, { Suspense, lazy, useEffect, useState } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  useLocation,
} from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { LanguageProvider } from "./context/LanguageContext";
import { ThemeProvider } from "./context/ThemeContext";
import {
  LogOut,
  LayoutDashboard,
  MessageCircle,
  ShieldCheck,
  ArrowRight,
} from "lucide-react";

// Komponen Utama Above-the-Fold
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import ScrollProgress from "./components/ScrollProgress";
import TrustedStats from "./components/TrustedStats";
import ScrollToTop from "./components/ScrollToTop";

// Komponen Interaktif / Floating (di-lazy agar tidak menahan initial bundle)
const WhatsAppButton = lazy(() => import("./components/WhatsAppButton"));
const FomoNotification = lazy(() => import("./components/FomoNotification"));
const CustomCursor = lazy(() => import("./components/CustomCursor"));

// Komponen Below-the-Fold Halaman Depan
const ProductList = lazy(() => import("./components/ProductList"));
const Testimonials = lazy(() => import("./components/Testimonials"));
const FAQ = lazy(() => import("./components/FAQ"));
const Footer = lazy(() => import("./components/Footer"));

// Lazy Load Halaman Sekunder & Portal
const AdminDashboard = lazy(() => import("./pages/AdminDashboard"));
const MemberArea = lazy(() => import("./pages/MemberArea"));
const MemberLogin = lazy(() => import("./pages/MemberLogin"));
const Register = lazy(() => import("./pages/Register"));

const CORE_PILLARS = [
  { label: "Validasi Interaktif", note: "konsep teruji" },
  { label: "Fondasi Kode", note: "struktur rapi" },
  { label: "Ekosistem Gemini", note: "alur resmi" },
  { label: "Privasi Aset", note: "kendali penuh" },
  { label: "Fullstack Dari Nol", note: "bertahap" },
  { label: "Garansi 100%", note: "transparan" },
];

class SectionErrorBoundary extends React.Component<
  { children: React.ReactNode; label: string },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode; label: string }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: unknown) {
    console.error(`[SectionErrorBoundary:${this.props.label}]`, error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="max-w-6xl mx-auto px-4 py-8 text-center">
          <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs text-amber-200 inline-flex flex-col sm:flex-row items-center gap-3">
            <span>Bagian {this.props.label} gagal dimuat.</span>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-3 py-1.5 rounded-lg bg-amber-400 text-slate-950 font-bold"
            >
              Muat Ulang
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const PageLoader = () => (
  <div className="min-h-screen flex items-center justify-center bg-slate-950">
    <div className="w-12 h-12 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin" />
  </div>
);

const SectionFallback = ({
  heightClass = "h-48",
  label = "bagian",
}: {
  heightClass?: string;
  label?: string;
}) => (
  <div
    className={`${heightClass} max-w-6xl mx-auto px-4 sm:px-6 flex items-center justify-center text-xs text-slate-400`}
  >
    Memuat {label}...
  </div>
);

// --- ELEMEN MELAYANG UNTUK PENGUNJUNG LANDING PAGE ---
const FloatingElements = () => {
  const { user } = useAuth();
  const location = useLocation();
  const [enableExtras, setEnableExtras] = useState(false);

  const isHidden =
    Boolean(user) ||
    location.pathname.startsWith("/kazuya01") ||
    location.pathname.startsWith("/member") ||
    location.pathname.startsWith("/login") ||
    location.pathname.startsWith("/register");

  useEffect(() => {
    if (isHidden) return;
    const timer = window.setTimeout(() => setEnableExtras(true), 1200);
    return () => window.clearTimeout(timer);
  }, [isHidden]);

  if (isHidden) return null;

  return (
    <SectionErrorBoundary label="Elemen Melayang">
      <Suspense fallback={null}>
        {enableExtras && <FomoNotification />}
        <ScrollToTop />
        <WhatsAppButton />
      </Suspense>
    </SectionErrorBoundary>
  );
};

// --- NAVIGASI MELAYANG UNTUK ADMIN & MEMBER ---
const UserFloatingNavigation = () => {
  const { user, isAdmin, logoutAdmin, loading } = useAuth();
  const location = useLocation();

  if (loading || !user) return null;

  if (isAdmin) {
    if (location.pathname.startsWith("/kazuya01")) return null;

    return (
      <div className="fixed bottom-10 left-8 z-[80] flex flex-col-reverse gap-4 items-center">
        <button
          type="button"
          onClick={logoutAdmin}
          title="Logout Admin"
          className="w-12 h-12 bg-slate-800/80 backdrop-blur-md rounded-full flex items-center justify-center text-red-400 border border-red-500/30 shadow-lg hover:bg-red-600 hover:text-white transition-all duration-300"
        >
          <LogOut size={20} />
        </button>
        <a
          href="/kazuya01"
          title="Ke Dashboard Admin"
          className="w-12 h-12 bg-gradient-to-tr from-cyan-600 to-emerald-600 rounded-full flex items-center justify-center text-white shadow-lg border border-white/20 hover:scale-110 transition-all duration-300"
        >
          <LayoutDashboard size={24} />
        </a>
      </div>
    );
  }

  return (
    <div className="fixed bottom-10 right-8 z-[80] flex flex-col gap-4 items-center">
      <button
        type="button"
        onClick={logoutAdmin}
        className="flex items-center gap-2 px-5 py-3 bg-red-500/10 backdrop-blur-md border border-red-500/20 text-red-400 rounded-full font-bold text-xs shadow-xl hover:bg-red-500 hover:text-white transition-all duration-300 group"
      >
        <LogOut
          size={16}
          className="group-hover:-translate-x-1 transition-transform"
        />
        <span>KELUAR AKUN</span>
      </button>

      {location.pathname.startsWith("/member") && (
        <a
          href="https://wa.me/628971768100"
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-2 px-5 py-3 bg-emerald-500 text-white rounded-full font-bold text-xs shadow-lg hover:bg-emerald-600 transition-all"
        >
          <MessageCircle size={16} />
          <span>BANTUAN MENTOR</span>
        </a>
      )}
    </div>
  );
};

// --- STRIP RINGKAS JEMBATAN ALUR (TEMA & JUDUL LAMA) ---
const BlueprintBridgeStrip = () => {
  return (
    <section
      id="blueprint"
      className="scroll-mt-24 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto my-8"
    >
      <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white/85 dark:bg-slate-900/80 backdrop-blur-md p-6 md:p-8 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-6 border-b border-slate-200/80 dark:border-slate-800">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              <ShieldCheck size={16} />
              <span>Ekosistem Resmi Google Gemini • Aman & Tervalidasi</span>
            </div>
            <h2 className="text-xl md:text-2xl font-bold tracking-tight">
              Bangun Aplikasi & AI Terarah Pakai Fullstack Dari Nol
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 max-w-3xl">
              Hindari ketergantungan pada platform atau jasa tanpa dasar hukum
              dan privacy policy yang jelas—mulai dari validasi konsep sampai
              fondasi kode.
            </p>
          </div>
          <a
            href="#penawaran"
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold uppercase tracking-wider shrink-0 transition-colors"
          >
            <span>Lihat Paket & Blueprint</span>
            <ArrowRight size={15} />
          </a>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 pt-6">
          {CORE_PILLARS.map((item) => (
            <div
              key={item.label}
              className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60 px-3.5 py-3"
            >
              <div className="text-xs font-bold text-slate-900 dark:text-white">
                {item.label}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                ({item.note})
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

const HomeContent = () => {
  const [showCursor, setShowCursor] = useState(false);

  useEffect(() => {
    const isDesktopPointer =
      window.matchMedia?.("(pointer: fine)").matches && window.innerWidth >= 1024;
    if (isDesktopPointer) setShowCursor(true);
  }, []);

  return (
    <>
      {showCursor && (
        <Suspense fallback={null}>
          <CustomCursor />
        </Suspense>
      )}
      <ScrollProgress />
      <div id="top" />

      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="w-full h-full bg-gradient-to-b from-transparent to-white dark:to-[#030303]" />
      </div>

      <div className="relative z-10 min-h-screen text-slate-900 dark:text-white transition-colors duration-500 font-sans">
        <Navbar />

        {/* 1. Headline, Keamanan Ekosistem Resmi & 2 Jalur Belajar */}
        <Hero />

        {/* 2. Strip Pilar & Validasi (Kerangka Alur Iklan, Tema Lama) */}
        <BlueprintBridgeStrip />

        {/* 3. Pilar Keunggulan & Alur Validasi */}
        <div id="keunggulan" className="scroll-mt-24">
          <TrustedStats />
        </div>

        {/* 4. Bukti & Skenario Penerapan */}
        <div id="testimonials" className="scroll-mt-24">
          <SectionErrorBoundary label="Testimoni">
            <Suspense fallback={<SectionFallback heightClass="h-44" label="testimoni" />}>
              <Testimonials />
            </Suspense>
          </SectionErrorBoundary>
        </div>

        {/* 5. Paket Penawaran, Fase Belajar & Checkout */}
        <div id="penawaran" className="scroll-mt-24">
          <SectionErrorBoundary label="Katalog Produk">
            <Suspense fallback={<SectionFallback heightClass="h-72" label="katalog produk" />}>
              <ProductList />
            </Suspense>
          </SectionErrorBoundary>
        </div>

        {/* 6. Pertanyaan Umum & Garansi */}
        <div id="faq" className="scroll-mt-24">
          <SectionErrorBoundary label="FAQ">
            <Suspense fallback={<SectionFallback heightClass="h-48" label="FAQ" />}>
              <FAQ />
            </Suspense>
          </SectionErrorBoundary>
        </div>

        {/* 7. Footer & Kontak */}
        <div id="contact" className="scroll-mt-24">
          <SectionErrorBoundary label="Footer">
            <Suspense fallback={<SectionFallback heightClass="h-36" label="footer" />}>
              <Footer />
            </Suspense>
          </SectionErrorBoundary>
        </div>

        <FloatingElements />
        <UserFloatingNavigation />
      </div>
    </>
  );
};

function App() {
  return (
    <AuthProvider>
      <LanguageProvider>
        <ThemeProvider>
          <Router>
            <SectionErrorBoundary label="Aplikasi">
              <Suspense fallback={<PageLoader />}>
                <Routes>
                  <Route path="/" element={<HomeContent />} />
                  <Route path="/kazuya01" element={<AdminDashboard />} />
                  <Route path="/member" element={<MemberArea />} />
                  <Route path="/member-area" element={<MemberArea />} />
                  <Route path="/login" element={<MemberLogin />} />
                  <Route path="/register" element={<Register />} />
                </Routes>
              </Suspense>
            </SectionErrorBoundary>
          </Router>
        </ThemeProvider>
      </LanguageProvider>
    </AuthProvider>
  );
}

export default App;