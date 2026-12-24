import React, { useEffect, useRef, useState } from "react";
import RevealOnScroll from "./RevealOnScroll";
import { useLanguage } from "../context/LanguageContext";

interface StatItem {
  id: number;
  label: string;
  value: number;
  suffix: string;
  icon: string;
  note: string;
  targetId: string;
}

const TrustedStats = () => {
  const [hasAnimated, setHasAnimated] = useState(false);
  const [activeId, setActiveId] = useState<number>(1);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const { currentLang } = useLanguage();

  const content: Record<
    string,
    {
      heading: string;
      eyebrow: string;
      actionLabel: string;
      stats: StatItem[];
    }
  > = {
    ID: {
      eyebrow: "gerbangdigital.com • Ringkasan Sistem",
      heading: "Pilar Utama Blueprint & Sistem Belajar",
      actionLabel: "Lihat Detail →",
      stats: [
        {
          id: 1,
          label: "Jalur Belajar Terpadu",
          value: 2,
          suffix: " Jalur",
          icon: "🧭",
          note: "Smart-Assist AI + Fullstack Web dari nol",
          targetId: "pricing-section",
        },
        {
          id: 2,
          label: "Fase Materi Bertahap",
          value: 4,
          suffix: " Fase",
          icon: "📚",
          note: "Validasi, struktur kode, otomasi & rilis",
          targetId: "catalog",
        },
        {
          id: 3,
          label: "Validasi Smart-Assist AI",
          value: 100,
          suffix: "%",
          icon: "🛡️",
          note: "Cek logika & privasi sebelum copy-paste",
          targetId: "faq",
        },
        {
          id: 4,
          label: "Garansi Uang Kembali",
          value: 100,
          suffix: "%",
          icon: "✅",
          note: "Sesuai ketentuan transparansi akses",
          targetId: "paket-checkout",
        },
      ],
    },
    EN: {
      eyebrow: "gerbangdigital.com • System Snapshot",
      heading: "Core Blueprint Pillars & Learning Structure",
      actionLabel: "Inspect →",
      stats: [
        {
          id: 1,
          label: "Combined Learning Tracks",
          value: 2,
          suffix: " Tracks",
          icon: "🧭",
          note: "Smart-Assist AI + Fullstack Web from scratch",
          targetId: "pricing-section",
        },
        {
          id: 2,
          label: "Step-by-Step Phases",
          value: 4,
          suffix: " Phases",
          icon: "📚",
          note: "Validation, architecture, automation & launch",
          targetId: "catalog",
        },
        {
          id: 3,
          label: "Smart-Assist AI Validation",
          value: 100,
          suffix: "%",
          icon: "🛡️",
          note: "Logic & privacy checks before copying code",
          targetId: "faq",
        },
        {
          id: 4,
          label: "Money-Back Guarantee",
          value: 100,
          suffix: "%",
          icon: "✅",
          note: "Under stated access guarantee terms",
          targetId: "paket-checkout",
        },
      ],
    },
  };

  const activePack = content[currentLang] || content["ID"];
  const statsData = activePack.stats;
  const activeStat = statsData.find((s) => s.id === activeId) || statsData[0];

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasAnimated) {
          setHasAnimated(true);
        }
      },
      { threshold: 0.2 },
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => observer.disconnect();
  }, [hasAnimated]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (window.innerWidth < 768 || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: -py * 4, y: px * 5 });
  };

  const jumpToTarget = (targetId: string) => {
    document
      .getElementById(targetId)
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <section
      ref={containerRef}
      style={{ perspective: "1200px" }}
      className="ts-font-clean py-6 sm:py-10 relative z-20"
    >
      <style>{`
        .ts-font-artistic {
          font-family: 'Playfair Display', Georgia, serif;
          letter-spacing: -0.01em;
        }
        .ts-font-clean {
          font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
        }
        .ts-text-3d {
          text-shadow:
            0 1px 0 rgba(34, 211, 238, 0.3),
            0 10px 24px rgba(16, 185, 129, 0.18);
        }
        @keyframes tsSheen {
          0% { transform: translateX(-140%) skewX(-18deg); }
          100% { transform: translateX(260%) skewX(-18deg); }
        }
        .ts-sheen {
          position: relative;
          overflow: hidden;
        }
        .ts-sheen::after {
          content: "";
          position: absolute;
          inset: 0;
          width: 36%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.11), transparent);
          transform: translateX(-140%) skewX(-18deg);
          pointer-events: none;
        }
        .ts-sheen:hover::after {
          animation: tsSheen 1.1s ease-out;
        }
      `}</style>

      <div className="max-w-6xl mx-auto px-3 sm:px-6">
        <RevealOnScroll>
          <div
            ref={cardRef}
            onMouseMove={handleMouseMove}
            onMouseLeave={() => setTilt({ x: 0, y: 0 })}
            style={{
              transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
              transformStyle: "preserve-3d",
            }}
            className="ts-sheen bg-white/92 dark:bg-[#0c121b]/95 backdrop-blur-xl border border-cyan-400/25 rounded-2xl sm:rounded-[2rem] p-4 sm:p-8 shadow-[0_20px_50px_rgba(2,6,23,0.32)] transition-transform duration-200 ease-out"
          >
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-4 border-b border-slate-200/80 dark:border-white/10">
              <div>
                <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-[10px] font-mono uppercase tracking-wider">
                  {activePack.eyebrow}
                </span>
                <h2 className="ts-font-artistic ts-text-3d italic font-bold text-xl sm:text-3xl text-slate-900 dark:text-white mt-2 pr-1">
                  {activePack.heading}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => jumpToTarget(activeStat.targetId)}
                className="text-[11px] font-bold text-cyan-300 bg-cyan-500/10 border border-cyan-400/30 px-3 py-1.5 rounded-xl hover:bg-cyan-500/20 transition self-start sm:self-auto"
              >
                {activePack.actionLabel}
              </button>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4 pt-4">
              {statsData.map((stat, index) => {
                const selected = stat.id === activeStat.id;
                const ratio =
                  stat.suffix.trim() === "%"
                    ? stat.value
                    : Math.min(100, stat.value * 25);

                return (
                  <button
                    key={stat.id}
                    type="button"
                    onClick={() => setActiveId(stat.id)}
                    className={`text-left rounded-xl sm:rounded-2xl border p-3.5 sm:p-4 transition-all duration-200 ${
                      selected
                        ? "border-emerald-400 bg-gradient-to-br from-cyan-500/15 to-emerald-500/15 ring-2 ring-emerald-500/25 -translate-y-1 shadow-[0_14px_30px_rgba(16,185,129,0.2)]"
                        : "border-slate-200/80 dark:border-white/10 bg-slate-50/80 dark:bg-[#101720] hover:border-cyan-400/45 hover:-translate-y-0.5"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-lg sm:text-xl">{stat.icon}</span>
                      <span className="text-[10px] font-mono font-bold text-cyan-400">
                        0{stat.id}
                      </span>
                    </div>
                    <CounterItem
                      stat={stat}
                      play={hasAnimated}
                      delay={index * 120}
                    />
                    <div className="mt-3 h-1 w-full rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                      <div
                        style={{ width: hasAnimated ? `${ratio}%` : "0%" }}
                        className="h-full bg-gradient-to-r from-cyan-400 to-emerald-400 transition-all duration-700"
                      />
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="mt-4 pt-3.5 border-t border-slate-200/70 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <div className="text-slate-600 dark:text-slate-300">
                <span className="mr-1.5">{activeStat.icon}</span>
                <strong className="ts-font-artistic italic text-sm text-emerald-400 pr-1">
                  {activeStat.label}:
                </strong>
                <span>{activeStat.note}</span>
              </div>
              <button
                type="button"
                onClick={() => jumpToTarget(activeStat.targetId)}
                className="text-[11px] font-bold text-emerald-400 hover:underline self-start sm:self-auto"
              >
                #{activeStat.targetId}
              </button>
            </div>
          </div>
        </RevealOnScroll>
      </div>
    </section>
  );
};

const CounterItem = ({
  stat,
  play,
  delay,
}: {
  stat: StatItem;
  play: boolean;
  delay: number;
}) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!play) return;

    let startTimestamp: number | null = null;
    const duration = 1400;

    const step = (timestamp: number) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      const easeProgress = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);

      setCount(Math.floor(easeProgress * stat.value));

      if (progress < 1) {
        window.requestAnimationFrame(step);
      }
    };

    const timeoutId = setTimeout(() => {
      window.requestAnimationFrame(step);
    }, delay);

    return () => clearTimeout(timeoutId);
  }, [play, stat.value, delay]);

  return (
    <div>
      <div className="flex items-baseline gap-1 tabular-nums">
        <span className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white font-mono tracking-tight">
          {count.toLocaleString("id-ID")}
        </span>
        <span className="text-xs font-bold text-emerald-400">
          {stat.suffix}
        </span>
      </div>
      <p className="text-[11px] sm:text-xs font-semibold text-slate-600 dark:text-slate-300 mt-1 leading-snug">
        {stat.label}
      </p>
    </div>
  );
};

export default TrustedStats;
