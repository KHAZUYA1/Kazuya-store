import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { getDb } from "../lib/firebase";
import type { Product } from "../types";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import { handleDeleteProduct } from "../utils/adminActions";
import EditProductModal from "./admin/EditProductModal";
import TiltCard from "./TiltCard";
import RevealOnScroll from "./RevealOnScroll";

const getEmbedUrl = (url: string) => {
  if (!url) return null;
  let videoId = "";
  if (url.includes("v=")) videoId = url.split("v=")[1].split("&")[0];
  else if (url.includes("youtu.be/"))
    videoId = url.split("youtu.be/")[1].split("?")[0];
  else if (url.includes("shorts/"))
    videoId = url.split("shorts/")[1].split("?")[0];
  else if (url.includes("embed/"))
    videoId = url.split("embed/")[1].split("?")[0];
  return videoId
    ? `https://www.youtube.com/embed/${videoId}?rel=0&modestbranding=1&playsinline=1&fs=1`
    : null;
};

const isNativeVideo = (url: string) => {
  if (!url) return false;
  return (
    url.toLowerCase().includes(".mp4") ||
    url.toLowerCase().includes(".webm") ||
    url.toLowerCase().includes(".ogg")
  );
};

const normalizeSafeExternalUrl = (url?: string): string | null => {
  const raw = (url || "").trim();
  if (!raw) return null;
  const candidate =
    raw.startsWith("app.midtrans.com/") || raw.startsWith("checkout.midtrans.com/")
      ? `https://${raw}`
      : raw;
  try {
    const parsed = new URL(candidate, window.location.origin);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
};

// Merapikan potongan kata tanpa menghapus Enter / baris baru / alignment dari editor
export const formatProductDescription = (rawText?: string): string => {
  if (!rawText || !rawText.trim()) {
    return "<p>Rincian lengkap tersedia di paket.</p>";
  }

  const base = rawText
    .replace(/[\u200B-\u200D\uFEFF\u00AD]/g, "")
    .replace(/&nbsp;/gi, " ")
    .replace(/\u00A0/g, " ")
    .replace(/\r\n?/g, "\n");

  const fixBrokenWords = (str: string): string =>
    str
      .replace(/-\s*\n+\s*/g, "-")
      .replace(/([A-Za-zÀ-ÿ])\s*\n+\s*([A-Za-zÀ-ÿ])/g, "$1$2")
      .replace(/\n+/g, " ")
      .replace(/[ \t]{2,}/g, " ")
      .replace(/\s+([.,!?;:])/g, "$1");

  const hasHtmlTags = /<\/?[a-z][\s\S]*>/i.test(base);

  if (!hasHtmlTags) {
    const lines = base
      .replace(/-\s*\n+\s*/g, "-")
      .replace(/([A-Za-zÀ-ÿ])\s*\n+\s*([A-Za-zÀ-ÿ])/g, "$1$2")
      .split("\n")
      .map((line) => fixBrokenWords(line).trim());

    return `<p>${lines.join("<br />")}</p>`;
  }

  if (typeof document !== "undefined") {
    const box = document.createElement("div");
    box.innerHTML = base;

    const walker = document.createTreeWalker(box, NodeFilter.SHOW_TEXT);
    const textNodes: Text[] = [];
    let current = walker.nextNode();
    while (current) {
      textNodes.push(current as Text);
      current = walker.nextNode();
    }

    textNodes.forEach((tn) => {
      tn.nodeValue = fixBrokenWords(tn.nodeValue || "");
    });

    const blockTags = new Set([
      "P",
      "DIV",
      "LI",
      "H1",
      "H2",
      "H3",
      "H4",
      "BLOCKQUOTE",
      "PRE",
    ]);
    box.querySelectorAll("*").forEach((el) => {
      if (blockTags.has(el.tagName)) {
        const children = Array.from(el.childNodes);
        for (let i = 0; i < children.length - 1; i++) {
          const a = children[i];
          const b = children[i + 1];
          const aTxt = a.textContent || "";
          const bTxt = b.textContent || "";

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

    return box.innerHTML.trim() || "<p>Rincian lengkap tersedia di paket.</p>";
  }

  return fixBrokenWords(base).trim();
};

const getCategoryLabel = (cat: string, t: (key: string) => string) => {
  if (!cat) return t("catOther") || "Modul & Blueprint";

  const safeCat = cat.toLowerCase().trim();

  const map: Record<string, string> = {
    streaming: "catStreaming",
    gaming: "catGaming",
    code: "catCode",
    automotive: "catAuto",
    lifestyle: "catLifestyle",
    business: "catBusiness",
    health: "catHealth",
    "it-software": "catIT",
    teaching: "catTeaching",
    marketing: "catMarketing",
    design: "catDesign",
    finance: "catFinance",
    "photo-video": "catPhoto",
    development: "catDev",
    music: "catMusic",
    other: "catOther",
    pendidikan: "catTeaching",
    desain: "catDesign",
    "foto & video": "catPhoto",
    "web programming": "catCode",
    "produk digital": "catIT",
    "ev technology": "catAuto",
    "e-book": "catTeaching",
    lainnya: "catOther",
  };

  const key = map[safeCat] || "catOther";
  return t(key) || cat;
};

interface ProductCardContentProps {
  p: Product;
  isAdmin: boolean;
  t: (key: string) => string;
  onEdit: (p: Product) => void;
  onDelete: (id: string) => void;
  isDesktop: boolean;
}

const ProductCardContent = ({
  p,
  isAdmin,
  t,
  onEdit,
  onDelete,
  isDesktop,
}: ProductCardContentProps) => {
  const cardStyle = isDesktop
    ? "bg-white dark:bg-[#0d141e] border-slate-200 dark:border-white/10 hover:-translate-y-1.5 hover:border-emerald-400/60 hover:shadow-[0_18px_38px_rgba(16,185,129,0.16)]"
    : "bg-white dark:bg-[#0d141e] border-slate-200 dark:border-white/10 shadow-xs";

  const hasDiscount = Boolean(p && p.fakePrice && p.fakePrice > p.price);

  return (
    <div
      className={`pl-sheen group ${cardStyle} rounded-xl sm:rounded-2xl overflow-hidden transition-all duration-200 relative cursor-pointer h-full border flex flex-col ${
        p.isVisible === false ? "opacity-50 grayscale border-red-500" : ""
      }`}
    >
      {isAdmin && (
        <div className="absolute top-2 left-2 z-30 flex gap-1.5">
          <button
            type="button"
            className="bg-black/75 text-white p-1.5 rounded-lg hover:bg-amber-500 transition text-[11px] backdrop-blur-xs"
            onClick={(e) => {
              e.stopPropagation();
              onEdit(p);
            }}
          >
            ✏️
          </button>
          <button
            type="button"
            className="bg-black/75 text-white p-1.5 rounded-lg hover:bg-rose-600 transition text-[11px] backdrop-blur-xs"
            onClick={(e) => {
              e.stopPropagation();
              onDelete(p.id);
            }}
          >
            🗑️
          </button>
        </div>
      )}

      <div className="relative aspect-[16/10] bg-slate-100 dark:bg-[#070b12] overflow-hidden shrink-0">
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
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              loading="lazy"
              alt={p.name}
            />
          )
        ) : (
          <div className="w-full h-full flex items-center justify-center text-slate-400 dark:text-slate-700 text-2xl font-bold">
            ?
          </div>
        )}

        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-[#070b12]/70 to-transparent" />

        {p.isBestSeller && (
          <div className="absolute top-2 right-2 z-10 px-2 py-0.5 bg-gradient-to-r from-cyan-400 to-emerald-400 text-slate-950 text-[9px] font-extrabold rounded-full shadow">
            {t("bestLabel") || "DIREKOMENDASIKAN"}
          </div>
        )}

        <span className="absolute bottom-2 left-2 text-[9px] font-bold text-slate-950 uppercase tracking-wider bg-cyan-300/95 px-2 py-0.5 rounded-md shadow-xs">
          {getCategoryLabel(p.category || "", t)}
        </span>
      </div>

      <div className="p-3 sm:p-4 flex flex-col flex-1 justify-between gap-2.5">
        <h3 className="pl-font-artistic italic font-bold text-sm sm:text-base text-slate-900 dark:text-white leading-snug line-clamp-2 group-hover:text-emerald-400 transition-colors pr-0.5">
          {p.name}
        </h3>

        <div className="pt-2 border-t border-slate-100 dark:border-white/10 flex items-baseline justify-between gap-2">
          <div className="tabular-nums">
            {hasDiscount && p.fakePrice && (
              <p className="text-[10px] text-slate-400 line-through decoration-rose-500">
                Rp {p.fakePrice.toLocaleString("id-ID")}
              </p>
            )}
            <p className="font-black text-xs sm:text-sm text-emerald-400 font-mono">
              Rp {p.price.toLocaleString("id-ID")}
            </p>
          </div>
          <span className="text-[10px] font-bold text-cyan-400 group-hover:translate-x-0.5 transition-transform shrink-0">
            Detail →
          </span>
        </div>
      </div>
    </div>
  );
};

const ProductModal = ({
  p,
  onClose,
  t,
}: {
  p: Product;
  onClose: () => void;
  t: (key: string) => string;
}) => {
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);

  // Kunci scroll hanya saat modal terbuka/ditutup (tidak reset saat zoom gambar)
  useEffect(() => {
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

    return () => {
      html.style.overflow = prevHtmlOverflow;
      body.style.overflow = prevBodyOverflow;
      body.style.position = prevBodyPosition;
      body.style.top = prevBodyTop;
      body.style.width = prevBodyWidth;
      body.style.overscrollBehavior = prevOverscroll;
      window.scrollTo(0, scrollY);
    };
  }, []);

  // Handler Escape terpisah untuk lightbox dan modal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (lightboxImage) setLightboxImage(null);
        else onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose, lightboxImage]);

  const ytEmbedUrl = p.videoUrl ? getEmbedUrl(p.videoUrl) : null;
  const mediaItems: { type: string; url: string }[] = [];

  if (p.videoUrl) {
    if (ytEmbedUrl) mediaItems.push({ type: "youtube", url: ytEmbedUrl });
    else mediaItems.push({ type: "native_video", url: p.videoUrl });
  }
  if (p.image) {
    mediaItems.push({
      type: isNativeVideo(p.image) ? "native_video" : "image",
      url: p.image,
    });
  }
  if (p.images && Array.isArray(p.images)) {
    p.images.forEach((url) => {
      if (url && url !== p.image) {
        mediaItems.push({
          type: isNativeVideo(url) ? "native_video" : "image",
          url,
        });
      }
    });
  }

  const handleChatWA = () => {
    const message = `${t("waAsk") || "Halo, saya ingin bertanya tentang"} ${p.name}`;
    window.open(
      `https://wa.me/6282270189045?text=${encodeURIComponent(message)}`,
      "_blank",
      "noopener,noreferrer",
    );
  };

  const handleDirectBuy = () => {
    const safeLink = normalizeSafeExternalUrl(p.paymentLink);
    if (safeLink) {
      window.open(safeLink, "_blank", "noopener,noreferrer");
      return;
    }
    const message = `${t("waBuy") || "Halo, saya ingin mengambil akses"} ${p.name}`;
    window.open(
      `https://wa.me/6282270189045?text=${encodeURIComponent(message)}`,
      "_blank",
      "noopener,noreferrer",
    );
  };

  const hasDiscount = Boolean(p && p.fakePrice && p.fakePrice > p.price);
  const formattedDescription = formatProductDescription(p.description);

  const modalNode = (
    <>
      {lightboxImage && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[2147483050] bg-black/95 flex items-center justify-center p-4 overscroll-contain"
          onClick={() => setLightboxImage(null)}
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setLightboxImage(null);
            }}
            aria-label="Tutup zoom gambar"
            className="fixed top-4 right-4 text-white bg-rose-600 rounded-full w-10 h-10 flex items-center justify-center font-bold z-50 hover:bg-rose-700 transition text-sm"
          >
            ✕
          </button>
          <img
            src={lightboxImage}
            onClick={(e) => e.stopPropagation()}
            className="max-w-full max-h-full object-contain rounded-lg"
            alt="Zoom"
          />
        </div>
      )}

      <div
        role="dialog"
        aria-modal="true"
        onClick={onClose}
        className="pl-font-clean fixed inset-0 z-[2147483000] flex items-center justify-center bg-black/95 backdrop-blur-sm p-0 md:p-6 overscroll-contain"
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className="relative bg-white dark:bg-[#0c121b] w-full md:max-w-5xl lg:max-w-6xl h-[100dvh] md:h-[90vh] md:rounded-3xl shadow-2xl overflow-hidden flex flex-col border border-cyan-400/25"
        >
          <div className="shrink-0 z-30 flex items-center justify-between gap-3 px-4 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))] md:py-3.5 bg-white/95 dark:bg-[#09111b]/95 backdrop-blur-md border-b border-slate-200 dark:border-white/10">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-rose-500/80 dark:bg-white/10 dark:hover:bg-rose-500/80 text-slate-900 dark:text-white text-xs font-bold transition shrink-0"
            >
              <span>←</span>
              <span>Tutup</span>
            </button>

            <h2 className="pl-font-artistic italic font-bold text-sm md:text-base text-slate-900 dark:text-white truncate">
              {p.name}
            </h2>

            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup halaman produk"
              className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-rose-500/80 dark:bg-white/10 dark:hover:bg-rose-500/80 text-slate-900 dark:text-white flex items-center justify-center transition font-bold text-sm shrink-0"
            >
              ✕
            </button>
          </div>

          <div className="flex-1 min-h-0 overflow-y-auto md:overflow-hidden flex flex-col md:flex-row overscroll-contain">
            <div className="w-full aspect-square md:aspect-auto md:w-1/2 md:h-full bg-black relative shrink-0 border-b md:border-b-0 md:border-r border-slate-200 dark:border-white/10 flex flex-col">
              <div className="w-full h-full flex overflow-x-auto snap-x snap-mandatory hide-scrollbar">
                {mediaItems.map((item, index) => (
                  <div
                    key={index}
                    className="min-w-full w-full h-full snap-center flex items-center justify-center bg-[#050505]"
                  >
                    {item.type === "youtube" ? (
                      <iframe
                        src={item.url}
                        className="w-full h-full"
                        frameBorder="0"
                        allowFullScreen
                        title={`Media ${index + 1}`}
                      />
                    ) : item.type === "native_video" ? (
                      <video
                        src={item.url}
                        className="w-full h-full object-contain bg-black"
                        controls
                        playsInline
                      />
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
                  <span className="bg-black/70 text-white text-[10px] px-3 py-1 rounded-full border border-white/15 backdrop-blur-xs">
                    Geser untuk melihat {mediaItems.length} media ➔
                  </span>
                </div>
              )}

              {p.isBestSeller && (
                <div className="absolute top-4 left-4 bg-gradient-to-r from-cyan-400 to-emerald-400 text-slate-950 text-[10px] font-black px-2.5 py-1 rounded-full shadow-lg z-10 uppercase tracking-wide">
                  ⭐ {t("bestLabel") || "DIREKOMENDASIKAN"}
                </div>
              )}
            </div>

            <div className="w-full md:w-1/2 flex flex-col md:h-full relative bg-white dark:bg-[#0c121b]">
              <div className="flex-1 md:overflow-y-auto custom-scrollbar pb-24 md:pb-24">
                <div className="p-4 md:p-6 border-b border-slate-100 dark:border-white/10 bg-gradient-to-br from-cyan-500/10 via-transparent to-emerald-500/5">
                  <div className="flex flex-col gap-0.5 mb-2.5 tabular-nums">
                    {hasDiscount && p.fakePrice && (
                      <div className="flex items-center gap-2">
                        <span className="bg-emerald-500/15 text-emerald-400 text-[10px] font-bold px-2 py-0.5 rounded">
                          Harga Spesial
                        </span>
                        <span className="text-slate-400 text-xs line-through decoration-rose-500">
                          Rp {p.fakePrice.toLocaleString("id-ID")}
                        </span>
                      </div>
                    )}
                    <span className="text-emerald-400 font-black text-2xl md:text-3xl font-mono tracking-tight">
                      Rp {p.price.toLocaleString("id-ID")}
                    </span>
                  </div>

                  <h3 className="pl-font-artistic italic font-bold text-slate-900 dark:text-white text-xl md:text-2xl leading-snug break-words mb-3 pr-1">
                    {p.name}
                  </h3>

                  <div className="flex flex-wrap gap-1.5">
                    <span className="bg-slate-100 dark:bg-white/[0.05] text-slate-700 dark:text-slate-300 text-[11px] px-2.5 py-1 rounded-lg border border-slate-200 dark:border-white/10 font-medium">
                      📁 {getCategoryLabel(p.category || "", t)}
                    </span>
                    <span className="bg-emerald-500/10 text-emerald-400 text-[11px] px-2.5 py-1 rounded-lg border border-emerald-500/25 font-medium">
                      🛡️ {t("guarantee") || "Garansi 100% Uang Kembali"}
                    </span>
                  </div>
                </div>

                <div className="p-4 md:p-6">
                  <h4 className="pl-font-artistic italic font-bold text-base text-cyan-400 mb-3 tracking-wide">
                    {t("details") || "Rincian Modul & Blueprint"}
                  </h4>
                  <div
                    className="text-xs md:text-sm leading-relaxed text-slate-700 dark:text-slate-300 max-w-none break-words
                      [&_p]:mb-2.5 [&_p:last-child]:mb-0
                      [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:mb-3
                      [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:mb-3"
                  >
                    <div
                      dangerouslySetInnerHTML={{ __html: formattedDescription }}
                    />
                  </div>
                </div>
              </div>

              <div className="sticky md:absolute bottom-0 left-0 right-0 bg-white/95 dark:bg-[#0c121b]/95 backdrop-blur-xl border-t border-slate-200 dark:border-white/10 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:p-4 flex gap-2.5 z-40">
                <button
                  type="button"
                  onClick={handleChatWA}
                  className="flex items-center justify-center px-4 text-slate-700 dark:text-slate-200 bg-slate-100 hover:bg-slate-200 dark:bg-white/10 dark:hover:bg-white/15 transition rounded-xl py-2.5 border border-slate-200 dark:border-white/10 gap-1.5 text-xs font-semibold"
                >
                  <span>💬</span>
                  <span>{t("chatAdmin") || "Tanya Dulu"}</span>
                </button>
                <button
                  type="button"
                  onClick={handleDirectBuy}
                  className="flex-1 bg-gradient-to-r from-cyan-500 to-emerald-500 hover:brightness-105 text-slate-950 font-extrabold text-xs md:text-sm rounded-xl py-2.5 flex items-center justify-center gap-2 transition shadow-[0_8px_22px_rgba(16,185,129,0.22)]"
                >
                  🚀 {t("buyNow") || "Ambil Akses Sekarang"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );

  return createPortal(modalNode, document.body);
};

const ProductList = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [activeChip, setActiveChip] = useState<string>("all");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [visibleCount, setVisibleCount] = useState(12);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const [isDesktop, setIsDesktop] = useState(
    typeof window !== "undefined" ? window.innerWidth > 768 : true,
  );
  const { isAdmin } = useAuth();
  const { t, category } = useLanguage() as {
    t: (key: string) => string;
    category?: string;
  };

  useEffect(() => {
    const checkScreen = () => setIsDesktop(window.innerWidth > 768);
    window.addEventListener("resize", checkScreen);
    return () => window.removeEventListener("resize", checkScreen);
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [db, { collection, getDocs, query, orderBy, limit }] =
        await Promise.all([getDb(), import("firebase/firestore")]);
      const q = query(
        collection(db, "products"),
        orderBy("timestamp", "desc"),
        limit(100),
      );
      const snapshot = await getDocs(q);
      const data = snapshot.docs.map(
        (docSnap) => ({ id: docSnap.id, ...docSnap.data() }) as Product,
      );
      data.sort(
        (a, b) =>
          (b.isBestSeller === true ? 1 : 0) - (a.isBestSeller === true ? 1 : 0),
      );
      setProducts(data);
      setFilteredProducts(data);

      setSelectedProduct((prev) => {
        if (!prev) return null;
        return data.find((item) => item.id === prev.id) || null;
      });
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const currentCategory = activeChip !== "all" ? activeChip : category || "all";

  const categoryChips = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    return ["all", ...Array.from(set).slice(0, 6)];
  }, [products]);

  useEffect(() => {
    let result = products;
    if (currentCategory !== "all") {
      result = result.filter(
        (p) =>
          (p.category || "").toLowerCase() === currentCategory.toLowerCase(),
      );
    }
    if (search) {
      const keyword = search.toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(keyword) ||
          (p.category && p.category.toLowerCase().includes(keyword)),
      );
    }
    if (!isAdmin) result = result.filter((p) => p.isVisible !== false);
    setFilteredProducts(result);
  }, [search, products, isAdmin, currentCategory]);

  const onEdit = (p: Product) => setEditingProduct(p);
  const onDelete = (id: string) =>
    handleDeleteProduct(id, () => {
      setProducts((prev) => prev.filter((item) => item.id !== id));
      setSelectedProduct((prev) => (prev?.id === id ? null : prev));
    });

  return (
    <section
      className="pl-font-clean py-8 sm:py-12 relative z-10"
      id="product-list-catalog"
    >
      <style>{`
        .pl-font-artistic {
          font-family: 'Playfair Display', Georgia, serif;
          letter-spacing: -0.01em;
        }
        .pl-font-clean {
          font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
        }
        @keyframes plSheen {
          0% { transform: translateX(-140%) skewX(-18deg); }
          100% { transform: translateX(260%) skewX(-18deg); }
        }
        .pl-sheen {
          position: relative;
        }
        .pl-sheen::after {
          content: "";
          position: absolute;
          inset: 0;
          width: 38%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.12), transparent);
          transform: translateX(-140%) skewX(-18deg);
          pointer-events: none;
        }
        .pl-sheen:hover::after {
          animation: plSheen 1.1s ease-out;
        }
        .pl-text-3d {
          text-shadow:
            0 1px 0 rgba(34, 211, 238, 0.3),
            0 10px 24px rgba(16, 185, 129, 0.18);
        }
      `}</style>

      <div className="max-w-6xl mx-auto px-3 sm:px-6">
        <div className="rounded-2xl sm:rounded-[2rem] border border-cyan-400/20 bg-white/92 dark:bg-[#0b1119]/95 p-4 sm:p-8 space-y-5 shadow-[0_20px_50px_rgba(2,6,23,0.3)]">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/15 text-cyan-400 border border-cyan-400/30 text-[10px] font-mono font-bold uppercase tracking-wider">
                {t("curatedBadge") || "MODUL & KATALOG BLUEPRINT"}
              </span>
              <h2 className="pl-font-artistic pl-text-3d italic font-bold text-2xl sm:text-4xl text-slate-900 dark:text-white mt-2 tracking-tight pr-1">
                {t("curatedTitle") ||
                  "Katalog Modul Smart-Assist AI & Fullstack Web"}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1.5 max-w-2xl leading-relaxed">
                {t("curatedDesc") ||
                  "Pilih modul pembelajaran dan aset panduan yang sesuai dengan targetmu—mulai dari validasi AI yang aman hingga fondasi pengembangan web dari nol."}
              </p>
            </div>
            <span className="text-[11px] font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/25 px-3 py-1 rounded-full shrink-0 self-start sm:self-auto">
              {filteredProducts.length} modul
            </span>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <span className="absolute inset-y-0 left-3.5 flex items-center pointer-events-none text-xs">
                🔍
              </span>
              <input
                type="text"
                placeholder={
                  t("searchPlaceholder") ||
                  "Cari modul, panduan AI, atau fullstack..."
                }
                className="w-full pl-9 pr-4 py-2.5 text-xs sm:text-sm rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10 focus:outline-none focus:ring-2 focus:ring-emerald-400/60 text-slate-900 dark:text-white transition"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="flex gap-1.5 overflow-x-auto pb-1 sm:pb-0 hide-scrollbar">
              {categoryChips.map((chip) => {
                const active =
                  currentCategory.toLowerCase() === chip.toLowerCase();
                return (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => setActiveChip(chip)}
                    className={`px-3.5 py-2 rounded-xl text-[11px] font-bold whitespace-nowrap border transition-all ${
                      active
                        ? "bg-gradient-to-r from-cyan-500 to-emerald-500 text-slate-950 border-transparent shadow-sm shadow-emerald-500/20"
                        : "bg-slate-50 dark:bg-white/[0.04] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-white/10 hover:border-cyan-400/40"
                    }`}
                  >
                    {chip === "all" ? "Semua" : getCategoryLabel(chip, t)}
                  </button>
                );
              })}
            </div>
          </div>

          {loading ? (
            <div className="text-center py-12 text-xs sm:text-sm text-slate-400 animate-pulse">
              {t("loading") || "Memuat modul..."}
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="text-center py-12 text-xs sm:text-sm text-slate-400">
              {t("noProduct") || "Belum ada modul yang cocok."}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
              {filteredProducts.slice(0, visibleCount).map((p, index) => {
                const cardBody = (
                  <div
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
                  <RevealOnScroll key={p.id} delay={index * 40}>
                    {cardBody}
                  </RevealOnScroll>
                ) : (
                  <div key={p.id}>{cardBody}</div>
                );
              })}
            </div>
          )}

          {!loading && visibleCount < filteredProducts.length && (
            <div className="flex justify-center pt-2">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + 12)}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500/15 to-emerald-500/15 border border-emerald-400/35 text-emerald-300 font-extrabold hover:bg-emerald-500/25 transition text-xs"
              >
                ⬇️ {t("loadMore") || "Tampilkan Lebih Banyak"} (
                {filteredProducts.length - visibleCount})
              </button>
            </div>
          )}
        </div>
      </div>

      {selectedProduct && (
        <ProductModal
          p={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          t={t}
        />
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