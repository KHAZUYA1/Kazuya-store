import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { getAuthInstance, getDb } from "../lib/firebase";

// IMPORT KOMPONEN LAIN
import AdminLogin from "./AdminLogin";
import ProductList from "../components/ProductList";
import AdminHeroManager from "../components/admin/AdminHeroManager";
import AdminGeneralSettings from "../components/admin/AdminGeneralSettings";
import AddProductModal from "../components/admin/AddProductModal";

import {
  Trash2,
  CheckCircle,
  XCircle,
  Users,
  RefreshCw,
  Database,
  ShieldCheck,
  Activity,
  Globe,
  LogOut,
  Plus,
  BookOpen,
  Edit,
  Wallet,
  Zap,
  Save,
  Film,
  Image as ImageIcon,
} from "lucide-react";

type HeroMediaType = "video" | "image";
type VideoOrientation = "landscape" | "portrait";

interface HeroDocData {
  heroMediaType?: string;
  youtubeUrl?: string;
  heroImageUrl?: string;
  heroPortraitUrl?: string;
  videoOrientation?: string;
}

interface PaymentLinksRevenueDoc {
  proPrice?: number;
  prices?: {
    pro?: number;
  };
}

interface MemberRecord {
  id: string;
  nama?: string;
  email?: string;
  wa?: string;
  status_bayar?: string;
  createdAt?: { toDate?: () => Date } | string | number;
  tanggal_daftar?: string;
}

interface CurriculumRecord {
  id: string;
  title?: string;
  description?: string;
  desc?: string;
  longDesc?: string;
  duration?: string;
  url?: string;
  type?: string;
  order?: number;
  isFree?: boolean;
}

const getErrorMessage = (err: unknown, fallback = "Unknown error"): string => {
  if (err instanceof Error && err.message) return err.message;
  return fallback;
};

