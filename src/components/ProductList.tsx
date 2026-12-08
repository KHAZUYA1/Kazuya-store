import { useEffect, useState } from 'react';
import { getDocs, query, orderBy, limit } from 'firebase/firestore';
import { productsCollection } from '../lib/firebase';
import type { Product } from '../types';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { handleDeleteProduct } from '../utils/adminActions';
import EditProductModal from './admin/EditProductModal';
import TiltCard from './TiltCard';
import RevealOnScroll from './RevealOnScroll';

const getEmbedUrl = (url: string) => {
  if (!url) return null;
  let videoId = '';
  if (url.includes('v=')) videoId = url.split('v=')[1].split('&')[0];
  else if (url.includes('youtu.be/')) videoId = url.split('youtu.be/')[1].split('?')[0];
  else if (url.includes('shorts/')) videoId = url.split('shorts/')[1].split('?')[0];
  else if (url.includes('embed/')) videoId = url.split('embed/')[1].split('?')[0];
  return videoId
    ? `https://www.youtube.com/embed/${videoId}?rel=0&modestbranding=1&playsinline=1&fs=1`
    : null;
};

const isNativeVideo = (url: string) => {
  if (!url) return false;
  return (
    url.toLowerCase().includes('.mp4') ||
    url.toLowerCase().includes('.webm') ||
    url.toLowerCase().includes('.ogg')
  );
};

// Merapikan potongan kata tanpa menghapus Enter / baris baru / alignment dari editor
export const formatProductDescription = (rawText?: string): string => {
  if (!rawText || !rawText.trim()) {
    return '<p>Rincian lengkap tersedia di paket.</p>';
  }

  const base = rawText
    .replace(/[\u200B-\u200D\uFEFF\u00AD]/g, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/\u00A0/g, ' ')
    .replace(/\r\n?/g, '\n');

  const fixBrokenWords = (str: string): string =>
    str
      .replace(/-\s*\n+\s*/g, '-')
      .replace(/([A-Za-zÀ-ÿ])\s*\n+\s*([A-Za-zÀ-ÿ])/g, '$1$2')
      .replace(/\n+/g, ' ')
      .replace(/[ \t]{2,}/g, ' ')
      .replace(/\s+([.,!?;:])/g, '$1');

  const hasHtmlTags = /<\/?[a-z][\s\S]*>/i.test(base);

  if (!hasHtmlTags) {
    const lines = base
      .replace(/-\s*\n+\s*/g, '-')
      .replace(/([A-Za-zÀ-ÿ])\s*\n+\s*([A-Za-zÀ-ÿ])/g, '$1$2')
      .split('\n')
      .map((line) => fixBrokenWords(line).trim());

    return `<p>${lines.join('<br />')}</p>`;
  }

  if (typeof document !== 'undefined') {
    const box = document.createElement('div');
    box.innerHTML = base;

    const walker = document.createTreeWalker(box, NodeFilter.SHOW_TEXT);
    const textNodes: Text[] = [];
    let current = walker.nextNode();
    while (current) {
      textNodes.push(current as Text);
      current = walker.nextNode();
    }

    textNodes.forEach((tn) => {
      tn.nodeValue = fixBrokenWords(tn.nodeValue || '');
    });

    const blockTags = new Set(['P', 'DIV', 'LI', 'H1', 'H2', 'H3', 'H4', 'BLOCKQUOTE', 'PRE']);
    box.querySelectorAll('*').forEach((el) => {
      if (blockTags.has(el.tagName)) {
        const children = Array.from(el.childNodes);
        for (let i = 0; i < children.length - 1; i++) {
          const a = children[i];
          const b = children[i + 1];
          const aTxt = a.textContent || '';
          const bTxt = b.textContent || '';

          if (
            /[A-Za-zÀ-ÿ]$/.test(aTxt.trimEnd()) &&
            /^[a-zà-ÿ]/.test(bTxt.trimStart()) &&
            !/\s$/.test(aTxt) &&
            !/^\s/.test(bTxt) &&
            b.nodeType === Node.TEXT_NODE
          ) {
            b.nodeValue = bTxt.trimStart();
          }
        }
      }
    });

    return box.innerHTML.trim() || '<p>Rincian lengkap tersedia di paket.</p>';
  }

  return fixBrokenWords(base).trim();
};

