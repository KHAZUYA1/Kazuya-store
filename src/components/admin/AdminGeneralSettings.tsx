import React, { useState, useEffect } from 'react';
import { getDb } from '../../lib/firebase';
import { uploadBrandLogo } from '../../utils/storageUpload';
import {
  Save, Globe, MessageCircle, Type, CreditCard, Link,
  CheckCircle, AlertCircle, Mail, Image as ImageIcon,
  PlayCircle, Upload, Plus, Trash2
} from 'lucide-react';

export interface CustomPaymentLink {
  id: string;
  label: string;
  url: string;
  price: number;
  active: boolean;
}

export interface PaymentLinksState {
  basic: string;
  premium: string;
  pro: string;
  basicPrice: number;
  premiumPrice: number;
  proPrice: number;
  customLinks: CustomPaymentLink[];
}

interface PaymentLinksDoc extends Partial<PaymentLinksState> {
  prices?: {
    basic?: number;
    premium?: number;
    pro?: number;
  };
}

const DEFAULT_PAYMENT_LINKS: PaymentLinksState = {
  basic: '',
  premium: '',
  pro: '',
  basicPrice: 149000,
  premiumPrice: 560000,
  proPrice: 890000,
  customLinks: []
};

const formatRupiah = (amount: number) =>
  `Rp ${Math.max(0, Number(amount) || 0).toLocaleString('id-ID')}`;

const normalizePaymentUrl = (rawUrl: string): string => {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) return '';
  if (
    trimmed.startsWith('app.midtrans.com/') ||
    trimmed.startsWith('checkout.midtrans.com/')
  ) {
    return `https://${trimmed}`;
  }
  return trimmed;
};

const isValidHttpUrl = (value: string): boolean => {
  if (!value) return true;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
};

