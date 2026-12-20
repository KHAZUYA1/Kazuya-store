import { useState, useMemo, useEffect } from "react";
import { createPortal } from "react-dom";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../../lib/firebase";
import ReactQuill from "react-quill-new";
import "react-quill-new/dist/quill.snow.css";
import Swal from "sweetalert2";
import { formatProductDescription } from "../ProductList";

const CATEGORIES = [
  "🏠 Semua",
  "🎬 Streaming",
  "🎮 Gaming",
  "💻 Source Code",
  "🚗 Otomotif",
  "👟 Gaya Hidup",
  "💼 Bisnis",
  "🥗 Kesehatan",
  "🖥️ IT & Software",
  "📚 Pendidikan",
  "📈 Marketing",
  "🎨 Desain",
  "💰 Keuangan",
  "📸 Foto & Video",
  "⚙️ Development",
  "🎵 Musik",
  "📦 Lainnya",
];

interface AddModalProps {
  isOpen?: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const swalTopConfig = {
  background: "#1e293b",
  color: "#fff",
  customClass: {
    container: "!z-[1000000]",
    popup: "!z-[1000001]",
  },
};

const AddProductModal = ({
  isOpen = true,
  onClose,
  onSuccess,
}: AddModalProps) => {
  const [loading, setLoading] = useState(false);
  const [tempGalleryUrl, setTempGalleryUrl] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    price: 0,
    fakePrice: 0,
    category: "",
    image: "",
    images: [] as string[],
    description: "",
    videoUrl: "",
    paymentLink: "",
    isVisible: true,
    isBestSeller: false,
  });

  // Kunci scroll halaman belakang saat modal terbuka & kembalikan posisi saat ditutup
  useEffect(() => {
    if (!isOpen) return;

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
      if (e.key === "Escape" && !loading) {
        onClose();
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
  }, [isOpen, onClose, loading]);

  const modules = useMemo(
    () => ({
      toolbar: [
        [{ header: [1, 2, 3, false] }],
        ["bold", "italic", "underline", "strike"],
        [{ list: "ordered" }, { list: "bullet" }],
        [{ color: [] }, { background: [] }],
        [{ align: [] }],
        ["link", "clean"],
      ],
    }),
    [],
  );

  if (!isOpen) return null;

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === "price" || name === "fakePrice" ? Number(value) : value,
    }));
  };

  const handleDescriptionChange = (content: string) => {
    setFormData((prev) => ({ ...prev, description: content }));
  };

  const handleAddGalleryImage = () => {
    if (!tempGalleryUrl) return;
    setFormData((prev) => ({
      ...prev,
      images: [...prev.images, tempGalleryUrl],
    }));
    setTempGalleryUrl("");
  };

  const removeGalleryImage = (indexToRemove: number) => {
    setFormData((prev) => ({
      ...prev,
      images: prev.images.filter((_, index) => index !== indexToRemove),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name || !formData.price) {
      await Swal.fire({
        icon: "warning",
        title: "Data Belum Lengkap",
        text: "Nama dan Harga wajib diisi!",
        ...swalTopConfig,
      });
      return;
    }

    setLoading(true);

    try {
      const cleanedDescription = formData.description
        ? formatProductDescription(formData.description)
        : "";

      await addDoc(collection(db, "products"), {
        name: formData.name,
        price: formData.price,
        fakePrice: formData.fakePrice || 0,
        category: formData.category,
        image: formData.image,
        images: formData.images || [],
        description: cleanedDescription,
        videoUrl: formData.videoUrl || "",
        paymentLink: formData.paymentLink || "",
        isBestSeller: formData.isBestSeller || false,
        isVisible: formData.isVisible,
        timestamp: serverTimestamp(),
      });

      setLoading(false);
      onSuccess();
      onClose();

      await Swal.fire({
        icon: "success",
        title: "Berhasil!",
        text: "Produk baru telah ditambahkan.",
        confirmButtonColor: "#0891b2",
        ...swalTopConfig,
      });
    } catch (error) {
      console.error("Add error", error);
      setLoading(false);

      await Swal.fire({
        icon: "error",
        title: "Gagal!",
        text: "Terjadi kesalahan saat membuat produk.",
        confirmButtonColor: "#ef4444",
        ...swalTopConfig,
      });
    }
  };

  const modalContent = (
    <div
      role="dialog"
      aria-modal="true"
      onClick={onClose}
      className="fixed inset-0 z-[200000] flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm animate-fade-in overscroll-contain"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-[#1e293b] w-full max-w-2xl max-h-[88dvh] sm:max-h-[90vh] flex flex-col overflow-hidden rounded-2xl border border-gray-700 shadow-2xl overscroll-contain"
      >
        <div className="shrink-0 bg-[#1e293b] z-20 px-4 sm:px-6 py-3.5 sm:py-4 border-b border-gray-700 flex justify-between items-center gap-3">
          <h2 className="text-base sm:text-xl font-bold text-white truncate">
            ➕ Tambah Produk Baru (Link)
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal tambah produk"
            className="w-9 h-9 rounded-xl bg-white/10 hover:bg-rose-500/80 text-gray-200 hover:text-white text-lg font-bold flex items-center justify-center shrink-0 transition"
          >
            ✕
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="p-4 sm:p-6 space-y-6 overflow-y-auto overscroll-contain custom-scrollbar"
        >
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">
              Foto Utama (Link URL)
            </label>
            <div className="flex gap-4 items-start">
              <div className="w-24 h-24 bg-black rounded-lg overflow-hidden border border-gray-600 flex-shrink-0">
                {formData.image ? (
                  <img
                    src={formData.image}
                    className="w-full h-full object-cover"
                    alt="Preview"
                    onError={(e) =>
                      (e.currentTarget.src =
                        "https://via.placeholder.com/150?text=Error")
                    }
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-600 text-xs text-center p-1">
                    No Preview
                  </div>
                )}
              </div>

              <div className="flex-1">
                <input
                  name="image"
                  value={formData.image}
                  onChange={handleChange}
                  className="w-full bg-black/30 border border-gray-600 rounded p-2 text-white focus:border-cyan-500 outline-none mb-2"
                  placeholder="https://imgur.com/foto.jpg"
                />
                <p className="text-[10px] text-gray-500">
                  *Pastikan link berakhiran .jpg / .png / .webp agar gambar
                  muncul.
                </p>
              </div>
            </div>
          </div>

          <div className="p-4 bg-black/20 rounded-xl border border-gray-700/50">
            <label className="block text-sm font-bold text-cyan-400 mb-3">
              📸 Galeri Foto (Slide)
            </label>

            <div className="flex gap-2 mb-4">
              <input
                value={tempGalleryUrl}
                onChange={(e) => setTempGalleryUrl(e.target.value)}
                className="flex-1 bg-black/30 border border-gray-600 rounded p-2 text-white focus:border-cyan-500 outline-none text-sm"
                placeholder="Paste link gambar tambahan disini..."
              />
              <button
                type="button"
                onClick={handleAddGalleryImage}
                className="px-4 py-2 bg-slate-700 hover:bg-cyan-600 text-white rounded-lg text-sm transition font-bold"
              >
                + Add
              </button>
            </div>

            {formData.images.length > 0 ? (
              <div className="grid grid-cols-4 gap-3">
                {formData.images.map((img, idx) => (
                  <div
                    key={idx}
                    className="relative group aspect-square bg-black rounded-lg overflow-hidden border border-gray-600"
                  >
                    <img
                      src={img}
                      className="w-full h-full object-cover"
                      alt={`Gallery ${idx}`}
                    />
                    <button
                      type="button"
                      onClick={() => removeGalleryImage(idx)}
                      className="absolute top-1 right-1 bg-red-600 text-white w-6 h-6 rounded-full text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition shadow-lg"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-xs italic text-center py-2">
                Belum ada foto galeri tambahan.
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-gray-400">Nama Produk</label>
              <input
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="w-full bg-black/30 border border-gray-600 rounded p-2 text-white focus:border-cyan-500 outline-none"
                required
                placeholder="Contoh: Netflix Premium"
              />
            </div>

            <div className="space-y-2">
              <div>
                <label className="text-xs text-gray-400">Harga Jual (Rp)</label>
                <input
                  name="price"
                  type="number"
                  value={formData.price}
                  onChange={handleChange}
                  className="w-full bg-black/30 border border-gray-600 rounded p-2 text-white focus:border-cyan-500 outline-none"
                  required
                  placeholder="50000"
                />
              </div>

              <div>
                <label className="text-xs text-red-400">
                  Harga Coret / Asli (Opsional)
                </label>
                <input
                  name="fakePrice"
                  type="number"
                  value={formData.fakePrice}
                  onChange={handleChange}
                  className="w-full bg-black/30 border border-red-500/50 rounded p-2 text-gray-400 line-through focus:border-red-500 outline-none"
                  placeholder="100000"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-gray-400">Kategori</label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                className="w-full bg-black/30 border border-gray-600 rounded p-2 text-white focus:border-cyan-500 outline-none"
              >
                <option
                  value=""
                  disabled
                  className="bg-[#1e293b] text-gray-500"
                >
                  Pilih Kategori
                </option>
                {CATEGORIES.map((cat) => (
                  <option
                    key={cat}
                    value={cat}
                    className="bg-[#1e293b] text-white"
                  >
                    {cat}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs text-gray-400">
                Video URL (YouTube)
              </label>
              <input
                name="videoUrl"
                value={formData.videoUrl}
                onChange={handleChange}
                className="w-full bg-black/30 border border-gray-600 rounded p-2 text-white focus:border-cyan-500 outline-none"
                placeholder="https://youtube.com/..."
              />
            </div>
          </div>

          <div>
            <label className="text-xs text-gray-400">
              Link Pembayaran (Lynk.id / WA)
            </label>
            <input
              name="paymentLink"
              value={formData.paymentLink}
              onChange={handleChange}
              className="w-full bg-black/30 border border-gray-600 rounded p-2 text-white focus:border-cyan-500 outline-none"
              placeholder="Kosongkan jika ingin auto ke WA"
            />
          </div>

          <div>
            <label className="text-xs text-gray-400 mb-2 block">
              Deskripsi Lengkap (Word Editor)
            </label>
            <div className="bg-white text-black rounded-lg overflow-hidden">
              <ReactQuill
                theme="snow"
                value={formData.description}
                onChange={handleDescriptionChange}
                modules={modules}
                className="h-64 mb-10 text-black"
                placeholder="Tulis deskripsi produk yang menarik..."
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 pt-4 border-t border-gray-700/50 mt-4">
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                name="isBestSeller"
                checked={formData.isBestSeller}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    isBestSeller: e.target.checked,
                  }))
                }
                id="bestSeller"
                className="w-5 h-5 rounded border-gray-500 bg-black/30 text-cyan-600 focus:ring-cyan-500 cursor-pointer"
              />
              <label
                htmlFor="bestSeller"
                className="text-white text-sm cursor-pointer font-medium select-none"
              >
                Jadikan Best Seller ⭐
              </label>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                name="isVisible"
                checked={formData.isVisible}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    isVisible: e.target.checked,
                  }))
                }
                id="isVisible"
                className="w-5 h-5 rounded border-gray-500 bg-black/30 text-green-600 focus:ring-green-500 cursor-pointer"
              />
              <label
                htmlFor="isVisible"
                className="text-white text-sm cursor-pointer font-medium select-none"
              >
                Tampilkan Produk 👁️
              </label>
            </div>
          </div>

          <div className="pt-4 border-t border-gray-700 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 rounded-lg bg-gray-700 hover:bg-gray-600 text-white transition"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2 rounded-lg bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold shadow-lg transition disabled:opacity-50"
            >
              {loading ? "Menyimpan..." : "Buat Produk"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
};

export default AddProductModal;
