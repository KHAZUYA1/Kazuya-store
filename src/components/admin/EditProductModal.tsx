import { useState, useMemo } from 'react';
import { getDb } from '../../lib/firebase';
import { uploadProductMedia } from '../../utils/storageUpload';
import type { Product } from '../../types';
import ReactQuill from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';
import Swal from 'sweetalert2';
import { formatProductDescription } from '../ProductList';

const CATEGORIES: Record<string, string> = {
  "semua": "🏠 Semua",
  "streaming": "🎬 Streaming",
  "gaming": "🎮 Gaming",
  "code": "💻 Source Code",
  "automotive": "🚗 Otomotif",
  "lifestyle": "👟 Gaya Hidup",
  "business": "💼 Bisnis",
  "health": "🥗 Kesehatan",
  "it-software": "🖥️ IT & Software",
  "teaching": "📚 Pendidikan",
  "marketing": "📈 Marketing",
  "design": "🎨 Desain",
  "finance": "💰 Keuangan",
  "photo-video": "📸 Foto & Video",
  "development": "⚙️ Development",
  "music": "🎵 Musik",
  "other": "📦 Lainnya"
};

interface EditModalProps {
  product: Product;
  onClose: () => void;
  onSuccess: () => void;
}

interface EditProductFormState extends Omit<Product, 'images' | 'videoUrl' | 'landingUrl' | 'paymentLink' | 'isVisible' | 'isBestSeller' | 'fakePrice'> {
  image: string;
  description: string;
  images: string[];
  videoUrl: string;
  landingUrl: string;
  paymentLink: string;
  category: string;
  isVisible: boolean;
  isBestSeller: boolean;
  fakePrice: number;
}

const swalTopConfig = {
  background: '#1e293b',
  color: '#fff',
  customClass: {
    container: '!z-[1000000]',
    popup: '!z-[1000001]',
  },
};

const getErrorMessage = (err: unknown, fallback: string): string => {
  if (err instanceof Error && err.message) return err.message;
  return fallback;
};

