import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { getDb, getStorageInstance } from "../../lib/firebase";
import {
  Smartphone,
  Monitor,
  Save,
  Plus,
  Trash2,
  Edit,
  X,
  UploadCloud,
  Film,
  Image as ImageIcon,
} from "lucide-react";

interface SlideItem {
  image: string;
  title: string;
}

type HeroMediaType = "video" | "image";
type VideoOrientation = "landscape" | "portrait";

interface HeroSectionsDoc {
  heroMediaType?: string;
  youtubeUrl?: string;
  heroImageUrl?: string;
  heroPortraitUrl?: string;
  videoOrientation?: string;
  carouselImages?: SlideItem[];
}

const MAX_IMAGE_MB = 8;
const MAX_VIDEO_MB = 80;

const AdminHeroManager = () => {
  const [heroMediaType, setHeroMediaType] = useState<HeroMediaType>("video");
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [heroImageUrl, setHeroImageUrl] = useState("");
  const [videoOrientation, setVideoOrientation] =
    useState<VideoOrientation>("landscape");
  const [slides, setSlides] = useState<SlideItem[]>([]);
  const [loading, setLoading] = useState(false);

  // State upload Storage
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [uploadingTarget, setUploadingTarget] = useState<
    "image" | "video" | "slide" | null
  >(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // State Modal Carousel
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editIndex, setEditIndex] = useState<number | null>(null);
  const [modalForm, setModalForm] = useState<SlideItem>({
    image: "",
    title: "",
  });

  // Kunci scroll halaman belakang saat modal carousel terbuka
  useEffect(() => {
    if (!isModalOpen) return;

    const html = document.documentElement;
    const body = document.body;
    const scrollY = window.scrollY;

    const prevHtmlOverflow = html.style.overflow;
    const prevBodyOverflow = body.style.overflow;
    const prevBodyPosition = body.style.position;
    const prevBodyTop = body.style.top;
    const prevBodyWidth = body.style.width;
    const prevOverscroll = body.style.overscrollBehavior;

    html.style.overflow = "hidden";
    body.style.overflow = "hidden";
    body.style.position = "fixed";
    body.style.top = `-${scrollY}px`;
    body.style.width = "100%";
    body.style.overscrollBehavior = "none";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !loading && uploadingTarget === null) {
        setIsModalOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      html.style.overflow = prevHtmlOverflow;
      body.style.overflow = prevBodyOverflow;
      body.style.position = prevBodyPosition;
      body.style.top = prevBodyTop;
      body.style.width = prevBodyWidth;
      body.style.overscrollBehavior = prevOverscroll;
      window.scrollTo(0, scrollY);
    };
  }, [isModalOpen, loading, uploadingTarget]);

  // 1. Ambil Data dari Firestore
  useEffect(() => {
    let active = true;

    const fetchData = async () => {
      try {
        const [firestoreDb, { doc, getDoc }] = await Promise.all([
          getDb(),
          import("firebase/firestore"),
        ]);
        const docRef = doc(firestoreDb, "content", "hero_sections");
        const docSnap = await getDoc(docRef);
        if (active && docSnap.exists()) {
          const data = docSnap.data() as HeroSectionsDoc;
          setHeroMediaType(data.heroMediaType === "image" ? "image" : "video");
          setYoutubeUrl(data.youtubeUrl || "");
          setHeroImageUrl(data.heroImageUrl || data.heroPortraitUrl || "");
          setVideoOrientation(
            data.videoOrientation === "portrait" ? "portrait" : "landscape",
          );
          setSlides(
            Array.isArray(data.carouselImages) ? data.carouselImages : [],
          );
        }
      } catch (err) {
        console.error(err);
      }
    };

    fetchData();
    return () => {
      active = false;
    };
  }, []);

  // 2. Simpan ke Firestore (merge: true agar field lain aman)
  const saveToFirebase = async (
    nextType: HeroMediaType,
    nextVideoUrl: string,
    nextImageUrl: string,
    nextOrientation: VideoOrientation,
    nextSlides: SlideItem[],
    silentAlert = false,
  ) => {
    setLoading(true);
    try {
      const cleanImage = nextImageUrl.trim();
      const cleanVideo = nextVideoUrl.trim();

      const [firestoreDb, { doc, setDoc, serverTimestamp }] = await Promise.all([
        getDb(),
        import("firebase/firestore"),
      ]);

      await setDoc(
        doc(firestoreDb, "content", "hero_sections"),
        {
          heroMediaType: nextType,
          youtubeUrl: cleanVideo,
          heroImageUrl: cleanImage,
          heroPortraitUrl: cleanImage,
          videoOrientation: nextOrientation,
          carouselImages: nextSlides,
          updatedAt: serverTimestamp(),
        },
        { merge: true },
      );

      setHeroMediaType(nextType);
      setYoutubeUrl(cleanVideo);
      setHeroImageUrl(cleanImage);
      setVideoOrientation(nextOrientation);
      setSlides(nextSlides);
      setStatusMessage("✅ Data Hero & Carousel tersimpan ke database.");
      if (!silentAlert) alert("✅ Data Hero & Carousel berhasil disimpan!");
    } catch (error) {
      console.error(error);
      setStatusMessage("❌ Gagal menyimpan ke database.");
      if (!silentAlert) alert("❌ Gagal menyimpan.");
    } finally {
      setLoading(false);
    }
  };

  // Upload file ke Firebase Storage
  const uploadFileToStorage = async (
    file: File,
    folder: "image" | "video" | "slide",
  ): Promise<string> => {
    const [storage, { ref, uploadBytesResumable, getDownloadURL }] =
      await Promise.all([
        getStorageInstance(),
        import("firebase/storage"),
      ]);

    return new Promise((resolve, reject) => {
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
      const storagePath = `hero-media/${folder}/${Date.now()}_${safeName}`;
      const storageRef = ref(storage, storagePath);
      const task = uploadBytesResumable(storageRef, file, {
        contentType: file.type,
      });

      task.on(
        "state_changed",
        (snap) => {
          const pct = Math.round(
            (snap.bytesTransferred / snap.totalBytes) * 100,
          );
          setUploadProgress(pct);
        },
        (err) => reject(err),
        async () => {
          try {
            const url = await getDownloadURL(task.snapshot.ref);
            resolve(url);
          } catch (err) {
            reject(err);
          }
        },
      );
    });
  };

  const handleHeroFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    target: "image" | "video",
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const isImage = target === "image";
    const maxBytes = (isImage ? MAX_IMAGE_MB : MAX_VIDEO_MB) * 1024 * 1024;

    if (isImage && !file.type.startsWith("image/")) {
      alert("Pilih file gambar (JPG, PNG, WEBP).");
      return;
    }
    if (!isImage && !file.type.startsWith("video/")) {
      alert("Pilih file video (MP4, WEBM).");
      return;
    }
    if (file.size > maxBytes) {
      alert(
        `Ukuran file maksimal ${isImage ? MAX_IMAGE_MB : MAX_VIDEO_MB} MB.`,
      );
      return;
    }

    setUploadingTarget(target);
    setUploadProgress(0);
    setStatusMessage(null);

    try {
      const url = await uploadFileToStorage(file, target);
      const nextType: HeroMediaType = isImage ? "image" : "video";
      const nextImageUrl = isImage ? url : heroImageUrl;
      const nextVideoUrl = !isImage ? url : youtubeUrl;

      await saveToFirebase(
        nextType,
        nextVideoUrl,
        nextImageUrl,
        videoOrientation,
        slides,
        true,
      );
      setStatusMessage(
        `✅ ${isImage ? "Foto" : "Video"} berhasil diupload & disimpan.`,
      );
    } catch (err: unknown) {
      console.error(err);
      const message = err instanceof Error ? err.message : "Error";
      setStatusMessage(`❌ Upload gagal: ${message}`);
    } finally {
      setUploadingTarget(null);
      window.setTimeout(() => setUploadProgress(null), 1200);
      e.target.value = "";
    }
  };

  const handleSlideFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      alert("Pilih file gambar (JPG, PNG, WEBP).");
      return;
    }
    if (file.size > MAX_IMAGE_MB * 1024 * 1024) {
      alert(`Ukuran gambar maksimal ${MAX_IMAGE_MB} MB.`);
      return;
    }

    setUploadingTarget("slide");
    setUploadProgress(0);
    try {
      const url = await uploadFileToStorage(file, "slide");
      setModalForm((prev) => ({ ...prev, image: url }));
    } catch (err: unknown) {
      console.error(err);
      const message = err instanceof Error ? err.message : "Error";
      alert(`Upload slide gagal: ${message}`);
    } finally {
      setUploadingTarget(null);
      window.setTimeout(() => setUploadProgress(null), 1200);
      e.target.value = "";
    }
  };

  const handleSaveHeroSettings = () =>
    saveToFirebase(
      heroMediaType,
      youtubeUrl,
      heroImageUrl,
      videoOrientation,
      slides,
    );

  const handleSaveModal = async () => {
    if (!modalForm.image.trim() || !modalForm.title.trim()) {
      return alert("Isi judul dan gambar slide dulu!");
    }
    const updated = [...slides];
    if (editIndex !== null) updated[editIndex] = modalForm;
    else updated.push(modalForm);

    await saveToFirebase(
      heroMediaType,
      youtubeUrl,
      heroImageUrl,
      videoOrientation,
      updated,
    );
    setIsModalOpen(false);
  };

  const handleDelete = async (index: number) => {
    if (confirm("Hapus slide ini?")) {
      const updated = slides.filter((_, i) => i !== index);
      await saveToFirebase(
        heroMediaType,
        youtubeUrl,
        heroImageUrl,
        videoOrientation,
        updated,
      );
    }
  };

  const carouselModal =
    isModalOpen &&
    createPortal(
      <div
        role="dialog"
        aria-modal="true"
        onClick={() => setIsModalOpen(false)}
        className="fixed inset-0 z-[200000] flex items-center justify-center bg-black/80 backdrop-blur-sm p-3 sm:p-4 overscroll-contain animate-in fade-in duration-200"
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className="bg-slate-900 w-full max-w-lg max-h-[88dvh] flex flex-col rounded-2xl border border-slate-700 shadow-2xl overflow-hidden overscroll-contain animate-in zoom-in-95 duration-200"
        >
          <div className="shrink-0 bg-slate-800 px-5 sm:px-6 py-4 border-b border-slate-700 flex justify-between items-center gap-3">
            <h3 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2 truncate">
              {editIndex !== null ? (
                <Edit size={20} className="text-yellow-500 shrink-0" />
              ) : (
                <Plus size={20} className="text-green-500 shrink-0" />
              )}
              {editIndex !== null ? "Edit Slide" : "Tambah Slide Baru"}
            </h3>
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              aria-label="Tutup modal slide"
              className="w-9 h-9 rounded-xl bg-white/10 hover:bg-rose-500/80 text-slate-200 hover:text-white flex items-center justify-center shrink-0 transition-colors"
            >
              <X size={20} />
            </button>
          </div>

          <div className="p-5 sm:p-6 space-y-5 overflow-y-auto overscroll-contain">
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-400">
                Judul Slide
              </label>
              <input
                placeholder="Contoh: Jasa Pembuatan Website"
                value={modalForm.title}
                onChange={(e) =>
                  setModalForm({ ...modalForm, title: e.target.value })
                }
                className="w-full p-4 rounded-xl bg-slate-950 border border-slate-700 focus:border-blue-500 outline-none text-white placeholder-slate-600"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label className="text-sm font-bold text-slate-400">
                  URL / Upload Gambar
                </label>
                <label className="cursor-pointer text-xs font-bold text-emerald-400 hover:underline">
                  {uploadingTarget === "slide"
                    ? "Mengunggah..."
                    : "+ Upload File"}
                  <input
                    type="file"
                    accept="image/*"
                    disabled={uploadingTarget !== null}
                    onChange={handleSlideFileUpload}
                    className="hidden"
                  />
                </label>
              </div>
              <input
                placeholder="Paste link gambar atau upload file..."
                value={modalForm.image}
                onChange={(e) =>
                  setModalForm({ ...modalForm, image: e.target.value })
                }
                className="w-full p-4 rounded-xl bg-slate-950 border border-slate-700 focus:border-blue-500 outline-none text-white placeholder-slate-600"
              />
              {modalForm.image && (
                <div className="mt-2 relative rounded-lg overflow-hidden border border-slate-700 h-32 w-full bg-black/50 flex items-center justify-center">
                  <img
                    src={modalForm.image}
                    alt="Preview"
                    className="h-full object-contain"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                  />
                </div>
              )}
            </div>
          </div>

          <div className="shrink-0 px-5 sm:px-6 py-4 bg-slate-800/50 border-t border-slate-700 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-6 py-3 rounded-xl font-bold text-slate-400 hover:bg-slate-700 hover:text-white transition-colors"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={handleSaveModal}
              disabled={loading || uploadingTarget !== null}
              className="px-8 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold shadow-lg shadow-blue-500/20 transition-transform active:scale-95 disabled:opacity-60"
            >
              Simpan
            </button>
          </div>
        </div>
      </div>,
      document.body,
    );

  return (
    <div className="space-y-8 pb-10 animate-fade-in text-white max-w-5xl mx-auto">
      {/* SECTION 1: SETTING MEDIA UTAMA HERO (VIDEO / GAMBAR SAJA) */}
      <div className="bg-slate-800 p-6 sm:p-8 rounded-2xl border border-slate-700 shadow-xl space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <h3 className="text-xl sm:text-2xl font-bold flex items-center gap-3 text-cyan-400">
            🎬 Setting Media Utama Hero
          </h3>

          <div className="inline-flex rounded-xl border border-slate-700 bg-slate-950 p-1 self-start">
            <button
              type="button"
              onClick={() => setHeroMediaType("video")}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition ${
                heroMediaType === "video"
                  ? "bg-gradient-to-r from-blue-600 to-cyan-500 text-white"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <Film size={14} /> Video
            </button>
            <button
              type="button"
              onClick={() => setHeroMediaType("image")}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition ${
                heroMediaType === "image"
                  ? "bg-gradient-to-r from-cyan-500 to-emerald-500 text-slate-950"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <ImageIcon size={14} /> Gambar Saja
            </button>
          </div>
        </div>

        {/* Upload langsung ke Firebase Storage */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="cursor-pointer rounded-xl border border-dashed border-emerald-500/40 bg-emerald-500/5 hover:bg-emerald-500/10 p-4 flex items-center gap-3 transition">
            <UploadCloud className="text-emerald-400 shrink-0" size={22} />
            <div className="min-w-0">
              <div className="text-xs font-bold text-white">
                Upload Foto Branding
              </div>
              <div className="text-[11px] text-slate-400">
                JPG, PNG, WEBP · Maks {MAX_IMAGE_MB} MB
              </div>
            </div>
            <input
              type="file"
              accept="image/*"
              disabled={uploadingTarget !== null}
              onChange={(e) => handleHeroFileUpload(e, "image")}
              className="hidden"
            />
          </label>

          <label className="cursor-pointer rounded-xl border border-dashed border-cyan-500/40 bg-cyan-500/5 hover:bg-cyan-500/10 p-4 flex items-center gap-3 transition">
            <UploadCloud className="text-cyan-400 shrink-0" size={22} />
            <div className="min-w-0">
              <div className="text-xs font-bold text-white">
                Upload Video MP4
              </div>
              <div className="text-[11px] text-slate-400">
                MP4, WEBM · Maks {MAX_VIDEO_MB} MB
              </div>
            </div>
            <input
              type="file"
              accept="video/*"
              disabled={uploadingTarget !== null}
              onChange={(e) => handleHeroFileUpload(e, "video")}
              className="hidden"
            />
          </label>
        </div>

        {uploadProgress !== null && (
          <div className="space-y-1">
            <div className="flex justify-between text-[11px] font-mono text-cyan-300">
              <span>Mengunggah ke Firebase Storage...</span>
              <span>{uploadProgress}%</span>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-900 overflow-hidden">
              <div
                style={{ width: `${uploadProgress}%` }}
                className="h-full bg-gradient-to-r from-cyan-400 to-emerald-400 transition-all duration-150"
              />
            </div>
          </div>
        )}

        {heroMediaType === "video" ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <label className="block text-sm font-bold text-slate-400">
                Link Video (Firebase MP4 / YouTube)
              </label>
              <input
                value={youtubeUrl}
                onChange={(e) => setYoutubeUrl(e.target.value)}
                placeholder="Paste Link Download URL dari Firebase di sini..."
                className="w-full p-4 rounded-xl bg-slate-900 border border-slate-600 focus:border-blue-500 outline-none text-white transition-all"
              />
              <p className="text-xs text-slate-500">
                Contoh: https://firebasestorage.googleapis.com/.../video.mp4
              </p>
            </div>

            <div className="space-y-4">
              <label className="block text-sm font-bold text-slate-400">
                Orientasi Tampilan Video
              </label>
              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setVideoOrientation("landscape")}
                  className={`p-4 rounded-xl border-2 flex flex-col items-center gap-2 transition-all ${
                    videoOrientation === "landscape"
                      ? "border-blue-500 bg-blue-500/10 text-blue-400"
                      : "border-slate-600 bg-slate-900 text-slate-500 hover:border-slate-500"
                  }`}
                >
                  <Monitor size={32} />
                  <span className="font-bold text-sm">Landscape (16:9)</span>
                  <span className="text-[10px] opacity-60">
                    Cocok untuk Desktop/PC
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setVideoOrientation("portrait")}
                  className={`p-4 rounded-xl border-2 flex flex-col items-center gap-2 transition-all ${
                    videoOrientation === "portrait"
                      ? "border-pink-500 bg-pink-500/10 text-pink-400"
                      : "border-slate-600 bg-slate-900 text-slate-500 hover:border-slate-500"
                  }`}
                >
                  <Smartphone size={32} />
                  <span className="font-bold text-sm">Portrait (9:16)</span>
                  <span className="text-[10px] opacity-60">
                    Cocok untuk HP/TikTok Style
                  </span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <label className="block text-sm font-bold text-slate-400">
              URL Foto Utama / Branding (Tanpa Video)
            </label>
            <input
              value={heroImageUrl}
              onChange={(e) => setHeroImageUrl(e.target.value)}
              placeholder="https://firebasestorage.googleapis.com/... atau /images/hero-branding-30yo.png"
              className="w-full p-4 rounded-xl bg-slate-900 border border-slate-600 focus:border-emerald-500 outline-none text-white transition-all"
            />
            {heroImageUrl && (
              <div className="rounded-xl border border-slate-700 bg-slate-900/80 p-3 flex items-center gap-4">
                <img
                  src={heroImageUrl}
                  alt="Preview Hero"
                  className="w-16 h-20 object-cover rounded-lg border border-slate-700 shrink-0"
                />
                <div className="min-w-0 text-xs">
                  <div className="font-bold text-emerald-400">
                    Preview Gambar Aktif
                  </div>
                  <div className="text-slate-400 truncate">{heroImageUrl}</div>
                </div>
              </div>
            )}
          </div>
        )}

        <div className="mt-6 pt-6 border-t border-slate-700 flex flex-wrap items-center justify-between gap-4">
          <span className="text-xs font-semibold text-emerald-300">
            {statusMessage || ""}
          </span>
          <button
            type="button"
            onClick={handleSaveHeroSettings}
            disabled={loading || uploadingTarget !== null}
            className="px-8 py-3 bg-gradient-to-r from-cyan-500 to-emerald-500 hover:brightness-105 text-slate-950 rounded-xl font-extrabold shadow-lg shadow-emerald-500/20 flex items-center gap-2 transition-all active:scale-95 disabled:opacity-60"
          >
            <Save size={20} />
            {loading ? "Menyimpan..." : "Simpan Perubahan Hero"}
          </button>
        </div>
      </div>

      {/* SECTION 2: CAROUSEL GAMBAR */}
      <div className="bg-slate-800 p-6 sm:p-8 rounded-2xl border border-slate-700 shadow-xl">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h3 className="text-2xl font-bold text-green-400 flex items-center gap-3">
              🖼️ Gambar Carousel
            </h3>
            <p className="text-slate-400 text-sm mt-1">
              Upload gambar portofolio atau layanan Anda di sini.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setEditIndex(null);
              setModalForm({ image: "", title: "" });
              setIsModalOpen(true);
            }}
            className="px-6 py-3 bg-green-600 hover:bg-green-500 text-white rounded-xl font-bold shadow-lg shadow-green-500/20 flex items-center gap-2 transition-all active:scale-95"
          >
            <Plus size={20} /> Tambah Slide Baru
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {slides.map((item, index) => (
            <div
              key={index}
              className="bg-slate-900 rounded-2xl overflow-hidden border border-slate-700 group relative hover:border-blue-500/50 transition-all shadow-lg hover:shadow-2xl"
            >
              <div className="relative aspect-video overflow-hidden">
                <img
                  src={item.image}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  alt={item.title}
                />
                <div className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3 backdrop-blur-sm">
                  <button
                    type="button"
                    onClick={() => {
                      setEditIndex(index);
                      setModalForm(item);
                      setIsModalOpen(true);
                    }}
                    className="p-3 bg-yellow-500 text-black rounded-full hover:bg-yellow-400 transition-transform hover:scale-110"
                    title="Edit"
                  >
                    <Edit size={18} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(index)}
                    className="p-3 bg-red-600 text-white rounded-full hover:bg-red-500 transition-transform hover:scale-110"
                    title="Hapus"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>

              <div className="p-4 border-t border-slate-700 bg-slate-800/50">
                <p
                  className="font-bold text-white line-clamp-1"
                  title={item.title}
                >
                  {item.title}
                </p>
                <p className="text-xs text-slate-500 mt-1 truncate">
                  {item.image}
                </p>
              </div>
            </div>
          ))}

          {slides.length === 0 && (
            <div
              onClick={() => {
                setEditIndex(null);
                setModalForm({ image: "", title: "" });
                setIsModalOpen(true);
              }}
              className="border-2 border-dashed border-slate-600 rounded-2xl flex flex-col items-center justify-center h-48 cursor-pointer hover:border-green-500 hover:bg-slate-700/30 transition-all group"
            >
              <div className="p-4 rounded-full bg-slate-700 group-hover:bg-green-500/20 group-hover:text-green-400 mb-3 transition-colors">
                <Plus size={32} />
              </div>
              <p className="font-bold text-slate-400 group-hover:text-green-400">
                Belum ada slide
              </p>
              <p className="text-xs text-slate-600">Klik untuk menambahkan</p>
            </div>
          )}
        </div>
      </div>

      {carouselModal}
    </div>
  );
};

export default AdminHeroManager;