const getCategoryLabel = (cat: string, t: any) => {
  if (!cat) return t('catOther') || 'Modul & Blueprint';

  const safeCat = cat.toLowerCase().trim();

  const map: Record<string, string> = {
    streaming: 'catStreaming',
    gaming: 'catGaming',
    code: 'catCode',
    automotive: 'catAuto',
    lifestyle: 'catLifestyle',
    business: 'catBusiness',
    health: 'catHealth',
    'it-software': 'catIT',
    teaching: 'catTeaching',
    marketing: 'catMarketing',
    design: 'catDesign',
    finance: 'catFinance',
    'photo-video': 'catPhoto',
    development: 'catDev',
    music: 'catMusic',
    other: 'catOther',
    pendidikan: 'catTeaching',
    desain: 'catDesign',
    'foto & video': 'catPhoto',
    'web programming': 'catCode',
    'produk digital': 'catIT',
    'ev technology': 'catAuto',
    'e-book': 'catTeaching',
    lainnya: 'catOther',
  };

  const key = map[safeCat] || 'catOther';
  return t(key) || cat;
};

const ProductCardContent = ({ p, isAdmin, t, onEdit, onDelete, isDesktop }: any) => {
  const cardStyle = isDesktop
    ? 'glass-panel hover:-translate-y-2 hover:shadow-cyan-500/20'
    : 'bg-white dark:bg-[#1e293b] border-gray-200 dark:border-gray-800 shadow-sm dark:shadow-none';

  const hasDiscount = p && p.fakePrice && p.fakePrice > p.price;

  return (
    <div
      className={`group ${cardStyle} rounded-xl md:rounded-2xl overflow-hidden transition-all duration-300 relative cursor-pointer h-full border dark:border-white/5 ${
        p.isVisible === false ? 'opacity-50 grayscale border-red-500' : ''
      }`}
    >
      {isAdmin && (
        <div className="absolute top-2 left-2 z-30 flex gap-2">
          <button
            className="bg-black/60 text-white p-1.5 rounded-lg hover:bg-yellow-500 transition text-xs"
            onClick={(e) => {
              e.stopPropagation();
              onEdit(p);
            }}
          >
            ✏️
          </button>
          <button
            className="bg-black/60 text-white p-1.5 rounded-lg hover:bg-red-600 transition text-xs"
            onClick={(e) => {
              e.stopPropagation();
              onDelete(p.id);
            }}
          >
            🗑️
          </button>
        </div>
      )}

      <div className="relative h-36 md:h-52 bg-gray-200 dark:bg-gray-900 overflow-hidden">
        {p.image ? (
          isNativeVideo(p.image) ? (
            <video
              src={p.image}
              className="w-full h-full object-cover pointer-events-none"
              autoPlay
              muted
              loop
              playsInline
            />
          ) : (
            <img
              src={p.image}
              className="w-full h-full object-cover"
              loading="lazy"
              alt={p.name}
            />
          )
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400 dark:text-gray-700 text-3xl font-bold">
            ?
          </div>
        )}

        {p.isBestSeller && (
          <div className="absolute top-2 right-2 z-10 px-2 py-0.5 bg-emerald-400 text-slate-950 text-[9px] md:text-[10px] font-bold rounded shadow">
            {t('bestLabel') || 'DIREKOMENDASIKAN'}
          </div>
        )}

        {isDesktop && (
          <div className="absolute bottom-0 left-0 w-full h-1/2 bg-gradient-to-t from-black/90 to-transparent opacity-0 dark:opacity-100 transition-opacity"></div>
        )}

        <span className="absolute bottom-2 left-2.5 text-[9px] md:text-[10px] font-bold text-white uppercase tracking-wider bg-cyan-600 px-2 py-0.5 rounded shadow">
          {getCategoryLabel(p.category, t)}
        </span>
      </div>

      <div className="p-3 md:p-4 flex flex-col h-[calc(100%-9rem)] md:h-[calc(100%-13rem)] justify-between">
        <div>
          <h3
            className={`font-bold text-xs md:text-base text-slate-900 dark:text-white leading-snug mb-1 line-clamp-2 ${
              isDesktop ? 'group-hover:text-cyan-600 dark:group-hover:text-cyan-400' : ''
            }`}
          >
            {p.name}
          </h3>
        </div>
        <div className="mt-2 pt-2 border-t border-gray-100 dark:border-white/5">
          {hasDiscount && (
            <p className="text-[10px] md:text-xs text-gray-400 line-through decoration-rose-500">
              Rp {p.fakePrice.toLocaleString('id-ID')}
            </p>
          )}
          <p className="font-black text-xs md:text-lg text-cyan-600 dark:text-cyan-400 font-mono">
            Rp {p.price.toLocaleString('id-ID')}
          </p>
        </div>
      </div>
    </div>
  );
};