const EditProductModal = ({ product, onClose, onSuccess }: EditModalProps) => {
  const [loading, setLoading] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const [uploadingVideo, setUploadingVideo] = useState(false);

  const normalizeCategory = (catStr: string) => {
    if (!catStr) return '';
    const safeCat = catStr.toLowerCase();
    if (safeCat.includes('pendidikan') || safeCat.includes('teaching')) return 'teaching';
    if (safeCat.includes('desain') || safeCat.includes('design')) return 'design';
    if (safeCat.includes('foto') || safeCat.includes('video')) return 'photo-video';
    if (safeCat.includes('web') || safeCat.includes('code')) return 'code';
    if (safeCat.includes('produk digital') || safeCat.includes('software')) return 'it-software';
    if (safeCat.includes('ev') || safeCat.includes('auto')) return 'automotive';
    if (safeCat.includes('bisnis') || safeCat.includes('business')) return 'business';
    if (safeCat.includes('lainnya') || safeCat.includes('other')) return 'other';
    return catStr;
  };

  const [formData, setFormData] = useState<EditProductFormState>(() => ({
    ...product,
    image: product.image || '',
    description: product.description ? formatProductDescription(product.description) : '',
    images: product.images || [],
    videoUrl: product.videoUrl || '',
    landingUrl: product.landingUrl || '',
    paymentLink: product.paymentLink || '',
    category: normalizeCategory(product.category),
    isVisible: product.isVisible ?? true,
    isBestSeller: product.isBestSeller || false,
    fakePrice: product.fakePrice || 0
  }));

  const modules = useMemo(() => ({
    toolbar: [
      [{ 'header': [1, 2, 3, false] }],
      ['bold', 'italic', 'underline', 'strike'],
      [{ 'list': 'ordered' }, { 'list': 'bullet' }],
      [{ 'color': [] }, { 'background': [] }],
      [{ 'align': [] }],
      ['link', 'clean']
    ],
  }), []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: (name === 'price' || name === 'fakePrice') ? Number(value) : value
    }));
  };

  const handleDescriptionChange = (content: string) => {
    setFormData(prev => ({ ...prev, description: content }));
  };

  const handleCoverFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setUploadingCover(true);
    try {
      const url = await uploadProductMedia(file, 'covers');
      setFormData(prev => ({ ...prev, image: url }));
    } catch (err: unknown) {
      await Swal.fire({
        icon: 'error',
        title: 'Upload Foto Gagal',
        text: getErrorMessage(err, 'Tidak dapat mengunggah foto utama.'),
        confirmButtonColor: '#ef4444',
        ...swalTopConfig,
      });
    } finally {
      setUploadingCover(false);
    }
  };

  const handleGalleryFilesChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (files.length === 0) return;

    setUploadingGallery(true);
    try {
      const uploadedUrls: string[] = [];
      for (const file of files) {
        const url = await uploadProductMedia(file, 'gallery');
        uploadedUrls.push(url);
      }
      setFormData(prev => ({
        ...prev,
        images: [...prev.images, ...uploadedUrls],
      }));
    } catch (err: unknown) {
      await Swal.fire({
        icon: 'error',
        title: 'Upload Galeri Gagal',
        text: getErrorMessage(err, 'Tidak dapat mengunggah foto galeri.'),
        confirmButtonColor: '#ef4444',
        ...swalTopConfig,
      });
    } finally {
      setUploadingGallery(false);
    }
  };

  const handleVideoFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setUploadingVideo(true);
    try {
      const url = await uploadProductMedia(file, 'videos');
      setFormData(prev => ({ ...prev, videoUrl: url }));
    } catch (err: unknown) {
      await Swal.fire({
        icon: 'error',
        title: 'Upload Video Gagal',
        text: getErrorMessage(err, 'Tidak dapat mengunggah video produk.'),
        confirmButtonColor: '#ef4444',
        ...swalTopConfig,
      });
    } finally {
      setUploadingVideo(false);
    }
  };

  const removeGalleryImage = (indexToRemove: number) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, index) => index !== indexToRemove)
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (uploadingCover || uploadingGallery || uploadingVideo) {
      await Swal.fire({
        icon: 'info',
        title: 'Sedang Mengunggah Media',
        text: 'Tunggu sampai proses upload foto/video selesai terlebih dahulu.',
        ...swalTopConfig,
      });
      return;
    }

    setLoading(true);

    try {
      const cleanedDescription = formData.description
        ? formatProductDescription(formData.description)
        : '';

      const [firestoreDb, { doc, updateDoc }] = await Promise.all([
        getDb(),
        import('firebase/firestore'),
      ]);

      const productRef = doc(firestoreDb, "products", product.id);

      await updateDoc(productRef, {
        name: formData.name,
        price: formData.price,
        fakePrice: formData.fakePrice || 0,
        category: formData.category,
        image: formData.image,
        images: formData.images || [],
        description: cleanedDescription,
        videoUrl: formData.videoUrl || "",
        landingUrl: (formData.landingUrl || "").trim(),
        paymentLink: formData.paymentLink || "",
        isBestSeller: formData.isBestSeller || false,
        isVisible: formData.isVisible
      });

      setLoading(false);
      onSuccess();
      onClose();

      await Swal.fire({
        icon: 'success',
        title: 'Berhasil!',
        text: 'Data produk telah diperbarui.',
        confirmButtonColor: '#0891b2',
        ...swalTopConfig,
      });

    } catch (error) {
      console.error("Update error", error);
      setLoading(false);

      await Swal.fire({
        icon: 'error',
        title: 'Gagal!',
        text: 'Terjadi kesalahan saat menyimpan data.',
        confirmButtonColor: '#ef4444',
        ...swalTopConfig,
      });
    }
  };

  const isBusy = loading || uploadingCover || uploadingGallery || uploadingVideo;

  return (
    <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-[#1e293b] w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-gray-700 shadow-2xl custom-scrollbar">
        <div className="sticky top-0 bg-[#1e293b] z-10 px-6 py-4 border-b border-gray-700 flex justify-between items-center">
          <h2 className="text-xl font-bold text-white">✏️ Edit Produk (Firebase Storage)</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal edit produk"
            className="text-gray-400 hover:text-white text-2xl"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">Foto Utama (Upload ke Firebase)</label>
            <div className="flex gap-4 items-start">
              <div className="w-24 h-24 bg-black rounded-lg overflow-hidden border border-gray-600 flex-shrink-0">
                {formData.image ? (
                  <img src={formData.image} className="w-full h-full object-cover" alt="Preview" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-500 text-xs text-center">
                    {uploadingCover ? 'Uploading...' : 'No Img'}
                  </div>
                )}
              </div>

              <div className="flex-1 space-y-2">
                <input
                  type="file"
                  accept="image/*"
                  disabled={uploadingCover}
                  onChange={handleCoverFileChange}
                  className="block w-full text-sm text-gray-300 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-cyan-600 file:text-white hover:file:bg-cyan-500 cursor-pointer"
                />
                {uploadingCover && (
                  <p className="text-xs text-cyan-400">Mengunggah foto utama ke Firebase Storage...</p>
                )}
                <p className="text-[10px] text-gray-500">*Pilih file baru untuk mengganti foto cover di Firebase Storage.</p>
              </div>
            </div>
          </div>

          <div className="p-4 bg-black/20 rounded-xl border border-gray-700/50">
            <label className="block text-sm font-bold text-cyan-400 mb-3">📸 Galeri Foto (Upload ke Firebase)</label>

            <div className="mb-4">
              <input
                type="file"
                accept="image/*"
                multiple
                disabled={uploadingGallery}
                onChange={handleGalleryFilesChange}
                className="block w-full text-sm text-gray-300 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-slate-700 file:text-white hover:file:bg-cyan-600 cursor-pointer"
              />
              {uploadingGallery && (
                <p className="text-xs text-cyan-400 mt-1.5">Mengunggah foto galeri ke Firebase Storage...</p>
              )}
            </div>

            <div className="grid grid-cols-4 gap-3">
              {formData.images.map((img, idx) => (
                <div key={idx} className="relative group aspect-square bg-black rounded-lg overflow-hidden border border-gray-600">
                  <img src={img} className="w-full h-full object-cover" alt={`Gallery ${idx}`} />
                  <button
                    type="button"
                    onClick={() => removeGalleryImage(idx)}
                    className="absolute top-1 right-1 bg-red-600 text-white w-6 h-6 rounded-full text-xs flex items-center justify-center opacity-80 group-hover:opacity-100 transition shadow-lg"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="p-4 bg-black/20 rounded-xl border border-gray-700/50 space-y-3">
            <label className="block text-sm font-bold text-emerald-400">🎬 Video Produk (Upload File atau Link YouTube)</label>
            <input
              type="file"
              accept="video/mp4,video/webm,video/ogg,video/*"
              disabled={uploadingVideo}
              onChange={handleVideoFileChange}
              className="block w-full text-sm text-gray-300 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-emerald-700 file:text-white hover:file:bg-emerald-600 cursor-pointer"
            />
            {uploadingVideo && (
              <p className="text-xs text-emerald-400">Mengunggah file video ke Firebase Storage...</p>
            )}
            <input
              name="videoUrl"
              value={formData.videoUrl}
              onChange={handleChange}
              className="w-full bg-black/30 border border-gray-600 rounded p-2 text-white focus:border-cyan-500 outline-none text-xs"
              placeholder="URL video Firebase Storage atau link YouTube..."
            />
            {formData.videoUrl && (
              <button
                type="button"
                onClick={() => setFormData(prev => ({ ...prev, videoUrl: '' }))}
                className="text-xs text-rose-400 hover:underline"
              >
                Hapus video produk
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-gray-400">Nama Produk</label>
              <input name="name" value={formData.name} onChange={handleChange} className="w-full bg-black/30 border border-gray-600 rounded p-2 text-white focus:border-cyan-500 outline-none" required />
            </div>

            <div className="space-y-2">
              <div>
                <label className="text-xs text-gray-400">Harga Jual (Rp)</label>
                <input name="price" type="number" value={formData.price} onChange={handleChange} className="w-full bg-black/30 border border-gray-600 rounded p-2 text-white focus:border-cyan-500 outline-none" required />
              </div>

              <div>
                <label className="text-xs text-red-400">Harga Coret / Asli (Opsional)</label>
                <input name="fakePrice" type="number" value={formData.fakePrice} onChange={handleChange} className="w-full bg-black/30 border border-red-500/50 rounded p-2 text-gray-400 line-through focus:border-red-500 outline-none" placeholder="0" />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-gray-400">Kategori</label>
              <select name="category" value={formData.category} onChange={handleChange} className="w-full bg-black/30 border border-gray-600 rounded p-2 text-white focus:border-cyan-500 outline-none">
                <option value="" disabled>Pilih Kategori</option>
                {Object.entries(CATEGORIES).map(([val, label]) => (
                  <option key={val} value={val}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs text-cyan-400 font-semibold">🌐 Link Halaman Web Khusus Produk (Branding Terpisah)</label>
              <input
                name="landingUrl"
                value={formData.landingUrl}
                onChange={handleChange}
                className="w-full bg-black/30 border border-cyan-500/50 rounded p-2 text-white focus:border-cyan-400 outline-none"
                placeholder="https://ev.kazuyastore.com atau /produk/ev"
              />
            </div>
          </div>

          <div>
            <label className="text-xs text-gray-400">Link Pembayaran (Lynk.id / WA)</label>
            <input name="paymentLink" value={formData.paymentLink} onChange={handleChange} className="w-full bg-black/30 border border-gray-600 rounded p-2 text-white focus:border-cyan-500 outline-none" />
          </div>

          <div>
            <label className="text-xs text-gray-400 mb-2 block">Deskripsi Lengkap (Word Editor)</label>
            <div className="bg-white text-black rounded-lg overflow-hidden">
              <ReactQuill
                theme="snow"
                value={formData.description || ''}
                onChange={handleDescriptionChange}
                modules={modules}
                className="h-64 mb-10 text-black"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 pt-4 border-t border-gray-700/50 mt-4">
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                name="isBestSeller"
                checked={formData.isBestSeller}
                onChange={(e) => setFormData(prev => ({ ...prev, isBestSeller: e.target.checked }))}
                id="bestSeller"
                className="w-5 h-5 rounded border-gray-500 bg-black/30 text-cyan-600 focus:ring-cyan-500 cursor-pointer"
              />
              <label htmlFor="bestSeller" className="text-white text-sm cursor-pointer font-medium select-none">
                Jadikan Best Seller ⭐
              </label>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                name="isVisible"
                checked={formData.isVisible}
                onChange={(e) => setFormData(prev => ({ ...prev, isVisible: e.target.checked }))}
                id="isVisible"
                className="w-5 h-5 rounded border-gray-500 bg-black/30 text-green-600 focus:ring-green-500 cursor-pointer"
              />
              <label htmlFor="isVisible" className="text-white text-sm cursor-pointer font-medium select-none">
                Tampilkan Produk 👁️
              </label>
            </div>
          </div>

          <div className="pt-4 border-t border-gray-700 flex justify-end gap-3">
            <button type="button" onClick={onClose} className="px-5 py-2 rounded-lg bg-gray-700 hover:bg-gray-600 text-white transition">Batal</button>
            <button type="submit" disabled={isBusy} className="px-6 py-2 rounded-lg bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold shadow-lg transition disabled:opacity-50">
              {uploadingCover || uploadingGallery || uploadingVideo
                ? "Mengunggah Media..."
                : loading
                  ? "Menyimpan..."
                  : "Simpan Perubahan"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditProductModal;