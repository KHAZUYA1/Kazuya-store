import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  ShieldCheck,
  Lock,
  CheckCircle,
  ArrowLeft,
  ExternalLink,
} from "lucide-react";

interface PaymentProps {
  isOpen: boolean;
  onClose: () => void;
  planName: string;
  paymentUrl: string;
  priceLabel?: string;
}

const normalizeSafeRedirectUrl = (url: string): string => {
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

const PaymentHandler: React.FC<PaymentProps> = ({
  isOpen,
  onClose,
  planName,
  paymentUrl,
  priceLabel,
}) => {
  const [step, setStep] = useState(1);
  const [openedNewTab, setOpenedNewTab] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const cardRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef<number | null>(null);

  const safeUrl = normalizeSafeRedirectUrl(paymentUrl);
  const canOpenDirect = Boolean(safeUrl);

  const restoreScroll = useCallback(() => {
    document.body.style.overflow = "";
    document.documentElement.style.overflow = "";
  }, []);

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const handleClose = useCallback(() => {
    clearCloseTimer();
    restoreScroll();
    setStep(1);
    setOpenedNewTab(false);
    onClose();
  }, [clearCloseTimer, restoreScroll, onClose]);

  const handleDirectOpenClick = useCallback(() => {
    if (!safeUrl) return;
    setOpenedNewTab(true);
    restoreScroll();
    clearCloseTimer();
    closeTimerRef.current = window.setTimeout(() => {
      closeTimerRef.current = null;
      setStep(1);
      setOpenedNewTab(false);
      onClose();
    }, 450);
  }, [safeUrl, restoreScroll, clearCloseTimer, onClose]);

  const handleOpenSameTab = useCallback(() => {
    if (!safeUrl) return;
    clearCloseTimer();
    restoreScroll();
    window.location.assign(safeUrl);
  }, [safeUrl, clearCloseTimer, restoreScroll]);

  useEffect(() => {
    if (!isOpen) {
      clearCloseTimer();
      restoreScroll();
      setStep(1);
      setOpenedNewTab(false);
      return;
    }

    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    const timer1 = window.setTimeout(() => setStep(2), 650);

    return () => {
      window.clearTimeout(timer1);
      clearCloseTimer();
      restoreScroll();
    };
  }, [isOpen, restoreScroll, clearCloseTimer]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: -py * 6, y: px * 8 });
  };

  if (!isOpen) return null;

  return (
    <div
      style={{ perspective: "1200px" }}
      onClick={handleClose}
      className="pay-font-clean fixed inset-0 z-[9999] flex items-center justify-center bg-[#04070c]/92 backdrop-blur-md p-4"
    >
      <style>{`
        .pay-font-artistic {
          font-family: 'Playfair Display', Georgia, serif;
          letter-spacing: -0.01em;
        }
        .pay-font-clean {
          font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
        }
        @keyframes paySheen {
          0% { transform: translateX(-140%) skewX(-18deg); }
          100% { transform: translateX(260%) skewX(-18deg); }
        }
        .pay-sheen::after {
          content: "";
          position: absolute;
          inset: 0;
          width: 42%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.12), transparent);
          animation: paySheen 4.5s ease-in-out infinite;
          pointer-events: none;
        }
      `}</style>

      <div
        ref={cardRef}
        onClick={(e) => e.stopPropagation()}
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setTilt({ x: 0, y: 0 })}
        style={{
          transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
          transformStyle: "preserve-3d",
        }}
        className="pay-sheen bg-white dark:bg-[#0c121b] rounded-2xl sm:rounded-[1.75rem] shadow-[0_24px_64px_rgba(6,182,129,0.22)] max-w-md w-full p-6 sm:p-8 border border-cyan-400/30 relative overflow-hidden transition-transform duration-200 ease-out"
      >
        <div className="absolute top-0 left-0 w-full h-1 bg-slate-200 dark:bg-white/10 overflow-hidden">
          <div
            className={`h-full bg-gradient-to-r from-cyan-400 to-emerald-400 transition-all duration-700 ${
              step === 1 ? "w-1/2" : "w-full"
            }`}
          />
        </div>

        <div className="text-center space-y-5 relative z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-mono uppercase tracking-wider bg-cyan-500/10 text-cyan-300 border border-cyan-400/25">
            gerbangdigital.my.id · step {step}/2
          </div>

          <div className="relative w-20 h-20 mx-auto flex items-center justify-center">
            {step === 1 && (
              <div className="absolute inset-0 border-4 border-cyan-500/20 border-t-cyan-400 rounded-full animate-spin" />
            )}
            {step === 2 && (
              <div className="absolute inset-0 border-4 border-emerald-400/30 border-t-emerald-400 rounded-full animate-ping" />
            )}
            <div className="bg-slate-100 dark:bg-[#101924] border border-white/10 rounded-2xl p-4 z-10 shadow-[0_10px_24px_rgba(16,185,129,0.2)]">
              {step === 1 ? (
                <Lock size={30} className="text-cyan-400" />
              ) : (
                <ShieldCheck size={30} className="text-emerald-400" />
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <h3 className="pay-font-artistic italic font-bold text-2xl sm:text-[26px] text-slate-900 dark:text-white leading-tight pr-1">
              {openedNewTab
                ? "Tab Pembayaran Dibuka"
                : step === 1
                  ? "Menyiapkan Akses..."
                  : "Siap ke Halaman Pembayaran"}
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-medium line-clamp-1">
              Paket:{" "}
              <span className="pay-font-artistic italic font-bold text-emerald-400">
                {planName || "Blueprint Access"}
              </span>
              {priceLabel && (
                <span className="ml-1.5 font-mono font-bold text-cyan-300">
                  ({priceLabel})
                </span>
              )}
            </p>
          </div>

          <div className="bg-slate-50 dark:bg-[#101720] p-4 rounded-2xl border border-slate-200/80 dark:border-white/10 text-left space-y-2.5">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="text-slate-500 dark:text-slate-400 font-medium">
                Nominal Paket
              </span>
              <span className="font-mono font-extrabold text-emerald-400">
                {priceLabel || "Sesuai Link Midtrans"}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <CheckCircle size={16} className="text-emerald-400 shrink-0" />
              <span className="text-xs text-slate-700 dark:text-slate-300 font-semibold">
                Jalur Pembayaran Resmi & Terkelola
              </span>
            </div>
            <div className="flex items-center gap-3">
              <CheckCircle size={16} className="text-emerald-400 shrink-0" />
              <span className="text-xs text-slate-700 dark:text-slate-300 font-semibold">
                Dilindungi Garansi 100% Uang Kembali
              </span>
            </div>
            {canOpenDirect && (
              <div className="pt-1 border-t border-slate-200/60 dark:border-white/5 text-[10px] font-mono text-slate-400 truncate">
                Tujuan: {safeUrl}
              </div>
            )}
          </div>

          <div className="space-y-2">
            {canOpenDirect ? (
              <>
                <a
                  href={safeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={handleDirectOpenClick}
                  className="flex items-center justify-center gap-2 w-full py-3 px-4 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 text-slate-950 font-extrabold text-xs sm:text-sm hover:brightness-105 transition shadow-[0_10px_24px_rgba(16,185,129,0.25)]"
                >
                  <ExternalLink size={15} />
                  Buka Pembayaran di Tab Baru
                </a>

                <button
                  type="button"
                  onClick={handleOpenSameTab}
                  className="flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl border border-cyan-400/40 bg-cyan-500/10 text-cyan-200 text-xs font-bold hover:bg-cyan-500/20 transition"
                >
                  Buka di Tab Ini (Fallback)
                </button>
              </>
            ) : (
              <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">
                Link pembayaran belum disetel atau format URL tidak valid di Admin Console.
              </div>
            )}

            <button
              type="button"
              onClick={handleClose}
              className="group flex items-center justify-center gap-2 w-full py-3 px-4 rounded-xl border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 text-xs sm:text-sm font-bold hover:bg-slate-50 dark:hover:bg-white/5 transition-all active:scale-95"
            >
              <ArrowLeft
                size={16}
                className="group-hover:-translate-x-1 transition-transform"
              />
              Kembali & Pilih Paket Lain
            </button>
          </div>

          <p className="text-[10px] font-mono text-slate-400">
            Jika tab baru diblokir browser, gunakan tombol Fallback di atas.
          </p>
        </div>
      </div>
    </div>
  );
};

export default PaymentHandler;