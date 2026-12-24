import React, { useState } from "react";

interface TickerItem {
  badge: string;
  text: string;
  badgeClass: string;
  href: string;
}

const ITEMS: TickerItem[] = [
  {
    badge: "FONDASI",
    text: "SMART-ASSIST AI + FULLSTACK BLUEPRINT: Validasi Interaktif & Pemahaman Dari Nol",
    badgeClass:
      "bg-emerald-400/20 text-emerald-200 border-emerald-300/45 shadow-[0_0_12px_rgba(16,185,129,0.25)]",
    href: "#pricing-section",
  },
  {
    badge: "EKOSISTEM",
    text: "Ekosistem Resmi Google Gemini • Hindari Platform & Jasa Tanpa Dasar Hukum",
    badgeClass:
      "bg-cyan-300/20 text-cyan-100 border-cyan-200/45 shadow-[0_0_12px_rgba(34,211,238,0.25)]",
    href: "#faq",
  },
  {
    badge: "2 JALUR",
    text: "Eksekusi Cepat Tervalidasi + Fondasi Web dari Nol",
    badgeClass:
      "bg-amber-300/20 text-amber-200 border-amber-200/45 shadow-[0_0_12px_rgba(251,191,36,0.22)]",
    href: "#catalog",
  },
  {
    badge: "GARANSI",
    text: "Dilindungi Garansi 100% Uang Kembali Sesuai Ketentuan",
    badgeClass:
      "bg-indigo-300/20 text-indigo-100 border-indigo-200/45 shadow-[0_0_12px_rgba(129,140,248,0.25)]",
    href: "#paket-checkout",
  },
];

const renderTrack = (
  prefix: string,
  activeIdx: number | null,
  onSelect: (idx: number) => void,
) => (
  <div className="flex items-center shrink-0">
    {ITEMS.map((item, idx) => {
      const isHighlighted = activeIdx === idx;
      return (
        <a
          key={`${prefix}-${idx}`}
          href={item.href}
          onMouseEnter={() => onSelect(idx)}
          onFocus={() => onSelect(idx)}
          className={`mx-5 inline-flex items-center gap-2.5 shrink-0 transition-transform duration-200 ${
            isHighlighted ? "-translate-y-[1px]" : ""
          }`}
        >
          <span
            className={`rt-font-artistic italic font-bold text-[10px] tracking-wider px-2 py-0.5 rounded-md border ${item.badgeClass}`}
          >
            {item.badge}
          </span>
          <span className="text-[11px] font-semibold tracking-wide text-white/95 hover:text-emerald-300 transition-colors">
            {item.text}
          </span>
          <span className="ml-3 text-emerald-300/45 select-none">✦</span>
        </a>
      );
    })}
  </div>
);

const RunningText = () => {
  const [activeIdx, setActiveIdx] = useState<number | null>(null);

  return (
    <div
      style={{ perspective: "900px" }}
      className="rt-font-clean rt-sheen bg-gradient-to-r from-[#050911] via-[#08242b] to-[#050911] text-white py-2.5 overflow-hidden relative z-[60] border-y border-cyan-400/20 shadow-[0_8px_24px_rgba(2,6,23,0.45)]"
    >
      <div className="running-text-box w-full overflow-hidden">
        <div className="whitespace-nowrap flex w-max animate-running-track">
          {renderTrack("track-a", activeIdx, setActiveIdx)}
          {renderTrack("track-b", activeIdx, setActiveIdx)}
        </div>
      </div>

      <style>{`
        .rt-font-artistic {
          font-family: 'Playfair Display', Georgia, serif;
          letter-spacing: 0.02em;
        }
        .rt-font-clean {
          font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
        }
        @keyframes runningTrackScroll {
          0% { transform: translate3d(0%, 0, 0); }
          100% { transform: translate3d(-50%, 0, 0); }
        }
        .animate-running-track {
          animation: runningTrackScroll 30s linear infinite;
        }
        .running-text-box:hover .animate-running-track {
          animation-play-state: paused;
        }
        @keyframes rtSheenSweep {
          0% { transform: translateX(-140%) skewX(-18deg); }
          100% { transform: translateX(280%) skewX(-18deg); }
        }
        .rt-sheen::after {
          content: "";
          position: absolute;
          inset: 0;
          width: 35%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.12), transparent);
          animation: rtSheenSweep 5.5s ease-in-out infinite;
          pointer-events: none;
        }
      `}</style>
    </div>
  );
};

export default RunningText;