// --- GRAFIK BATANG PRO (SKALA DINAMIS & ANTI-MENTOK) ---
const SalesChart = ({
  paidData = [0, 0, 0, 0, 0, 0, 0],
  unpaidData = [0, 0, 0, 0, 0, 0, 0],
}: {
  paidData?: number[];
  unpaidData?: number[];
}) => {
  const maxVal = Math.max(...paidData.map((p, i) => p + unpaidData[i]), 5);

  return (
    <div className="flex items-end justify-between h-56 gap-2 md:gap-4 mt-6 px-2">
      {paidData.map((paid, i) => {
        const unpaid = unpaidData[i];
        const total = paid + unpaid;
        const paidHeight = (paid / maxVal) * 100;
        const unpaidHeight = (unpaid / maxVal) * 100;

        return (
          <div
            key={i}
            className="w-full flex flex-col justify-end items-center group relative h-full"
          >
            <div className="absolute -top-12 bg-slate-900 border border-slate-700 text-white text-[10px] md:text-xs px-3 py-2 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity z-20 whitespace-nowrap shadow-2xl pointer-events-none flex flex-col gap-1">
              <span className="text-emerald-400 font-black">
                {paid} Lunas (VIP)
              </span>
              <span className="text-red-400 font-bold">
                {unpaid} Belum Bayar
              </span>
            </div>

            <div className="w-full flex flex-col justify-end h-full">
              {unpaid > 0 && (
                <div
                  className="w-full bg-gradient-to-t from-red-600 to-red-400 relative flex items-center justify-center transition-all duration-500 shadow-[0_0_10px_rgba(220,38,38,0.5)] z-10"
                  style={{
                    height: `${unpaidHeight}%`,
                    borderTopLeftRadius: "0.25rem",
                    borderTopRightRadius: "0.25rem",
                    borderBottomLeftRadius: paid === 0 ? "0.25rem" : "0",
                    borderBottomRightRadius: paid === 0 ? "0.25rem" : "0",
                  }}
                >
                  <span className="text-[10px] md:text-xs font-black text-white drop-shadow-md">
                    {unpaid}
                  </span>
                </div>
              )}

              {paid > 0 && (
                <div
                  className="w-full bg-gradient-to-t from-emerald-600 to-emerald-400 relative flex items-center justify-center transition-all duration-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]"
                  style={{
                    height: `${paidHeight}%`,
                    borderTopLeftRadius: unpaid === 0 ? "0.25rem" : "0",
                    borderTopRightRadius: unpaid === 0 ? "0.25rem" : "0",
                    borderBottomLeftRadius: "0.25rem",
                    borderBottomRightRadius: "0.25rem",
                  }}
                >
                  <span className="text-[10px] md:text-xs font-black text-white drop-shadow-md">
                    {paid}
                  </span>
                </div>
              )}

              {total === 0 && (
                <div className="w-full h-1 bg-slate-800 rounded-full"></div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

// --- PANEL PENGATURAN MEDIA UTAMA HERO (VIDEO / GAMBAR SAJA) ---
const HeroMediaSettingsCard = ({ onSaved }: { onSaved?: () => void }) => {
  const [mediaType, setMediaType] = useState<HeroMediaType>("video");
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [heroImageUrl, setHeroImageUrl] = useState("");
  const [videoOrientation, setVideoOrientation] =
    useState<VideoOrientation>("landscape");
  const [loadingMedia, setLoadingMedia] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const loadHeroMedia = async () => {
      setLoadingMedia(true);
      try {
        const [firestoreDb, { doc, getDoc }] = await Promise.all([
          getDb(),
          import("firebase/firestore"),
        ]);
        const snap = await getDoc(doc(firestoreDb, "content", "hero_sections"));
        if (active && snap.exists()) {
          const data = snap.data() as HeroDocData;
          setMediaType(data.heroMediaType === "image" ? "image" : "video");
          setYoutubeUrl(data.youtubeUrl || "");
          setHeroImageUrl(data.heroImageUrl || data.heroPortraitUrl || "");
          setVideoOrientation(
            data.videoOrientation === "portrait" ? "portrait" : "landscape",
          );
        }
      } catch (err) {
        console.error("Gagal memuat media hero:", err);
      } finally {
        if (active) setLoadingMedia(false);
      }
    };

    loadHeroMedia();
    return () => {
      active = false;
    };
  }, []);

  const handleSaveMedia = async () => {
    setSaving(true);
    setFeedback(null);
    try {
      const cleanImage = heroImageUrl.trim();
      const [firestoreDb, { doc, setDoc }] = await Promise.all([
        getDb(),
        import("firebase/firestore"),
      ]);
      await setDoc(
        doc(firestoreDb, "content", "hero_sections"),
        {
          heroMediaType: mediaType,
          youtubeUrl: youtubeUrl.trim(),
          heroImageUrl: cleanImage,
          heroPortraitUrl: cleanImage,
          videoOrientation,
        },
        { merge: true },
      );
      setFeedback("✅ Pengaturan media utama hero tersimpan ke Firestore.");
      onSaved?.();
    } catch (err: unknown) {
      setFeedback(
        "❌ Gagal menyimpan media hero: " + getErrorMessage(err),
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="rounded-2xl border border-cyan-500/25 bg-slate-900/80 p-5 md:p-6 space-y-5 shadow-lg">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-base md:text-lg font-bold text-white flex items-center gap-2">
            🎬 Setting Media Utama Hero
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Atur apakah Hero menampilkan{" "}
            <strong className="text-cyan-400">Video</strong> atau{" "}
            <strong className="text-emerald-400">Gambar Saja</strong> (portrait
            branding tanpa video).
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-slate-700 bg-slate-950 p-1 self-start">
          <button
            type="button"
            onClick={() => setMediaType("video")}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition ${
              mediaType === "video"
                ? "bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <Film size={14} /> Video
          </button>
          <button
            type="button"
            onClick={() => setMediaType("image")}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition ${
              mediaType === "image"
                ? "bg-gradient-to-r from-cyan-500 to-emerald-500 text-slate-950 shadow"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <ImageIcon size={14} /> Gambar Saja
          </button>
        </div>
      </div>

      {loadingMedia ? (
        <div className="text-xs text-slate-400 py-4 animate-pulse">
          Memuat konfigurasi media hero...
        </div>
      ) : mediaType === "video" ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-300">
              Link Video (Firebase MP4 / YouTube)
            </label>
            <input
              type="text"
              value={youtubeUrl}
              onChange={(e) => setYoutubeUrl(e.target.value)}
              placeholder="https://www.youtube.com/watch?v=... atau URL .mp4"
              className="w-full rounded-xl bg-slate-950 border border-slate-700 px-4 py-2.5 text-sm text-white focus:border-cyan-500 outline-none"
            />
            <p className="text-[11px] text-slate-500">
              Contoh: https://firebasestorage.googleapis.com/.../video.mp4
            </p>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-300">
              Orientasi Tampilan Video
            </label>
            <div className="grid grid-cols-2 gap-3">
              {(
                [
                  {
                    id: "landscape",
                    title: "Landscape (16:9)",
                    sub: "Cocok untuk Desktop/PC",
                  },
                  {
                    id: "portrait",
                    title: "Portrait (9:16)",
                    sub: "Cocok untuk HP/TikTok Style",
                  },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setVideoOrientation(opt.id)}
                  className={`rounded-xl border p-3 text-left transition ${
                    videoOrientation === opt.id
                      ? "border-cyan-500 bg-cyan-500/15 text-white"
                      : "border-slate-700 bg-slate-950/60 text-slate-400 hover:border-slate-600"
                  }`}
                >
                  <div className="text-xs font-bold">{opt.title}</div>
                  <div className="text-[10px] opacity-75 mt-0.5">{opt.sub}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-300">
              URL Gambar Utama / Branding Portrait (Tanpa Video)
            </label>
            <input
              type="text"
              value={heroImageUrl}
              onChange={(e) => setHeroImageUrl(e.target.value)}
              placeholder="/images/hero-branding-30yo.png atau URL Firebase Storage"
              className="w-full rounded-xl bg-slate-950 border border-slate-700 px-4 py-2.5 text-sm text-white focus:border-emerald-500 outline-none"
            />
          </div>

          {heroImageUrl && (
            <div className="rounded-xl border border-slate-700 bg-slate-950/70 p-3 flex items-center gap-4">
              <img
                src={heroImageUrl}
                alt="Preview Hero Image"
                className="w-16 h-20 object-cover rounded-lg border border-slate-700 shrink-0"
              />
              <div className="min-w-0 text-xs">
                <div className="font-bold text-emerald-400">
                  Mode Gambar Saja Aktif
                </div>
                <div className="text-slate-400 truncate">{heroImageUrl}</div>
              </div>
            </div>
          )}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-800">
        <span className="text-xs font-semibold text-emerald-300">
          {feedback || ""}
        </span>
        <button
          type="button"
          onClick={handleSaveMedia}
          disabled={saving}
          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 text-slate-950 font-extrabold text-xs md:text-sm flex items-center gap-2 hover:brightness-105 disabled:opacity-60 transition"
        >
          <Save size={15} />
          {saving ? "Menyimpan..." : "Simpan Perubahan Media"}
        </button>
      </div>
    </div>
  );
};

const AdminDashboard = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  const MASTER_ADMIN_EMAIL = "pamungkas.blue@gmail.com";

  const [activeTab, setActiveTab] = useState("curriculum");
  const [showAddModal, setShowAddModal] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [formBanner, setFormBanner] = useState<string | null>(null);

  const [stats, setStats] = useState({
    totalProducts: 0,
    totalMembers: 0,
    totalBuyers: 0,
    totalModules: 0,
    realRevenue: 0,
    chartDataPaid: [0, 0, 0, 0, 0, 0, 0],
    chartDataUnpaid: [0, 0, 0, 0, 0, 0, 0],
  });

  const [members, setMembers] = useState<MemberRecord[]>([]);
  const [modules, setModules] = useState<CurriculumRecord[]>([]);
  const [isFetching, setIsFetching] = useState(false);

  const [editingModuleId, setEditingModuleId] = useState<string | null>(null);
  const [newModule, setNewModule] = useState({
    title: "",
    description: "",
    longDesc: "",
    duration: "",
    url: "",
    type: "video",
    order: 1,
    isFree: false,
  });

  useEffect(() => {
    if (!loading && user && user.email !== MASTER_ADMIN_EMAIL) navigate("/");
  }, [user, loading, navigate]);

  const fetchAllRealData = async () => {
    setIsFetching(true);

    let tempMembers: MemberRecord[] = [];
    let tempModules: CurriculumRecord[] = [];
    let tempProductsCount = 0;
    let hargaPaketVIP = 890000;

    try {
      const [firestoreDb, firestoreMod] = await Promise.all([
        getDb(),
        import("firebase/firestore"),
      ]);
      const { collection, doc, getDoc, getDocs, query, orderBy } = firestoreMod;

      try {
        const paySnap = await getDoc(doc(firestoreDb, "content", "payment_links"));
        if (paySnap.exists()) {
          const payData = paySnap.data() as PaymentLinksRevenueDoc;
          const rawVipPrice = payData.proPrice ?? payData.prices?.pro;
          const parsedVipPrice = Number(rawVipPrice);
          if (Number.isFinite(parsedVipPrice) && parsedVipPrice > 0) {
            hargaPaketVIP = Math.round(parsedVipPrice);
          }
        }
      } catch (e) {
        console.error("Gagal load harga VIP:", e);
      }

      try {
        const memSnap = await getDocs(collection(firestoreDb, "users"));
        tempMembers = memSnap.docs.map((docItem) => ({
          id: docItem.id,
          ...(docItem.data() as Omit<MemberRecord, "id">),
        }));
        setMembers(tempMembers);
      } catch (e) {
        console.error("Gagal load users:", e);
      }

      try {
        const modSnap = await getDocs(
          query(collection(firestoreDb, "curriculum"), orderBy("order", "asc")),
        );
        tempModules = modSnap.docs.map((docItem) => ({
          id: docItem.id,
          ...(docItem.data() as Omit<CurriculumRecord, "id">),
        }));
        setModules(tempModules);
      } catch (e) {
        console.error("Gagal load curriculum:", e);
      }

      try {
        const prodSnap = await getDocs(collection(firestoreDb, "products"));
        tempProductsCount = prodSnap.size;
      } catch (e) {
        console.error("Gagal load products:", e);
      }
    } catch (e) {
      console.error("Gagal memuat Firestore:", e);
    }

    const realBuyers = tempMembers.filter((m) => m.status_bayar === "lunas");
    const realRevenue = realBuyers.length * hargaPaketVIP;

    const paidCounts = [0, 0, 0, 0, 0, 0, 0];
    const unpaidCounts = [0, 0, 0, 0, 0, 0, 0];

    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      d.setHours(0, 0, 0, 0);
      return d.getTime();
    });

    tempMembers.forEach((m) => {
      let regDate: Date;

      if (m.createdAt && typeof m.createdAt === "object" && "toDate" in m.createdAt && m.createdAt.toDate) {
        regDate = m.createdAt.toDate();
      } else if (m.createdAt) {
        regDate = new Date(m.createdAt as string | number);
      } else if (m.tanggal_daftar) {
        regDate = new Date(m.tanggal_daftar);
      } else {
        regDate = new Date();
      }

      regDate.setHours(0, 0, 0, 0);
      const regTime = regDate.getTime();

      const targetIndex = last7Days.findIndex((time) => time === regTime);

      if (targetIndex !== -1) {
        if (m.status_bayar === "lunas") {
          paidCounts[targetIndex]++;
        } else {
          unpaidCounts[targetIndex]++;
        }
      }
    });

    setStats({
      totalProducts: tempProductsCount,
      totalMembers: tempMembers.length,
      totalBuyers: realBuyers.length,
      totalModules: tempModules.length,
      realRevenue,
      chartDataPaid: paidCounts,
      chartDataUnpaid: unpaidCounts,
    });

    setIsFetching(false);
  };

  useEffect(() => {
    if (!loading && user && user.email === MASTER_ADMIN_EMAIL) {
      fetchAllRealData();
    }
  }, [user, loading, refreshKey]);

  const handleSignOut = async () => {
    try {
      const [authInstance, { signOut }] = await Promise.all([
        getAuthInstance(),
        import("firebase/auth"),
      ]);
      await signOut(authInstance);
    } catch (err) {
      console.error("Gagal logout:", err);
    }
  };

  const handleDeleteMember = async (id: string) => {
    if (window.confirm("Hapus member ini secara permanen?")) {
      const [firestoreDb, { doc, deleteDoc }] = await Promise.all([
        getDb(),
        import("firebase/firestore"),
      ]);
      await deleteDoc(doc(firestoreDb, "users", id));
      fetchAllRealData();
    }
  };

  const togglePaymentStatus = async (id: string, currentStatus?: string) => {
    const newStatus = currentStatus === "lunas" ? "belum" : "lunas";
    const [firestoreDb, { doc, updateDoc }] = await Promise.all([
      getDb(),
      import("firebase/firestore"),
    ]);
    await updateDoc(doc(firestoreDb, "users", id), { status_bayar: newStatus });
    fetchAllRealData();
  };

  const handleSubmitModule = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        title: newModule.title || "",
        description: newModule.description || "",
        longDesc: newModule.longDesc || "",
        duration: newModule.duration || "",
        url: newModule.url || "",
        type: newModule.type || "video",
        order: Number(newModule.order) || 1,
        isFree: newModule.isFree || false,
      };

      const [firestoreDb, firestoreMod] = await Promise.all([
        getDb(),
        import("firebase/firestore"),
      ]);

      if (editingModuleId) {
        const docRef = firestoreMod.doc(firestoreDb, "curriculum", editingModuleId);
        await firestoreMod.updateDoc(docRef, payload);
        setFormBanner("✅ Materi kurikulum berhasil diperbarui.");
      } else {
        await firestoreMod.addDoc(
          firestoreMod.collection(firestoreDb, "curriculum"),
          payload,
        );
        setFormBanner("✅ Modul baru berhasil ditambahkan ke kurikulum.");
      }

      handleCancelEdit();
      fetchAllRealData();
    } catch (err: unknown) {
      setFormBanner("❌ Gagal menyimpan: " + getErrorMessage(err));
    }
  };

  const handleEditClick = (m: CurriculumRecord) => {
    setEditingModuleId(m.id);
    setNewModule({
      title: m.title || "",
      description: m.description || m.desc || "",
      longDesc: m.longDesc || "",
      duration: m.duration || "",
      url: m.url || "",
      type: m.type || "video",
      order: m.order || 1,
      isFree: m.isFree || false,
    });
    setFormBanner(
      `Mode edit aktif untuk "${m.title || "Materi"}". Ubah data lalu klik Update Materi.`,
    );
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCancelEdit = () => {
    setEditingModuleId(null);
    setNewModule({
      title: "",
      description: "",
      longDesc: "",
      duration: "",
      url: "",
      type: "video",
      order: modules.length + 1,
      isFree: false,
    });
  };

  const handleDeleteModule = async (id: string) => {
    if (window.confirm("Hapus materi ini secara permanen dari Kurikulum?")) {
      const [firestoreDb, { doc, deleteDoc }] = await Promise.all([
        getDb(),
        import("firebase/firestore"),
      ]);
      await deleteDoc(doc(firestoreDb, "curriculum", id));
      fetchAllRealData();
    }
  };

  const handleSuccessAdd = () => {
    setRefreshKey((prev) => prev + 1);
    fetchAllRealData();
  };

  const getDayLabels = () => {
    const days = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
    const labels = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      labels.push(days[d.getDay()]);
    }
    return labels;
  };

  if (loading)
    return (
      <div className="min-h-screen bg-[#0f172a] flex items-center justify-center text-cyan-500 font-black animate-pulse">
        Menghubungkan ke Server...
      </div>
    );
  if (!user) return <AdminLogin />;
  if (user.email !== MASTER_ADMIN_EMAIL) return null;

  return (
    <div className="min-h-screen bg-[#0f172a] text-white pb-20 font-sans selection:bg-cyan-500/30">
      <div className="sticky top-0 z-40 bg-[#0f172a]/80 backdrop-blur-xl border-b border-slate-700/50 shadow-2xl">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="absolute inset-0 bg-cyan-500 blur-lg opacity-20 animate-pulse"></div>
              <div className="relative w-9 h-9 bg-gradient-to-tr from-slate-800 to-slate-900 rounded-xl border border-slate-600 flex items-center justify-center text-lg shadow-inner">
                🛡️
              </div>
            </div>
            <div>
              <h1 className="font-bold text-sm md:text-lg leading-tight text-white tracking-tight">
                Admin Console
              </h1>
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                <p className="text-[10px] text-slate-400 font-medium uppercase tracking-tighter">
                  Smart-Assist & Fullstack Ops
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => window.open("/", "_blank", "noopener,noreferrer")}
              className="group flex items-center gap-2 px-4 py-2 bg-slate-800/50 hover:bg-cyan-900/20 text-slate-300 hover:text-cyan-400 rounded-full text-xs font-bold transition-all border border-slate-700"
            >
              <Globe
                size={14}
                className="group-hover:rotate-12 transition-transform duration-300"
              />
              <span className="hidden sm:inline">Website</span>
            </button>
            <div className="h-6 w-px bg-slate-700 mx-1 hidden md:block"></div>
            <button
              onClick={handleSignOut}
              className="px-4 py-2 bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white rounded-full text-xs font-bold transition-all border border-red-500/20 flex items-center gap-2 group"
            >
              <LogOut
                size={14}
                className="group-hover:-translate-x-0.5 transition-transform"
              />
              <span className="hidden sm:inline">Log Out</span>
            </button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 space-y-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-slate-800/40 p-5 rounded-2xl border border-slate-700/50 backdrop-blur-sm relative overflow-hidden group hover:bg-slate-800/60 transition-all duration-300">
            <p className="text-slate-400 text-[10px] font-bold uppercase tracking-wider mb-2">
              Total Modul / Item
            </p>
            <div className="flex items-end gap-2">
              <h3 className="text-3xl font-black text-white">
                {stats.totalProducts}
              </h3>
              <span className="text-xs text-emerald-400 mb-1">Items</span>
            </div>
          </div>

          <div className="bg-slate-800/40 p-5 rounded-2xl border border-slate-700/50 backdrop-blur-sm relative overflow-hidden group hover:bg-slate-800/60 transition-all duration-300">
            <p className="text-slate-400 text-[10px] font-bold uppercase tracking-wider mb-2">
              Total Member / Lunas
            </p>
            <div className="flex items-end gap-2">
              <h3 className="text-3xl font-black text-cyan-400">
                {stats.totalMembers}
              </h3>
              <span className="text-xs text-cyan-400/70 mb-1">
                ({stats.totalBuyers} VIP)
              </span>
            </div>
          </div>

          <div className="bg-slate-800/40 p-5 rounded-2xl border border-slate-700/50 backdrop-blur-sm relative overflow-hidden group hover:bg-slate-800/60 transition-all duration-300">
            <p className="text-slate-400 text-[10px] font-bold uppercase tracking-wider mb-2">
              Total Materi Kurikulum
            </p>
            <div className="flex items-end gap-2">
              <h3 className="text-3xl font-black text-purple-400">
                {stats.totalModules}
              </h3>
              <span className="text-xs text-purple-400/70 mb-1">Tersimpan</span>
            </div>
          </div>

          <div className="bg-emerald-900/20 p-5 rounded-2xl border border-emerald-500/30 backdrop-blur-sm relative overflow-hidden shadow-[0_0_15px_rgba(16,185,129,0.1)]">
            <p className="text-emerald-500 text-[10px] font-bold uppercase tracking-wider mb-2">
              Pendapatan Real (Member VIP)
            </p>
            <h3 className="text-xl md:text-2xl font-black text-emerald-400 truncate flex items-center gap-2">
              <Wallet size={18} /> Rp{" "}
              {stats.realRevenue.toLocaleString("id-ID")}
            </h3>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-[#1e293b]/50 border border-slate-700/50 rounded-3xl p-6 backdrop-blur-sm relative overflow-hidden">
            <div className="flex justify-between items-start mb-2">
              <div>
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <Activity size={18} className="text-cyan-400" /> Tren
                  Pendaftar (7 Hari Terakhir)
                </h2>
                <p className="text-xs text-gray-400 font-medium mt-1">
                  <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 mr-1"></span>{" "}
                  Lunas (Hijau)  
                  <span className="inline-block w-2 h-2 rounded-full bg-red-500 mr-1"></span>{" "}
                  Belum Bayar (Merah)
                </p>
              </div>
            </div>

            <SalesChart
              paidData={stats.chartDataPaid}
              unpaidData={stats.chartDataUnpaid}
            />

            <div className="flex justify-between text-[10px] text-gray-500 px-2 mt-4 font-mono uppercase tracking-widest">
              {getDayLabels().map((day, idx) => (
                <span key={idx}>{day}</span>
              ))}
            </div>
          </div>

          <div className="bg-[#1e293b]/50 border border-slate-700/50 rounded-3xl p-6 backdrop-blur-sm flex flex-col gap-4">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                ⚡ System Health
              </h2>
              <button
                onClick={fetchAllRealData}
                className="text-slate-500 hover:text-white transition"
              >
                <RefreshCw
                  size={16}
                  className={isFetching ? "animate-spin" : ""}
                />
              </button>
            </div>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-slate-800/50 rounded-xl border border-slate-700/30 group hover:border-orange-500/50 transition-all">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-orange-500/10 flex items-center justify-center text-orange-500">
                    <Database size={16} />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-gray-300">
                      Firebase DB
                    </p>
                    <p className="text-[10px] text-emerald-400">Connected</p>
                  </div>
                </div>
                <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
              </div>

              <div className="flex items-center justify-between p-3 bg-slate-800/50 rounded-xl border border-slate-700/30 group hover:border-cyan-500/50 transition-all">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-cyan-500/10 flex items-center justify-center text-cyan-400">
                    <ShieldCheck size={16} />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-gray-300">
                      Auth System
                    </p>
                    <p className="text-[10px] text-emerald-400 uppercase font-black">
                      Secure
                    </p>
                  </div>
                </div>
                <span className="text-[10px] text-gray-500 font-mono">
                  v.1.2.0
                </span>
              </div>

              <div className="flex items-center justify-between p-3 bg-slate-800/50 rounded-xl border border-slate-700/30">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-purple-500/10 flex items-center justify-center text-purple-400">
                    <Zap size={16} />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-gray-300">
                      Server Latency
                    </p>
                    <p className="text-[10px] text-slate-500">12ms (Optimal)</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-center sticky top-20 z-30">
          <div className="bg-[#1e293b]/90 backdrop-blur-md p-1.5 rounded-2xl border border-slate-600/50 inline-flex shadow-2xl flex-wrap justify-center gap-1">
            <button
              onClick={() => setActiveTab("products")}
              className={`px-4 sm:px-6 py-2.5 rounded-xl text-xs font-bold transition-all duration-300 ${
                activeTab === "products"
                  ? "bg-cyan-600 text-white shadow-lg"
                  : "text-gray-400 hover:text-white hover:bg-slate-700"
              }`}
            >
              📦 Modul
            </button>
            <button
              onClick={() => setActiveTab("curriculum")}
              className={`px-4 sm:px-6 py-2.5 rounded-xl text-xs font-bold transition-all duration-300 ${
                activeTab === "curriculum"
                  ? "bg-purple-600 text-white shadow-lg"
                  : "text-gray-400 hover:text-white hover:bg-slate-700"
              }`}
            >
              📚 Kurikulum
            </button>
            <button
              onClick={() => setActiveTab("members")}
              className={`px-4 sm:px-6 py-2.5 rounded-xl text-xs font-bold transition-all duration-300 ${
                activeTab === "members"
                  ? "bg-emerald-600 text-white shadow-lg"
                  : "text-gray-400 hover:text-white hover:bg-slate-700"
              }`}
            >
              👥 Member
            </button>
            <button
              onClick={() => setActiveTab("hero")}
              className={`px-4 sm:px-6 py-2.5 rounded-xl text-xs font-bold transition-all duration-300 ${
                activeTab === "hero"
                  ? "bg-slate-700 text-white shadow-lg"
                  : "text-gray-400 hover:text-white hover:bg-slate-700"
              }`}
            >
              🖼️ Banner
            </button>
            <button
              onClick={() => setActiveTab("settings")}
              className={`px-4 sm:px-6 py-2.5 rounded-xl text-xs font-bold transition-all duration-300 ${
                activeTab === "settings"
                  ? "bg-slate-700 text-white shadow-lg"
                  : "text-gray-400 hover:text-white hover:bg-slate-700"
              }`}
            >
              ⚙️ Seting
            </button>
          </div>
        </div>

        <div className="bg-[#1e293b]/40 border border-slate-700/50 rounded-3xl p-4 md:p-6 min-h-[600px] animate-fade-in shadow-inner">
          {activeTab === "products" && (
            <div className="space-y-6">
              <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-gradient-to-r from-slate-800 to-slate-900 p-6 rounded-2xl border border-slate-700 shadow-lg">
                <div className="text-center md:text-left">
                  <h2 className="text-xl font-bold text-white flex items-center justify-center md:justify-start gap-2">
                    📂 Katalog Modul Blueprint
                  </h2>
                  <p className="text-xs text-gray-400 mt-1">
                    Kelola modul Smart-Assist AI, Fullstack Web, dan AI
                    Automation.
                  </p>
                </div>
                <button
                  onClick={() => setShowAddModal(true)}
                  className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-cyan-600 to-blue-600 text-white font-bold rounded-xl shadow-lg border border-white/10 hover:scale-105 transition-all"
                >
                  <Plus size={18} /> Tambah Modul Baru
                </button>
              </div>
              <ProductList key={refreshKey} />
            </div>
          )}

          {activeTab === "curriculum" && (
            <div className="space-y-8 animate-fade-in">
              {formBanner && (
                <div className="p-4 rounded-xl bg-slate-900/90 border border-cyan-500/40 text-xs font-bold text-cyan-300 flex items-center justify-between gap-4">
                  <span>{formBanner}</span>
                  <button
                    type="button"
                    onClick={() => setFormBanner(null)}
                    className="text-slate-400 hover:text-white"
                  >
                    ✕
                  </button>
                </div>
              )}

              <div
                className={`p-6 rounded-2xl border transition-all duration-300 ${
                  editingModuleId
                    ? "bg-purple-900/20 border-purple-500/50 shadow-[0_0_20px_rgba(168,85,247,0.15)]"
                    : "bg-slate-800/30 border-slate-700/50"
                }`}
              >
                <h3 className="text-lg font-bold flex items-center gap-2 text-purple-400 mb-6">
                  {editingModuleId ? (
                    <>
                      <Edit size={20} /> Edit Materi Kurikulum
                    </>
                  ) : (
                    <>
                      <BookOpen size={20} /> Tambah Materi Kurikulum Baru
                    </>
                  )}
                </h3>

                <form
                  onSubmit={handleSubmitModule}
                  className="grid grid-cols-1 md:grid-cols-3 gap-4"
                >
                  <input
                    required
                    placeholder="Judul Materi (mis. Validasi Interaktif Smart-Assist AI)"
                    className="bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm focus:border-cyan-500 outline-none md:col-span-2"
                    value={newModule.title}
                    onChange={(e) =>
                      setNewModule({ ...newModule, title: e.target.value })
                    }
                  />
                  <input
                    placeholder="Durasi (e.g. 15 Menit / PDF / Repo)"
                    className="bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm focus:border-cyan-500 outline-none"
                    value={newModule.duration}
                    onChange={(e) =>
                      setNewModule({ ...newModule, duration: e.target.value })
                    }
                  />

                  <select
                    className="bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-300 outline-none focus:border-cyan-500"
                    value={newModule.type}
                    onChange={(e) =>
                      setNewModule({ ...newModule, type: e.target.value })
                    }
                  >
                    <option value="video">🎥 Video (YouTube / G-Drive)</option>
                    <option value="ebook">📖 Panduan / PDF (Link)</option>
                    <option value="source_code">
                      📦 Template / Kode (Link)
                    </option>
                    <option value="strategy">
                      🎯 Alur Validasi & Struktur
                    </option>
                    <option value="ai">⚡ Smart-Assist & AI Automation</option>
                    <option value="link">🌐 Web Link (External)</option>
                  </select>

                  <input
                    required
                    placeholder="Paste URL Link Akses Di Sini (Link G-Drive / YouTube / Dokumentasi)"
                    className="bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm md:col-span-2 focus:border-cyan-500 outline-none"
                    value={newModule.url}
                    onChange={(e) =>
                      setNewModule({ ...newModule, url: e.target.value })
                    }
                  />

                  <div className="md:col-span-3 flex items-center justify-between gap-4 bg-slate-900 p-3 rounded-xl border border-slate-700">
                    <div className="flex items-center gap-2">
                      <label className="text-sm font-bold text-slate-300">
                        Urutan Tampil:
                      </label>
                      <input
                        type="number"
                        className="bg-slate-800 border border-slate-600 rounded-lg px-3 py-1 text-sm focus:border-cyan-500 outline-none w-20 text-center"
                        value={newModule.order}
                        onChange={(e) =>
                          setNewModule({
                            ...newModule,
                            order: parseInt(e.target.value, 10) || 1,
                          })
                        }
                      />
                    </div>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={newModule.isFree}
                        onChange={(e) =>
                          setNewModule({
                            ...newModule,
                            isFree: e.target.checked,
                          })
                        }
                        className="w-5 h-5 accent-cyan-500"
                      />
                      <span className="text-sm font-bold text-emerald-400">
                        🎁 Modul Pembuka Gratis
                      </span>
                    </label>
                  </div>

                  <textarea
                    placeholder="Ringkasan Singkat Materi (Muncul di daftar kurikulum)"
                    className="bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm md:col-span-3 h-16 outline-none focus:border-cyan-500"
                    value={newModule.description}
                    onChange={(e) =>
                      setNewModule({
                        ...newModule,
                        description: e.target.value,
                      })
                    }
                  />
                  <textarea
                    placeholder="Detail Isi & Tujuan Belajar (Muncul saat diklik 'Intip Isi')"
                    className="bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm md:col-span-3 h-24 outline-none focus:border-purple-500"
                    value={newModule.longDesc}
                    onChange={(e) =>
                      setNewModule({ ...newModule, longDesc: e.target.value })
                    }
                  />

                  <div className="md:col-span-3 flex gap-3 mt-2">
                    <button
                      type="submit"
                      className="flex-1 py-3.5 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-xl shadow-lg transition-all active:scale-95 flex items-center justify-center gap-2"
                    >
                      {editingModuleId ? (
                        <>
                          <CheckCircle size={18} /> Update Materi
                        </>
                      ) : (
                        <>
                          <Plus size={18} /> Simpan ke Kurikulum
                        </>
                      )}
                    </button>

                    {editingModuleId && (
                      <button
                        type="button"
                        onClick={handleCancelEdit}
                        className="px-6 py-3.5 bg-slate-700 hover:bg-slate-600 text-white font-bold rounded-xl transition-all active:scale-95"
                      >
                        Batal
                      </button>
                    )}
                  </div>
                </form>
              </div>

              <div className="overflow-x-auto rounded-2xl border border-slate-700/50">
                <table className="w-full text-left bg-[#0f172a]/40 border-collapse">
                  <thead>
                    <tr className="border-b border-slate-700 bg-slate-800/30 text-slate-400 text-[10px] uppercase font-black tracking-widest font-mono">
                      <th className="py-5 px-6">No.</th>
                      <th className="py-5 px-6">Informasi Materi</th>
                      <th className="py-5 px-6 text-center">Tipe / Status</th>
                      <th className="py-5 px-6 text-center">Tindakan</th>
                    </tr>
                  </thead>
                  <tbody className="text-sm">
                    {modules.length > 0 ? (
                      modules.map((m) => (
                        <tr
                          key={m.id}
                          className="border-b border-slate-800/50 hover:bg-slate-800/20 transition"
                        >
                          <td className="py-5 px-6 font-mono text-cyan-500 text-lg font-black">
                            #{m.order}
                          </td>
                          <td className="py-5 px-6">
                            <div className="font-bold text-white text-base mb-0.5">
                              {m.title}
                            </div>
                            <div className="text-[10px] text-slate-500 font-medium italic">
                              {m.duration || "00:00"}
                            </div>
                            <div className="text-[10px] text-slate-400 mt-1 line-clamp-1">
                              {m.description}
                            </div>
                            {m.url && (
                              <a
                                href={m.url}
                                target="_blank"
                                rel="noreferrer"
                                className="text-[10px] text-blue-400 hover:underline mt-1 block truncate max-w-xs"
                              >
                                🔗 {m.url}
                              </a>
                            )}
                          </td>
                          <td className="py-5 px-6 text-center space-y-1">
                            <div className="text-[10px] text-slate-400 uppercase font-bold border border-slate-700 rounded px-2 py-0.5 inline-block">
                              {m.type}
                            </div>
                            <br />
                            {m.isFree ? (
                              <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-3 py-1 rounded-full text-[10px] font-black inline-block">
                                GRATIS
                              </span>
                            ) : (
                              <span className="bg-amber-500/10 text-amber-300 border border-amber-500/20 px-3 py-1 rounded-full text-[10px] font-black inline-block">
                                TERKUNCI
                              </span>
                            )}
                          </td>
                          <td className="py-5 px-6 text-center">
                            <div className="flex justify-center gap-2">
                              <button
                                onClick={() => handleEditClick(m)}
                                className="p-2.5 text-blue-400 hover:bg-blue-600 hover:text-white rounded-xl transition-all border border-blue-500/20 shadow-sm"
                                title="Edit Materi"
                              >
                                <Edit size={18} />
                              </button>
                              <button
                                onClick={() => handleDeleteModule(m.id)}
                                className="p-2.5 text-red-400 hover:bg-red-600 hover:text-white rounded-xl transition-all border border-red-500/20 shadow-sm"
                                title="Hapus Materi"
                              >
                                <Trash2 size={18} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td
                          colSpan={4}
                          className="py-20 text-center text-slate-600 font-bold italic tracking-widest"
                        >
                          {isFetching
                            ? "Menyinkronkan Database..."
                            : "Belum Ada Data Kurikulum"}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === "members" && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex justify-between items-center bg-slate-800/40 p-6 rounded-2xl border border-slate-700 shadow-inner">
                <div>
                  <h2 className="text-xl font-bold flex items-center gap-2">
                    <Users className="text-emerald-400" size={20} /> Daftar
                    Member Terdaftar
                  </h2>
                  <p className="text-xs text-gray-400 mt-1">
                    Kelola akses belajar dan status pembayaran member.
                  </p>
                </div>
                <button
                  onClick={fetchAllRealData}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-xl text-xs font-bold border border-slate-700 flex items-center gap-2"
                >
                  <RefreshCw
                    size={14}
                    className={isFetching ? "animate-spin" : ""}
                  />{" "}
                  Refresh
                </button>
              </div>

              <div className="overflow-x-auto rounded-2xl border border-slate-700/50">
                <table className="w-full text-left bg-[#0f172a]/40 border-collapse">
                  <thead>
                    <tr className="border-b border-slate-700 bg-slate-800/30 text-slate-400 text-[10px] uppercase font-black tracking-widest font-mono">
                      <th className="py-4 px-6">Member</th>
                      <th className="py-4 px-6">Kontak</th>
                      <th className="py-4 px-6 text-center">Status Akses</th>
                      <th className="py-4 px-6 text-center">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="text-sm">
                    {members.length > 0 ? (
                      members.map((m) => {
                        const isPaid = m.status_bayar === "lunas";
                        return (
                          <tr
                            key={m.id}
                            className="border-b border-slate-800/50 hover:bg-slate-800/20 transition"
                          >
                            <td className="py-4 px-6">
                              <div className="font-bold text-white">
                                {m.nama || "Member"}
                              </div>
                              <div className="text-xs text-slate-400">
                                {m.email}
                              </div>
                            </td>
                            <td className="py-4 px-6 text-xs text-slate-300 font-mono">
                              {m.wa || "-"}
                            </td>
                            <td className="py-4 px-6 text-center">
                              <button
                                onClick={() =>
                                  togglePaymentStatus(m.id, m.status_bayar)
                                }
                                className={`px-3 py-1 rounded-full text-[10px] font-black uppercase inline-flex items-center gap-1 ${
                                  isPaid
                                    ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                                    : "bg-amber-500/15 text-amber-300 border border-amber-500/30"
                                }`}
                              >
                                {isPaid ? (
                                  <>
                                    <CheckCircle size={12} /> Lunas (VIP)
                                  </>
                                ) : (
                                  <>
                                    <XCircle size={12} /> Belum Lunas
                                  </>
                                )}
                              </button>
                            </td>
                            <td className="py-4 px-6 text-center">
                              <button
                                onClick={() => handleDeleteMember(m.id)}
                                className="p-2 text-red-400 hover:bg-red-600 hover:text-white rounded-xl transition-all border border-red-500/20"
                                title="Hapus Member"
                              >
                                <Trash2 size={16} />
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    ) : (
                      <tr>
                        <td
                          colSpan={4}
                          className="py-16 text-center text-slate-500 font-bold"
                        >
                          Belum ada member terdaftar.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === "hero" && (
            <div className="space-y-6 animate-fade-in">
              <HeroMediaSettingsCard
                onSaved={() => setRefreshKey((prev) => prev + 1)}
              />
              <AdminHeroManager key={`hero-manager-${refreshKey}`} />
            </div>
          )}

          {activeTab === "settings" && <AdminGeneralSettings />}
        </div>
      </div>

      {showAddModal && (
        <AddProductModal
          isOpen={showAddModal}
          onClose={() => setShowAddModal(false)}
          onSuccess={handleSuccessAdd}
        />
      )}
    </div>
  );
};

export default AdminDashboard;