const ProductModal = ({ p, onClose, t }: { p: Product; onClose: () => void; t: any }) => {
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);

  const ytEmbedUrl = p.videoUrl ? getEmbedUrl(p.videoUrl) : null;
  const mediaItems: { type: string; url: string }[] = [];

  if (p.videoUrl) {
    if (ytEmbedUrl) mediaItems.push({ type: 'youtube', url: ytEmbedUrl });
    else mediaItems.push({ type: 'native_video', url: p.videoUrl });
  }
  if (p.image) {
    mediaItems.push({
      type: isNativeVideo(p.image) ? 'native_video' : 'image',
      url: p.image,
    });
  }
  if (p.images && Array.isArray(p.images)) {
    p.images.forEach((url) => {
      if (url && url !== p.image) {
        mediaItems.push({
          type: isNativeVideo(url) ? 'native_video' : 'image',
          url,
        });
      }
    });
  }

  const handleChatWA = () => {
    const message = `${t('waAsk') || 'Halo, saya ingin bertanya tentang'} ${p.name}`;
    window.open(
      `https://wa.me/6282270189045?text=${encodeURIComponent(message)}`,
      '_blank'
    );
  };

  const handleDirectBuy = () => {
    if (p.paymentLink) window.open(p.paymentLink, '_blank');
    else {
      const message = `${t('waBuy') || 'Halo, saya ingin mengambil akses'} ${p.name}`;
      window.open(
        `https://wa.me/6282270189045?text=${encodeURIComponent(message)}`,
        '_blank'
      );
    }
  };

  const hasDiscount = p && p.fakePrice && p.fakePrice > p.price;
  const formattedDescription = formatProductDescription(p.description);

  return (
    <>
      {lightboxImage && (
        <div
          className="fixed inset-0 z-[10000] bg-black/95 flex items-center justify-center p-4"
          onClick={() => setLightboxImage(null)}
        >
          <button className="absolute top-4 right-4 text-white bg-red-600 rounded-full w-9 h-9 flex items-center justify-center font-bold z-50 hover:bg-red-700 transition text-sm">
            ✕
          </button>
          <img
            src={lightboxImage}
            className="max-w-full max-h-full object-contain"
            alt="Zoom"
          />
        </div>
      )}

      <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/90 backdrop-blur-sm p-0 md:p-6 animate-fade-in">
        <div className="relative bg-white dark:bg-[#0f172a] w-full md:max-w-5xl lg:max-w-6xl h-full md:h-[90vh] md:rounded-3xl shadow-2xl overflow-y-auto md:overflow-hidden flex flex-col md:flex-row border border-gray-200 dark:border-gray-800">
          <button
            onClick={onClose}
            className="fixed md:absolute top-4 right-4 z-[60] bg-black/50 md:bg-gray-100 md:dark:bg-gray-800 md:text-gray-600 md:dark:text-white text-white w-9 h-9 rounded-full flex items-center justify-center backdrop-blur-md transition shadow-lg border border-white/20 md:border-transparent hover:bg-red-500 hover:text-white text-sm"
          >
            ✕
          </button>

          <div className="w-full aspect-square md:aspect-auto md:w-1/2 md:h-full bg-black relative flex-shrink-0 z-10 border-b md:border-b-0 md:border-r border-gray-200 dark:border-gray-800 flex flex-col">
            <div className="w-full h-full flex overflow-x-auto snap-x snap-mandatory hide-scrollbar">
              {mediaItems.map((item, index) => (
                <div
                  key={index}
                  className="min-w-full w-full h-full snap-center flex items-center justify-center bg-[#050505]"
                >
                  {item.type === 'youtube' ? (
                    <iframe
                      src={item.url}
                      className="w-full h-full"
                      frameBorder="0"
                      allowFullScreen
                    ></iframe>
                  ) : item.type === 'native_video' ? (
                    <video
                      src={item.url}
                      className="w-full h-full object-contain bg-black"
                      controls
                      autoPlay
                      playsInline
                    ></video>
                  ) : (
                    <img
                      src={item.url}
                      className="w-full h-full object-contain cursor-pointer hover:scale-105 transition-transform duration-500"
                      onClick={() => setLightboxImage(item.url)}
                      alt="Media"
                      loading="lazy"
                    />
                  )}
                </div>
              ))}
            </div>

            {mediaItems.length > 1 && (
              <div className="hidden md:flex absolute bottom-4 left-0 right-0 justify-center gap-2 pointer-events-none">
                <span className="bg-black/60 text-white text-[10px] px-3 py-1 rounded-full backdrop-blur-sm border border-white/20">
                  Geser untuk melihat {mediaItems.length} media ➔
                </span>
              </div>
            )}

            {p.isBestSeller && (
              <div className="absolute top-4 left-4 bg-gradient-to-r from-cyan-500 to-emerald-500 text-slate-950 text-[10px] md:text-xs font-black px-2.5 py-1 rounded shadow-lg z-10 uppercase tracking-wide">
                ⭐ {t('bestLabel') || 'DIREKOMENDASIKAN'}
              </div>
            )}
          </div>

          <div className="w-full md:w-1/2 flex flex-col md:h-full relative bg-white dark:bg-[#0f172a]">
            <div className="flex-1 md:overflow-y-auto custom-scrollbar pb-24 md:pb-28">
              <div className="p-4 md:p-6 border-b border-gray-100 dark:border-gray-800">
                <div className="flex flex-col gap-0.5 mb-2.5">
                  {hasDiscount && (
                    <div className="flex items-center gap-2">
                      <span className="bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 text-[11px] font-bold px-2 py-0.5 rounded">
                        Harga Spesial
                      </span>
                      <span className="text-gray-400 text-xs md:text-sm line-through decoration-rose-500">
                        Rp {p.fakePrice?.toLocaleString('id-ID')}
                      </span>
                    </div>
                  )}
                  <span className="text-cyan-600 dark:text-cyan-400 font-black text-2xl md:text-3xl font-mono tracking-tight">
                    Rp {p.price.toLocaleString('id-ID')}
                  </span>
                </div>

                <h1 className="text-slate-900 dark:text-white text-lg md:text-2xl font-bold leading-snug break-words mb-3">
                  {p.name}
                </h1>

                <div className="flex flex-wrap gap-1.5">
                  <span className="bg-slate-100 dark:bg-gray-800 text-slate-700 dark:text-gray-300 text-[11px] md:text-xs px-2.5 py-1 rounded border border-slate-200 dark:border-gray-700 font-medium flex items-center gap-1">
                    📁 {getCategoryLabel(p.category, t)}
                  </span>
                  <span className="bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 text-[11px] md:text-xs px-2.5 py-1 rounded border border-emerald-200 dark:border-emerald-900/50 font-medium flex items-center gap-1">
                    🛡️ {t('guarantee') || 'Garansi 100% Uang Kembali'}
                  </span>
                  <span className="bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 text-[11px] md:text-xs px-2.5 py-1 rounded border border-blue-200 dark:border-blue-900/50 font-medium flex items-center gap-1 hidden md:flex">
                    ⚡ Ekosistem Aman &amp; Terarah
                  </span>
                </div>
              </div>

              <div className="p-4 md:p-6">
                <h3 className="text-[11px] md:text-xs font-bold text-gray-400 mb-3 uppercase tracking-widest flex items-center gap-2">
                  <span className="w-3 h-[2px] bg-cyan-500 rounded-full"></span>
                  {t('details') || 'Rincian Modul & Blueprint'}
                </h3>
                <div
                  className="text-[13px] md:text-sm leading-[1.65] text-slate-700 dark:text-gray-300 max-w-none break-words
                    [&_p]:mb-2.5 [&_p:last-child]:mb-0 [&_p]:leading-[1.65]
                    [&_p:empty]:min-h-[1.25rem]
                    [&_.ql-align-center]:text-center
                    [&_.ql-align-right]:text-right
                    [&_.ql-align-justify]:text-justify
                    [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:mb-3
                    [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:mb-3
                    [&_li]:mb-1
                    [&_img]:max-w-full [&_img]:rounded-xl [&_img]:my-3 [&_img]:border [&_img]:border-gray-200 dark:[&_img]:border-gray-800"
                >
                  <div
                    dangerouslySetInnerHTML={{
                      __html: formattedDescription,
                    }}
                  />
                </div>
              </div>
            </div>

            <div className="fixed md:absolute bottom-0 left-0 right-0 bg-white/95 dark:bg-[#0f172a]/95 backdrop-blur-xl border-t border-gray-200 dark:border-gray-800 p-3 md:p-4 flex gap-2.5 md:gap-3 z-40 shadow-[0_-10px_40px_rgba(0,0,0,0.05)] dark:shadow-[0_-10px_40px_rgba(0,0,0,0.5)]">
              <button
                onClick={handleChatWA}
                className="flex flex-col md:flex-row md:px-5 items-center justify-center px-3.5 text-gray-600 dark:text-gray-300 bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 transition rounded-xl py-2 md:py-2.5 border border-gray-200 dark:border-gray-700 gap-0.5 md:gap-2"
              >
                <span className="text-lg md:text-xl">💬</span>
                <span className="text-[10px] md:text-xs font-semibold">
                  {t('chatAdmin') || 'Tanya Dulu'}
                </span>
              </button>
              <button
                onClick={handleDirectBuy}
                className="flex-1 bg-gradient-to-r from-cyan-600 to-emerald-600 hover:from-cyan-500 hover:to-emerald-500 text-white font-bold text-xs md:text-base rounded-xl py-2.5 md:py-3 shadow-[0_0_20px_rgba(16,185,129,0.3)] hover:shadow-[0_0_30px_rgba(16,185,129,0.5)] flex items-center justify-center gap-2 active:scale-[0.98] transition-all"
              >
                🚀 {t('buyNow') || 'Ambil Akses Sekarang'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

const ProductList = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [visibleCount, setVisibleCount] = useState(12);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const [isDesktop, setIsDesktop] = useState(
    typeof window !== 'undefined' ? window.innerWidth > 768 : true
  );
  const { isAdmin } = useAuth();
  const { t, category } = useLanguage() as any;

  useEffect(() => {
    const checkScreen = () => setIsDesktop(window.innerWidth > 768);
    window.addEventListener('resize', checkScreen);
    return () => window.removeEventListener('resize', checkScreen);
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const q = query(productsCollection, orderBy('timestamp', 'desc'), limit(100));
      const snapshot = await getDocs(q);
      const data = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as Product));
      data.sort((a, b) => (b.isBestSeller === true ? 1 : 0) - (a.isBestSeller === true ? 1 : 0));
      setProducts(data);
      setFilteredProducts(data);

      setSelectedProduct((prev) => {
        if (!prev) return null;
        return data.find((item) => item.id === prev.id) || prev;
      });
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const currentCategory = category || 'all';

  useEffect(() => {
    let result = products;
    if (currentCategory !== 'all') result = result.filter((p) => p.category === currentCategory);
    if (search) {
      const keyword = search.toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(keyword) ||
          (p.category && p.category.toLowerCase().includes(keyword))
      );
    }
    if (!isAdmin) result = result.filter((p) => p.isVisible !== false);
    setFilteredProducts(result);
  }, [search, products, isAdmin, currentCategory]);

  const onEdit = (p: Product) => setEditingProduct(p);
  const onDelete = (id: string) =>
    handleDeleteProduct(id, () => setProducts((prev) => prev.filter((p) => p.id !== id)));

  return (
    <section className="py-6 md:py-10" id="catalog">
      <div className="container mx-auto px-4 md:px-6">
        <div className="mb-8 md:mb-10 text-center px-3 max-w-2xl mx-auto animate-fade-in">
          <div className="inline-flex items-center gap-2 px-3 py-1 mb-3 rounded-full bg-cyan-500/10 border border-cyan-500/30">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-500"></span>
            </span>
            <span className="text-cyan-600 dark:text-cyan-400 text-[10px] font-bold uppercase tracking-[0.18em]">
              {t('curatedBadge') || 'MODUL & KATALOG BLUEPRINT'}
            </span>
          </div>

          <h2 className="text-xl md:text-2xl font-black text-slate-900 dark:text-white mb-2.5 tracking-tight leading-snug">
            {t('curatedTitle') || 'Katalog Modul Smart-Assist AI & Fullstack Web'}
          </h2>

          <p className="text-xs md:text-sm text-slate-600 dark:text-slate-400 leading-relaxed font-normal">
            {t('curatedDesc') ||
              'Pilih modul pembelajaran dan aset panduan yang sesuai dengan targetmu—mulai dari validasi AI yang aman hingga fondasi pengembangan web dari nol.'}
          </p>

          <div className="mt-6 flex justify-center items-center gap-3">
            <div className="h-[1px] w-16 bg-gradient-to-r from-transparent to-gray-300 dark:to-gray-700"></div>
            <div className="text-gray-400 dark:text-gray-500 text-[9px] md:text-[10px] font-mono uppercase tracking-[0.25em]">
              {t('curatedExplore') || 'JELAJAHI KATALOG'}
            </div>
            <div className="h-[1px] w-16 bg-gradient-to-l from-transparent to-gray-300 dark:to-gray-700"></div>
          </div>
        </div>

        <div className="mb-6 md:mb-8 max-w-lg mx-auto relative group">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-sm">
            🔍
          </div>
          <input
            type="text"
            placeholder={t('searchPlaceholder') || 'Cari modul, panduan AI, atau fullstack...'}
            className="w-full pl-11 pr-4 py-2.5 text-xs md:text-sm rounded-full bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 focus:outline-none focus:ring-2 focus:ring-cyan-500 text-slate-900 dark:text-white shadow-sm"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {loading ? (
          <div className="text-center py-16 text-xs md:text-sm text-gray-500 animate-pulse">
            {t('loading') || 'Memuat modul...'}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="text-center py-16 text-xs md:text-sm text-gray-500">
            {t('noProduct') || 'Belum ada modul yang cocok.'}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-6">
            {filteredProducts.slice(0, visibleCount).map((p, index) => {
              const cardItem = (
                <div
                  key={p.id}
                  onClick={() => setSelectedProduct(p)}
                  className="h-full cursor-pointer"
                >
                  {isDesktop ? (
                    <TiltCard className="h-full">
                      <ProductCardContent
                        p={p}
                        isAdmin={isAdmin}
                        t={t}
                        onEdit={onEdit}
                        onDelete={onDelete}
                        isDesktop={isDesktop}
                      />
                    </TiltCard>
                  ) : (
                    <ProductCardContent
                      p={p}
                      isAdmin={isAdmin}
                      t={t}
                      onEdit={onEdit}
                      onDelete={onDelete}
                      isDesktop={isDesktop}
                    />
                  )}
                </div>
              );

              return isDesktop ? (
                <RevealOnScroll key={p.id} delay={index * 50}>
                  {cardItem}
                </RevealOnScroll>
              ) : (
                <div key={p.id} className="mb-1.5">
                  {cardItem}
                </div>
              );
            })}
          </div>
        )}

        {!loading && visibleCount < filteredProducts.length && (
          <div className="flex justify-center mt-8 md:mt-10">
            <button
              onClick={() => setVisibleCount((prev) => prev + 12)}
              className="px-6 py-2.5 rounded-full bg-slate-800 text-white font-bold hover:bg-slate-700 transition-all text-xs md:text-sm"
            >
              ⬇️ {t('loadMore') || 'Tampilkan Lebih Banyak'} ({filteredProducts.length - visibleCount})
            </button>
          </div>
        )}
      </div>

      {selectedProduct && (
        <ProductModal p={selectedProduct} onClose={() => setSelectedProduct(null)} t={t} />
      )}
      {editingProduct && (
        <EditProductModal
          product={editingProduct}
          onClose={() => setEditingProduct(null)}
          onSuccess={fetchData}
        />
      )}
    </section>
  );
};

export default ProductList;