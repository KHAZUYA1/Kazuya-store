import React, { useState, useEffect } from 'react';
import { getDb } from '../../lib/firebase';
import { uploadBrandLogo } from '../../utils/storageUpload';
import {
  Save, Globe, MessageCircle, Type, CreditCard, Link,
  CheckCircle, AlertCircle, Mail, Image as ImageIcon,
  PlayCircle, Upload
} from 'lucide-react';

interface PaymentLinksState {
  basic: string;
  premium: string;
  pro: string;
}

const AdminGeneralSettings = () => {
  const [loading, setLoading] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [success, setSuccess] = useState(false);
  const [logoError, setLogoError] = useState(false);

  // --- STATE 1: DATA IDENTITAS ---
  const [generalData, setGeneralData] = useState({
    siteName: '',
    brandSymbol: '',
    email: '',
    whatsapp: '',
    footerText: '',
    logoUrl: ''
  });

  // --- STATE 2: LINK PEMBAYARAN ---
  const [paymentLinks, setPaymentLinks] = useState<PaymentLinksState>({
    basic: '',
    premium: '',
    pro: ''
  });

  // --- STATE 3: LINK VIDEO / MODUL GRATIS ---
  const [freeVideoLinks, setFreeVideoLinks] = useState({
    link_modul_1: '',
    link_modul_2: ''
  });

  // 1. Fetch Data saat Load
  useEffect(() => {
    let active = true;

    const fetchData = async () => {
      try {
        const [firestoreDb, { doc, getDoc }] = await Promise.all([
          getDb(),
          import('firebase/firestore')
        ]);

        const genSnap = await getDoc(doc(firestoreDb, 'content', 'general_settings'));
        if (active && genSnap.exists()) {
          setGeneralData((prev) => ({ ...prev, ...genSnap.data() }));
        }

        const paySnap = await getDoc(doc(firestoreDb, 'content', 'payment_links'));
        if (active && paySnap.exists()) {
          const payData = paySnap.data() as Partial<PaymentLinksState>;
          setPaymentLinks({
            basic: payData.basic || '',
            premium: payData.premium || '',
            pro: payData.pro || ''
          });
        }

        const videoSnap = await getDoc(doc(firestoreDb, 'settings', 'kurikulum'));
        if (active && videoSnap.exists()) {
          const videoData = videoSnap.data();
          setFreeVideoLinks({
            link_modul_1: videoData.link_modul_1 || '',
            link_modul_2: videoData.link_modul_2 || ''
          });
        }
      } catch (error) {
        console.error('Error fetching settings:', error);
      }
    };

    fetchData();
    return () => {
      active = false;
    };
  }, []);

  // Upload Logo ke Firebase Storage
  const handleLogoFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setUploadingLogo(true);
    setLogoError(false);

    try {
      const downloadUrl = await uploadBrandLogo(file);
      setGeneralData((prev) => ({ ...prev, logoUrl: downloadUrl }));
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : 'Gagal mengunggah logo ke Firebase Storage!';
      alert(message);
      console.error('Logo upload error:', error);
    } finally {
      setUploadingLogo(false);
    }
  };

  // 2. Simpan Perubahan
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();

    if (uploadingLogo) {
      alert('Tunggu hingga proses upload logo selesai terlebih dahulu.');
      return;
    }

    setLoading(true);
    setSuccess(false);

    try {
      const [firestoreDb, { doc, setDoc }] = await Promise.all([
        getDb(),
        import('firebase/firestore')
      ]);

      await setDoc(doc(firestoreDb, 'content', 'general_settings'), generalData);
      await setDoc(doc(firestoreDb, 'content', 'payment_links'), paymentLinks);

      await setDoc(
        doc(firestoreDb, 'settings', 'kurikulum'),
        {
          link_modul_1: freeVideoLinks.link_modul_1,
          link_modul_2: freeVideoLinks.link_modul_2
        },
        { merge: true }
      );

      setSuccess(true);
      window.setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      alert('Gagal menyimpan pengaturan!');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const isBusy = loading || uploadingLogo;

  return (
    <form onSubmit={handleSave} className="space-y-8 animate-fade-in pb-10">

      {/* --- BAGIAN 1: IDENTITAS WEBSITE --- */}
      <div className="bg-slate-800/50 p-6 md:p-8 rounded-2xl border border-slate-700">
        <h2 className="text-xl font-bold text-white flex items-center gap-2 border-b border-slate-700 pb-4 mb-6">
          <Globe className="text-blue-400" /> Identitas Website
        </h2>

        <div className="grid gap-6">
          {/* Nama Toko */}
          <div>
            <label className="block text-sm font-bold text-slate-300 mb-2">Nama Toko / Brand</label>
            <div className="relative">
              <Globe className="absolute left-4 top-3.5 text-slate-500" size={18} />
              <input
                value={generalData.siteName}
                onChange={(e) => setGeneralData({ ...generalData, siteName: e.target.value })}
                className="w-full bg-slate-900 border border-slate-600 rounded-xl py-3 pl-12 pr-4 text-white focus:outline-none focus:border-blue-500 transition-colors"
                placeholder="Contoh: Gerbang Digital"
              />
            </div>
          </div>

          {/* Simbol Kotak Brand (Opsional) */}
          <div>
            <label className="block text-sm font-bold text-slate-300 mb-2">
              Simbol Kotak Brand (Opsional)
            </label>
            <input
              type="text"
              maxLength={4}
              value={generalData.brandSymbol || ''}
              onChange={(e) => setGeneralData({ ...generalData, brandSymbol: e.target.value })}
              className="w-full bg-slate-900 border border-slate-600 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-cyan-500 transition-colors"
              placeholder="Kosongkan dulu atau isi simbol/huruf/emoji pengganti kotak brand..."
            />
          </div>

          {/* LOGO KOMBINASI: UPLOAD FIREBASE STORAGE & LINK URL */}
          <div className="p-4 bg-slate-900/60 border border-slate-700 rounded-xl space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="block text-sm font-bold text-slate-200">
                Logo Website (Upload ke Firebase atau Pakai Link URL)
              </label>
              {generalData.logoUrl && (
                <button
                  type="button"
                  onClick={() => {
                    setLogoError(false);
                    setGeneralData({ ...generalData, logoUrl: '' });
                  }}
                  className="text-xs text-rose-400 hover:underline"
                >
                  Hapus Logo
                </button>
              )}
            </div>

            <div className="flex flex-col sm:flex-row gap-4 items-start">
              {/* Kotak Preview */}
              <div className="w-28 h-20 bg-slate-900 border border-slate-700 rounded-xl flex items-center justify-center overflow-hidden shrink-0 shadow-inner">
                {generalData.logoUrl && !logoError ? (
                  <img
                    src={generalData.logoUrl}
                    alt="Preview Logo"
                    className="max-h-16 max-w-24 object-contain drop-shadow"
                    onError={() => setLogoError(true)}
                  />
                ) : (
                  <span className="text-[11px] text-slate-500 text-center px-2">
                    {uploadingLogo ? 'Uploading...' : 'Preview Logo'}
                  </span>
                )}
              </div>

              {/* Kontrol Upload + Input URL */}
              <div className="flex-1 w-full space-y-3">
                <div>
                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-purple-300 mb-1.5">
                    <Upload size={14} /> Upload File Logo ke Firebase Storage
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    disabled={uploadingLogo}
                    onChange={handleLogoFileUpload}
                    className="block w-full text-xs text-slate-300 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-purple-600 file:text-white hover:file:bg-purple-500 cursor-pointer disabled:opacity-50"
                  />
                  {uploadingLogo && (
                    <p className="text-xs text-purple-300 mt-1">
                      Mengunggah file logo ke Firebase Storage...
                    </p>
                  )}
                </div>

                <div className="relative">
                  <ImageIcon className="absolute left-4 top-3 text-purple-400" size={18} />
                  <input
                    value={generalData.logoUrl}
                    onChange={(e) => {
                      setLogoError(false);
                      setGeneralData({ ...generalData, logoUrl: e.target.value });
                    }}
                    className="w-full bg-slate-900 border border-slate-600 rounded-xl py-2.5 pl-12 pr-4 text-xs sm:text-sm text-white focus:outline-none focus:border-purple-500 transition-colors"
                    placeholder="URL Firebase Storage otomatis terisi atau masukkan link gambar..."
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Email Official */}
          <div>
            <label className="block text-sm font-bold text-slate-300 mb-2">Email Official</label>
            <div className="relative">
              <Mail className="absolute left-4 top-3.5 text-pink-500" size={18} />
              <input
                value={generalData.email}
                onChange={(e) => setGeneralData({ ...generalData, email: e.target.value })}
                className="w-full bg-slate-900 border border-slate-600 rounded-xl py-3 pl-12 pr-4 text-white focus:outline-none focus:border-pink-500 transition-colors"
                placeholder="Contoh: admin@gerbangdigital.my.id"
              />
            </div>
          </div>

          {/* WhatsApp */}
          <div>
            <label className="block text-sm font-bold text-slate-300 mb-2">Nomor WhatsApp Admin (Format: 62...)</label>
            <div className="relative">
              <MessageCircle className="absolute left-4 top-3.5 text-green-500" size={18} />
              <input
                value={generalData.whatsapp}
                onChange={(e) => setGeneralData({ ...generalData, whatsapp: e.target.value })}
                className="w-full bg-slate-900 border border-slate-600 rounded-xl py-3 pl-12 pr-4 text-white focus:outline-none focus:border-green-500 transition-colors"
                placeholder="Contoh: 62812345678"
              />
            </div>
          </div>

          {/* Footer */}
          <div>
            <label className="block text-sm font-bold text-slate-300 mb-2">Teks Footer (Copyright)</label>
            <div className="relative">
              <Type className="absolute left-4 top-3.5 text-slate-500" size={18} />
              <input
                value={generalData.footerText}
                onChange={(e) => setGeneralData({ ...generalData, footerText: e.target.value })}
                className="w-full bg-slate-900 border border-slate-600 rounded-xl py-3 pl-12 pr-4 text-white focus:outline-none focus:border-blue-500 transition-colors"
                placeholder="Contoh: © 2026 Gerbang Digital Technology"
              />
            </div>
          </div>
        </div>
      </div>

      {/* --- PENGATURAN VIDEO GRATIS --- */}
      <div className="bg-slate-800/50 p-6 md:p-8 rounded-2xl border border-slate-700">
        <h2 className="text-xl font-bold text-white flex items-center gap-2 border-b border-slate-700 pb-4 mb-6">
          <PlayCircle className="text-green-400" /> Link Akses Modul Gratis (Trial)
        </h2>

        <div className="space-y-6">
          <div>
            <label className="block text-sm font-bold text-slate-300 mb-2">Link Video Modul 1 (Mindset)</label>
            <div className="relative">
              <Link className="absolute left-4 top-3.5 text-slate-500" size={18} />
              <input
                type="text"
                placeholder="Masukkan link YouTube / Drive / File..."
                value={freeVideoLinks.link_modul_1}
                onChange={(e) => setFreeVideoLinks({ ...freeVideoLinks, link_modul_1: e.target.value })}
                className="w-full bg-slate-900 border border-slate-600 rounded-xl py-3 pl-12 pr-4 text-white focus:outline-none focus:border-green-500 transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-300 mb-2">Link Video Modul 2 (Instalasi Tools)</label>
            <div className="relative">
              <Link className="absolute left-4 top-3.5 text-slate-500" size={18} />
              <input
                type="text"
                placeholder="Masukkan link YouTube / Drive / File..."
                value={freeVideoLinks.link_modul_2}
                onChange={(e) => setFreeVideoLinks({ ...freeVideoLinks, link_modul_2: e.target.value })}
                className="w-full bg-slate-900 border border-slate-600 rounded-xl py-3 pl-12 pr-4 text-white focus:outline-none focus:border-green-500 transition-colors"
              />
            </div>
          </div>
        </div>
      </div>

      {/* --- BAGIAN 2: PENGATURAN PEMBAYARAN (LINK) --- */}
      <div className="bg-slate-800/50 p-6 md:p-8 rounded-2xl border border-slate-700">
        <h2 className="text-xl font-bold text-white flex items-center gap-2 border-b border-slate-700 pb-4 mb-6">
          <CreditCard className="text-cyan-400" /> Link Pembayaran (Midtrans)
        </h2>

        <div className="space-y-6">
          <div>
            <label className="block text-sm font-bold text-slate-300 mb-2">Link Paket STARTER (Basic)</label>
            <div className="relative">
              <Link className="absolute left-4 top-3.5 text-slate-500" size={18} />
              <input
                type="text"
                placeholder="https://app.midtrans.com/payment-links/..."
                value={paymentLinks.basic}
                onChange={(e) => setPaymentLinks({ ...paymentLinks, basic: e.target.value })}
                className="w-full bg-slate-900 border border-slate-600 rounded-xl py-3 pl-12 pr-4 text-white focus:outline-none focus:border-cyan-500 transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-300 mb-2">Link Paket BUILDER (Premium)</label>
            <div className="relative">
              <Link className="absolute left-4 top-3.5 text-slate-500" size={18} />
              <input
                type="text"
                placeholder="https://app.midtrans.com/payment-links/..."
                value={paymentLinks.premium}
                onChange={(e) => setPaymentLinks({ ...paymentLinks, premium: e.target.value })}
                className="w-full bg-slate-900 border border-slate-600 rounded-xl py-3 pl-12 pr-4 text-white focus:outline-none focus:border-cyan-500 transition-colors"
              />
            </div>
          </div>

          <div className="p-4 bg-gradient-to-r from-yellow-500/10 to-orange-500/10 rounded-xl border border-yellow-500/30">
            <label className="block text-sm font-bold text-yellow-400 mb-2 flex items-center gap-2">
              👑 Link Paket BUSINESS OWNER (VIP)
            </label>
            <div className="relative">
              <Link className="absolute left-4 top-3.5 text-yellow-600" size={18} />
              <input
                type="text"
                placeholder="https://app.midtrans.com/payment-links/..."
                value={paymentLinks.pro}
                onChange={(e) => setPaymentLinks({ ...paymentLinks, pro: e.target.value })}
                className="w-full bg-slate-900 border border-yellow-500/50 rounded-xl py-3 pl-12 pr-4 text-white focus:outline-none focus:border-yellow-500 transition-colors shadow-[0_0_15px_rgba(234,179,8,0.1)]"
              />
            </div>
            <p className="text-xs text-slate-400 mt-2 flex items-center gap-1">
              <AlertCircle size={12} /> Pastikan link ini aktif dan nominalnya sesuai (Rp 890.000)
            </p>
          </div>
        </div>
      </div>

      {/* --- TOMBOL SIMPAN --- */}
      <div className="sticky bottom-4 z-20 flex justify-end">
        <button
          type="submit"
          disabled={isBusy}
          className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white font-bold py-4 px-10 rounded-2xl shadow-xl hover:shadow-cyan-500/20 transition-all transform hover:scale-105 flex items-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {uploadingLogo
            ? 'Mengunggah Logo...'
            : loading
              ? 'Menyimpan...'
              : <><Save size={20} /> SIMPAN SEMUA PERUBAHAN</>}
        </button>
      </div>

      {/* Notifikasi Sukses */}
      {success && (
        <div className="fixed bottom-10 left-1/2 -translate-x-1/2 bg-green-500 text-white px-6 py-3 rounded-full shadow-2xl flex items-center gap-2 animate-bounce z-50">
          <CheckCircle size={20} /> Data Berhasil Disimpan!
        </div>
      )}

    </form>
  );
};

export default AdminGeneralSettings;