const AdminGeneralSettings = () => {
  const [loading, setLoading] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [success, setSuccess] = useState(false);
  const [logoError, setLogoError] = useState(false);

  const [generalData, setGeneralData] = useState({
    siteName: '',
    brandSymbol: '',
    email: '',
    whatsapp: '',
    footerText: '',
    logoUrl: ''
  });

  const [paymentLinks, setPaymentLinks] = useState<PaymentLinksState>(DEFAULT_PAYMENT_LINKS);
  const [newLinkLabel, setNewLinkLabel] = useState('');
  const [newLinkUrl, setNewLinkUrl] = useState('');
  const [newLinkPrice, setNewLinkPrice] = useState<string>('');

  const [freeVideoLinks, setFreeVideoLinks] = useState({
    link_modul_1: '',
    link_modul_2: ''
  });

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
          const payData = paySnap.data() as PaymentLinksDoc;
          const normalizedCustom: CustomPaymentLink[] = Array.isArray(payData.customLinks)
            ? payData.customLinks.map((item, idx) => ({
                id: item?.id || `custom-${idx}`,
                label: item?.label || 'Link Tambahan',
                url: normalizePaymentUrl(item?.url || ''),
                price: Math.max(0, Number(item?.price) || 0),
                active: item?.active !== false
              }))
            : [];

          setPaymentLinks({
            basic: normalizePaymentUrl(payData.basic || ''),
            premium: normalizePaymentUrl(payData.premium || ''),
            pro: normalizePaymentUrl(payData.pro || ''),
            basicPrice: Number(payData.basicPrice ?? payData.prices?.basic ?? DEFAULT_PAYMENT_LINKS.basicPrice) || 0,
            premiumPrice: Number(payData.premiumPrice ?? payData.prices?.premium ?? DEFAULT_PAYMENT_LINKS.premiumPrice) || 0,
            proPrice: Number(payData.proPrice ?? payData.prices?.pro ?? DEFAULT_PAYMENT_LINKS.proPrice) || 0,
            customLinks: normalizedCustom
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

  const handleAddCustomLink = () => {
    const cleanUrl = normalizePaymentUrl(newLinkUrl);
    if (!cleanUrl) {
      alert('Masukkan URL link pembayaran terlebih dahulu.');
      return;
    }
    if (!isValidHttpUrl(cleanUrl)) {
      alert('URL link tambahan harus diawali http:// atau https://.');
      return;
    }

    const nextItem: CustomPaymentLink = {
      id: `link-${Date.now()}`,
      label: newLinkLabel.trim() || 'Paket Tambahan',
      url: cleanUrl,
      price: Math.max(0, Number(newLinkPrice) || 0),
      active: true
    };

    setPaymentLinks((prev) => ({
      ...prev,
      customLinks: [...prev.customLinks, nextItem]
    }));

    setNewLinkLabel('');
    setNewLinkUrl('');
    setNewLinkPrice('');
  };

  const handleUpdateCustomLink = (
    id: string,
    patch: Partial<CustomPaymentLink>
  ) => {
    setPaymentLinks((prev) => ({
      ...prev,
      customLinks: prev.customLinks.map((item) =>
        item.id === id ? { ...item, ...patch } : item
      )
    }));
  };

  const handleRemoveCustomLink = (id: string) => {
    setPaymentLinks((prev) => ({
      ...prev,
      customLinks: prev.customLinks.filter((item) => item.id !== id)
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();

    if (uploadingLogo) {
      alert('Tunggu hingga proses upload logo selesai terlebih dahulu.');
      return;
    }

    const normalizedPaymentPayload: PaymentLinksState = {
      basic: normalizePaymentUrl(paymentLinks.basic),
      premium: normalizePaymentUrl(paymentLinks.premium),
      pro: normalizePaymentUrl(paymentLinks.pro),
      basicPrice: Math.max(0, Number(paymentLinks.basicPrice) || 0),
      premiumPrice: Math.max(0, Number(paymentLinks.premiumPrice) || 0),
      proPrice: Math.max(0, Number(paymentLinks.proPrice) || 0),
      customLinks: paymentLinks.customLinks.map((item) => ({
        id: item.id,
        label: item.label.trim() || 'Paket Tambahan',
        url: normalizePaymentUrl(item.url),
        price: Math.max(0, Number(item.price) || 0),
        active: Boolean(item.active)
      }))
    };

    const invalidTier = [
      { label: 'STARTER', url: normalizedPaymentPayload.basic },
      { label: 'BUILDER', url: normalizedPaymentPayload.premium },
      { label: 'BUSINESS OWNER (VIP)', url: normalizedPaymentPayload.pro }
    ].find((t) => !isValidHttpUrl(t.url));

    if (invalidTier) {
      alert(`URL pembayaran ${invalidTier.label} harus diawali http:// atau https://.`);
      return;
    }

    const invalidCustom = normalizedPaymentPayload.customLinks.find(
      (item) => !isValidHttpUrl(item.url)
    );
    if (invalidCustom) {
      alert(`URL link tambahan "${invalidCustom.label}" harus diawali http:// atau https://.`);
      return;
    }

    setLoading(true);
    setSuccess(false);

    try {
      const [firestoreDb, { doc, setDoc }] = await Promise.all([
        getDb(),
        import('firebase/firestore')
      ]);

      await setDoc(doc(firestoreDb, 'content', 'general_settings'), generalData, { merge: true });
      await setDoc(
        doc(firestoreDb, 'content', 'payment_links'),
        {
          ...normalizedPaymentPayload,
          prices: {
            basic: normalizedPaymentPayload.basicPrice,
            premium: normalizedPaymentPayload.premiumPrice,
            pro: normalizedPaymentPayload.proPrice
          },
          updatedAt: Date.now()
        },
        { merge: true }
      );

      await setDoc(
        doc(firestoreDb, 'settings', 'kurikulum'),
        {
          link_modul_1: freeVideoLinks.link_modul_1.trim(),
          link_modul_2: freeVideoLinks.link_modul_2.trim()
        },
        { merge: true }
      );

      setPaymentLinks(normalizedPaymentPayload);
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
    <form onSubmit={handleSave} className="max-w-4xl mx-auto space-y-4 text-xs pb-14">

      {/* --- BAGIAN 1: IDENTITAS WEBSITE --- */}
      <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700 space-y-3">
        <h2 className="text-sm font-bold text-white flex items-center gap-1.5 border-b border-slate-700/80 pb-2">
          <Globe size={15} className="text-blue-400" /> Identitas Website
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] font-semibold text-slate-300 mb-1">Nama Toko / Brand</label>
            <div className="relative">
              <Globe className="absolute left-3 top-2.5 text-slate-500" size={14} />
              <input
                value={generalData.siteName}
                onChange={(e) => setGeneralData({ ...generalData, siteName: e.target.value })}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg py-1.5 pl-8 pr-3 text-xs text-white focus:outline-none focus:border-blue-500"
                placeholder="Gerbang Digital"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-300 mb-1">Simbol Brand (Opsional)</label>
            <input
              type="text"
              maxLength={4}
              value={generalData.brandSymbol || ''}
              onChange={(e) => setGeneralData({ ...generalData, brandSymbol: e.target.value })}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg py-1.5 px-3 text-xs text-white focus:outline-none focus:border-cyan-500"
              placeholder="Huruf / emoji"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-300 mb-1">Email Official</label>
            <div className="relative">
              <Mail className="absolute left-3 top-2.5 text-pink-500" size={14} />
              <input
                value={generalData.email}
                onChange={(e) => setGeneralData({ ...generalData, email: e.target.value })}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg py-1.5 pl-8 pr-3 text-xs text-white focus:outline-none focus:border-pink-500"
                placeholder="admin@gerbangdigital.my.id"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-300 mb-1">WhatsApp Admin (62...)</label>
            <div className="relative">
              <MessageCircle className="absolute left-3 top-2.5 text-green-500" size={14} />
              <input
                value={generalData.whatsapp}
                onChange={(e) => setGeneralData({ ...generalData, whatsapp: e.target.value })}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg py-1.5 pl-8 pr-3 text-xs text-white focus:outline-none focus:border-green-500"
                placeholder="62812345678"
              />
            </div>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-[11px] font-semibold text-slate-300 mb-1">Teks Footer</label>
            <div className="relative">
              <Type className="absolute left-3 top-2.5 text-slate-500" size={14} />
              <input
                value={generalData.footerText}
                onChange={(e) => setGeneralData({ ...generalData, footerText: e.target.value })}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg py-1.5 pl-8 pr-3 text-xs text-white focus:outline-none focus:border-blue-500"
                placeholder="© 2026 Gerbang Digital Technology"
              />
            </div>
          </div>
        </div>

        {/* Logo */}
        <div className="p-3 bg-slate-900/70 border border-slate-700/80 rounded-lg flex flex-col sm:flex-row gap-3 items-start sm:items-center">
          <div className="w-16 h-12 bg-slate-950 border border-slate-700 rounded-lg flex items-center justify-center overflow-hidden shrink-0">
            {generalData.logoUrl && !logoError ? (
              <img
                src={generalData.logoUrl}
                alt="Preview Logo"
                className="max-h-10 max-w-14 object-contain"
                onError={() => setLogoError(true)}
              />
            ) : (
              <span className="text-[10px] text-slate-500">{uploadingLogo ? '...' : 'Logo'}</span>
            )}
          </div>

          <div className="flex-1 w-full space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label className="inline-flex items-center gap-1 text-[11px] font-semibold text-purple-300 cursor-pointer">
                <Upload size={12} /> Upload Logo
                <input
                  type="file"
                  accept="image/*"
                  disabled={uploadingLogo}
                  onChange={handleLogoFileUpload}
                  className="hidden"
                />
              </label>
              {generalData.logoUrl && (
                <button
                  type="button"
                  onClick={() => {
                    setLogoError(false);
                    setGeneralData({ ...generalData, logoUrl: '' });
                  }}
                  className="text-[10px] text-rose-400 hover:underline"
                >
                  Hapus
                </button>
              )}
            </div>
            <div className="relative">
              <ImageIcon className="absolute left-2.5 top-2 text-purple-400" size={13} />
              <input
                value={generalData.logoUrl}
                onChange={(e) => {
                  setLogoError(false);
                  setGeneralData({ ...generalData, logoUrl: e.target.value });
                }}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg py-1.5 pl-7 pr-2.5 text-[11px] text-white focus:outline-none focus:border-purple-500"
                placeholder="URL logo Firebase Storage..."
              />
            </div>
          </div>
        </div>
      </div>

      {/* --- VIDEO MODUL GRATIS --- */}
      <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700 space-y-3">
        <h2 className="text-sm font-bold text-white flex items-center gap-1.5 border-b border-slate-700/80 pb-2">
          <PlayCircle size={15} className="text-green-400" /> Link Modul Gratis
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="relative">
            <Link className="absolute left-3 top-2.5 text-slate-500" size={13} />
            <input
              type="text"
              placeholder="Video Modul 1 (Mindset)"
              value={freeVideoLinks.link_modul_1}
              onChange={(e) => setFreeVideoLinks({ ...freeVideoLinks, link_modul_1: e.target.value })}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg py-1.5 pl-8 pr-3 text-xs text-white focus:outline-none focus:border-green-500"
            />
          </div>
          <div className="relative">
            <Link className="absolute left-3 top-2.5 text-slate-500" size={13} />
            <input
              type="text"
              placeholder="Video Modul 2 (Instalasi)"
              value={freeVideoLinks.link_modul_2}
              onChange={(e) => setFreeVideoLinks({ ...freeVideoLinks, link_modul_2: e.target.value })}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg py-1.5 pl-8 pr-3 text-xs text-white focus:outline-none focus:border-green-500"
            />
          </div>
        </div>
      </div>

      {/* --- BAGIAN 2: LINK PEMBAYARAN & HARGA --- */}
      <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-700/80 pb-2">
          <h2 className="text-sm font-bold text-white flex items-center gap-1.5">
            <CreditCard size={15} className="text-cyan-400" /> Link Pembayaran (Midtrans) & Harga
          </h2>
          <span className="text-[10px] text-slate-400 font-mono">content/payment_links</span>
        </div>

        <div className="space-y-2.5">
          {/* STARTER */}
          <div className="p-3 bg-slate-900/70 rounded-lg border border-slate-700/80 space-y-1.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-semibold text-slate-200">STARTER (Basic)</span>
              <span className="font-bold text-emerald-400">{formatRupiah(paymentLinks.basicPrice)}</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
              <div className="relative sm:col-span-8">
                <Link className="absolute left-2.5 top-2 text-slate-500" size={13} />
                <input
                  type="text"
                  placeholder="https://app.midtrans.com/payment-links/..."
                  value={paymentLinks.basic}
                  onChange={(e) => setPaymentLinks({ ...paymentLinks, basic: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg py-1.5 pl-7 pr-2.5 text-[11px] text-white focus:outline-none focus:border-cyan-500"
                />
              </div>
              <input
                type="number"
                min={0}
                step={1000}
                value={paymentLinks.basicPrice}
                onChange={(e) =>
                  setPaymentLinks({ ...paymentLinks, basicPrice: Math.max(0, Number(e.target.value) || 0) })
                }
                className="sm:col-span-4 bg-slate-950 border border-slate-700 rounded-lg py-1.5 px-2.5 text-[11px] font-bold text-emerald-300"
                placeholder="Harga Rp"
              />
            </div>
          </div>

          {/* BUILDER */}
          <div className="p-3 bg-slate-900/70 rounded-lg border border-slate-700/80 space-y-1.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-semibold text-slate-200">BUILDER (Premium)</span>
              <span className="font-bold text-emerald-400">{formatRupiah(paymentLinks.premiumPrice)}</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
              <div className="relative sm:col-span-8">
                <Link className="absolute left-2.5 top-2 text-slate-500" size={13} />
                <input
                  type="text"
                  placeholder="https://app.midtrans.com/payment-links/..."
                  value={paymentLinks.premium}
                  onChange={(e) => setPaymentLinks({ ...paymentLinks, premium: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg py-1.5 pl-7 pr-2.5 text-[11px] text-white focus:outline-none focus:border-cyan-500"
                />
              </div>
              <input
                type="number"
                min={0}
                step={1000}
                value={paymentLinks.premiumPrice}
                onChange={(e) =>
                  setPaymentLinks({ ...paymentLinks, premiumPrice: Math.max(0, Number(e.target.value) || 0) })
                }
                className="sm:col-span-4 bg-slate-950 border border-slate-700 rounded-lg py-1.5 px-2.5 text-[11px] font-bold text-emerald-300"
                placeholder="Harga Rp"
              />
            </div>
          </div>

          {/* VIP */}
          <div className="p-3 bg-amber-500/10 rounded-lg border border-amber-500/35 space-y-1.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-semibold text-amber-300">👑 BUSINESS OWNER (VIP)</span>
              <span className="font-bold text-amber-200">{formatRupiah(paymentLinks.proPrice)}</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
              <div className="relative sm:col-span-8">
                <Link className="absolute left-2.5 top-2 text-amber-500" size={13} />
                <input
                  type="text"
                  placeholder="https://app.midtrans.com/payment-links/..."
                  value={paymentLinks.pro}
                  onChange={(e) => setPaymentLinks({ ...paymentLinks, pro: e.target.value })}
                  className="w-full bg-slate-950 border border-amber-500/45 rounded-lg py-1.5 pl-7 pr-2.5 text-[11px] text-white focus:outline-none focus:border-amber-400"
                />
              </div>
              <input
                type="number"
                min={0}
                step={1000}
                value={paymentLinks.proPrice}
                onChange={(e) =>
                  setPaymentLinks({ ...paymentLinks, proPrice: Math.max(0, Number(e.target.value) || 0) })
                }
                className="sm:col-span-4 bg-slate-950 border border-amber-500/45 rounded-lg py-1.5 px-2.5 text-[11px] font-bold text-amber-200"
                placeholder="Harga Rp"
              />
            </div>
            <p className="text-[10px] text-slate-400 flex items-center gap-1">
              <AlertCircle size={11} /> Samakan nominal dengan Midtrans ({formatRupiah(paymentLinks.proPrice)})
            </p>
          </div>

          {/* LINK TAMBAHAN */}
          {paymentLinks.customLinks.length > 0 && (
            <div className="space-y-2 pt-1">
              {paymentLinks.customLinks.map((item) => (
                <div
                  key={item.id}
                  className="p-2.5 bg-slate-900/80 rounded-lg border border-cyan-500/25 space-y-1.5"
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={item.label}
                      onChange={(e) => handleUpdateCustomLink(item.id, { label: e.target.value })}
                      className="flex-1 bg-slate-950 border border-slate-700 rounded-md px-2.5 py-1 text-[11px] font-semibold text-white"
                      placeholder="Label"
                    />
                    <label className="inline-flex items-center gap-1 text-[10px] text-slate-300">
                      <input
                        type="checkbox"
                        checked={item.active}
                        onChange={(e) => handleUpdateCustomLink(item.id, { active: e.target.checked })}
                        className="accent-emerald-500"
                      />
                      Aktif
                    </label>
                    <button
                      type="button"
                      onClick={() => handleRemoveCustomLink(item.id)}
                      className="p-1 rounded bg-rose-500/15 text-rose-300 hover:bg-rose-500/25"
                      title="Hapus"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                    <input
                      type="text"
                      value={item.url}
                      onChange={(e) => handleUpdateCustomLink(item.id, { url: e.target.value })}
                      className="sm:col-span-8 bg-slate-950 border border-slate-700 rounded-md px-2.5 py-1 text-[11px] text-amber-200"
                      placeholder="URL pembayaran"
                    />
                    <input
                      type="number"
                      min={0}
                      step={1000}
                      value={item.price}
                      onChange={(e) =>
                        handleUpdateCustomLink(item.id, { price: Math.max(0, Number(e.target.value) || 0) })
                      }
                      className="sm:col-span-4 bg-slate-950 border border-slate-700 rounded-md px-2.5 py-1 text-[11px] font-bold text-emerald-300"
                      placeholder="Harga Rp"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* TAMBAH LINK BARU */}
          <div className="p-2.5 bg-slate-950/60 rounded-lg border border-dashed border-cyan-500/40 space-y-2">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
              <input
                type="text"
                value={newLinkLabel}
                onChange={(e) => setNewLinkLabel(e.target.value)}
                className="sm:col-span-3 bg-slate-900 border border-slate-700 rounded-md px-2.5 py-1.5 text-[11px] text-white"
                placeholder="Label promo"
              />
              <input
                type="text"
                value={newLinkUrl}
                onChange={(e) => setNewLinkUrl(e.target.value)}
                className="sm:col-span-6 bg-slate-900 border border-slate-700 rounded-md px-2.5 py-1.5 text-[11px] text-white"
                placeholder="https://app.midtrans.com/payment-links/..."
              />
              <input
                type="number"
                min={0}
                step={1000}
                value={newLinkPrice}
                onChange={(e) => setNewLinkPrice(e.target.value)}
                className="sm:col-span-3 bg-slate-900 border border-slate-700 rounded-md px-2.5 py-1.5 text-[11px] text-white"
                placeholder="Harga Rp"
              />
            </div>
            <button
              type="button"
              onClick={handleAddCustomLink}
              className="inline-flex items-center gap-1 px-3 py-1 rounded-md bg-cyan-500/20 text-cyan-200 hover:bg-cyan-500/30 text-[11px] font-semibold"
            >
              <Plus size={12} /> Tambah Link
            </button>
          </div>
        </div>
      </div>

      {/* --- SIMPAN --- */}
      <div className="sticky bottom-3 z-20 flex justify-end">
        <button
          type="submit"
          disabled={isBusy}
          className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white font-bold py-2.5 px-5 rounded-xl shadow-lg text-xs flex items-center gap-2 disabled:opacity-50"
        >
          <Save size={15} />
          {uploadingLogo ? 'Upload...' : loading ? 'Menyimpan...' : 'SIMPAN SEMUA PERUBAHAN'}
        </button>
      </div>

      {success && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 bg-emerald-500 text-slate-950 font-bold text-xs px-4 py-2 rounded-full shadow-xl flex items-center gap-1.5 z-50">
          <CheckCircle size={15} /> Data Berhasil Disimpan!
        </div>
      )}
    </form>
  );
};

export default AdminGeneralSettings;