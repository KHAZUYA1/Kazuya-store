import React, { useState, useEffect, useRef } from "react";
import RevealOnScroll from "./RevealOnScroll";
import { useLanguage } from "../context/LanguageContext";

interface PillarItem {
  key: "coding" | "strategy" | "ecosystem";
  icon: string;
  title: string;
  desc: string;
  badge: string;
  deliverable: string;
  anchorTarget: string;
}

const CTASection = () => {
  const { currentLang } = useLanguage();
  const [isDesktop, setIsDesktop] = useState(false);
  const [activePillar, setActivePillar] = useState<
    "coding" | "strategy" | "ecosystem"
  >("ecosystem");
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [goals, setGoals] = useState({
    aiValidation: true,
    fullstack: true,
    monetization: true,
  });
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const checkScreen = () => setIsDesktop(window.innerWidth > 768);
    checkScreen();
    window.addEventListener("resize", checkScreen);
    return () => window.removeEventListener("resize", checkScreen);
  }, []);

  const handleTrackLead = () => {
    if (typeof window !== "undefined" && (window as any).fbq) {
      (window as any).fbq("track", "Lead", {
        content_name: `Klik Tombol CTA Akhir (${activePillar})`,
        currency: "IDR",
        value: 0,
      });
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDesktop || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: -py * 6, y: px * 8 });
  };

  const content: Record<
    string,
    {
      eyebrow: string;
      titlePart1: string;
      titlePart2: string;
      subtitle: string;
      pillars: PillarItem[];
      button: string;
      secondaryBtn: string;
      limitedSlot: string;
      goalLabels: {
        aiValidation: string;
        fullstack: string;
        monetization: string;
      };
    }
  > = {
    ID: {
      eyebrow: "gerbangdigital.com • Siap Eksekusi",
      titlePart1: "Jangan Biarkan",
      titlePart2: "Masa Depan Tertinggal",
      subtitle:
        "Saatnya mengambil kendali penuh atas aset digital Anda dengan alur belajar yang terstruktur dan transparan:",
      pillars: [
        {
          key: "coding",
          icon: "💻",
          badge: "Fondasi",
          title: "Coding Mastery",
          desc: "Kuasai skill coding modern dari nol sampai mahir tanpa perlu kuliah IT.",
          deliverable: "Struktur React, state, & routing siap rawat",
          anchorTarget: "#pricing-section",
        },
        {
          key: "strategy",
          icon: "📈",
          badge: "Arah",
          title: "Business Strategy",
          desc: "Blueprint memonetisasi skill teknis menjadi alur produk & layanan yang jelas.",
          deliverable: "Pemetaan penawaran, harga, & alur checkout",
          anchorTarget: "#paket-checkout",
        },
        {
          key: "ecosystem",
          icon: "🚀",
          badge: "Direkomendasikan",
          title: "Full Ecosystem",
          desc: "Akses source code, validasi AI, dan komunitas untuk menjaga kendali aset.",
          deliverable: "Smart-Assist AI + Fullstack + kontrol penuh aset",
          anchorTarget: "#paket-checkout",
        },
      ],
      button: "GABUNG GERBANG DIGITAL SEKARANG",
      secondaryBtn: "Cek Paket & Blueprint ↑",
      limitedSlot:
        "⚠️ Info: Ketentuan promo & akses dapat berubah sewaktu-waktu.",
      goalLabels: {
        aiValidation: "Validasi AI",
        fullstack: "Fullstack Web",
        monetization: "Otomasi & Funnel",
      },
    },
    EN: {
      eyebrow: "gerbangdigital.com • Ready to Execute",
      titlePart1: "Don't Let Your",
      titlePart2: "Future Fall Behind",
      subtitle:
        "Take full control of your digital assets with a structured, transparent learning funnel:",
      pillars: [
        {
          key: "coding",
          icon: "💻",
          badge: "Foundation",
          title: "Coding Mastery",
          desc: "Build modern coding skills from scratch without an IT degree.",
          deliverable: "Maintainable React, state & routing base",
          anchorTarget: "#pricing-section",
        },
        {
          key: "strategy",
          icon: "📈",
          badge: "Direction",
          title: "Business Strategy",
          desc: "Blueprint to package technical skills into clear products and offers.",
          deliverable: "Offer mapping, pricing & checkout flow",
          anchorTarget: "#paket-checkout",
        },
        {
          key: "ecosystem",
          icon: "🚀",
          badge: "Recommended",
          title: "Full Ecosystem",
          desc: "Source code templates, AI validation, and community for owned assets.",
          deliverable: "Smart-Assist AI + Fullstack + asset control",
          anchorTarget: "#paket-checkout",
        },
      ],
      button: "JOIN GERBANG DIGITAL NOW",
      secondaryBtn: "Check Plans & Blueprint ↑",
      limitedSlot:
        "⚠️ Note: Promo availability and access terms are subject to change.",
      goalLabels: {
        aiValidation: "AI Validation",
        fullstack: "Fullstack Web",
        monetization: "Automation & Funnel",
      },
    },
  };

  const t = content[currentLang] || content["ID"];
  const selectedItem =
    t.pillars.find((p) => p.key === activePillar) || t.pillars[2];

  const activeGoalCount = Object.values(goals).filter(Boolean).length;
  const recommendedTier =
    activeGoalCount === 3
      ? "Complete Blueprint (VIP)"
      : activeGoalCount === 2
        ? "Builder Pack"
        : "Starter Pack";

  const CardContent = (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setTilt({ x: 0, y: 0 })}
      style={{
        transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
        transformStyle: "preserve-3d",
      }}
      className="cta-sheen relative bg-white/95 dark:bg-[#0b1119]/95 rounded-2xl sm:rounded-[2rem] p-5 sm:p-10 overflow-hidden shadow-[0_20px_50px_rgba(2,6,23,0.4)] border border-cyan-400/25 transition-transform duration-200 ease-out"
    >
      <div className="relative z-10 max-w-5xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 w-fit">
            {t.eyebrow}
          </span>
          <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
            Rekomendasi:{" "}
            <strong className="text-emerald-400">{recommendedTier}</strong>
          </span>
        </div>

        <div className="text-center sm:text-left space-y-2">
          <h2 className="cta-font-artistic cta-text-3d italic font-bold text-2xl sm:text-4xl lg:text-5xl text-slate-900 dark:text-white leading-tight tracking-tight pr-1">
            {t.titlePart1}{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-emerald-400">
              {t.titlePart2}
            </span>
          </h2>
          <p className="text-slate-600 dark:text-slate-300 text-xs sm:text-base max-w-2xl leading-relaxed">
            {t.subtitle}
          </p>
        </div>

        {/* Checklist Tujuan Interaktif (Mobile-first) */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {(Object.keys(goals) as Array<keyof typeof goals>).map((key) => {
            const active = goals[key];
            return (
              <button
                key={key}
                type="button"
                onClick={() =>
                  setGoals((prev) => ({ ...prev, [key]: !prev[key] }))
                }
                className={`px-3 py-1.5 rounded-full border text-[11px] font-bold transition-all ${
                  active
                    ? "border-emerald-400 bg-emerald-500/15 text-emerald-300 shadow-xs"
                    : "border-slate-300 dark:border-white/10 text-slate-500 dark:text-slate-400"
                }`}
              >
                {active ? "✓ " : "+ "}
                {t.goalLabels[key]}
              </button>
            );
          })}
        </div>

        {/* 3 PILLAR CARDS (INTERAKTIF 3D) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4">
          {t.pillars.map((item) => {
            const isSelected = item.key === activePillar;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setActivePillar(item.key)}
                className={`text-left rounded-2xl border p-4 transition-all ${
                  isSelected
                    ? "border-emerald-400 bg-gradient-to-br from-cyan-500/15 to-emerald-500/15 ring-2 ring-emerald-500/25 -translate-y-1 shadow-[0_14px_30px_rgba(16,185,129,0.2)]"
                    : "border-slate-200 dark:border-white/10 bg-slate-50/80 dark:bg-white/[0.03] hover:border-cyan-500/40 hover:-translate-y-0.5"
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-xl">{item.icon}</span>
                  <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-400">
                    {item.badge}
                  </span>
                </div>
                <h3 className="cta-font-artistic italic font-bold text-slate-900 dark:text-white text-lg sm:text-xl pr-1">
                  {item.title}
                </h3>
                <p className="text-slate-600 dark:text-slate-400 text-xs mt-1 leading-relaxed">
                  {item.desc}
                </p>
                <div className="mt-3 pt-2.5 border-t border-slate-200/70 dark:border-white/10 text-[11px] font-semibold text-emerald-400">
                  → {item.deliverable}
                </div>
              </button>
            );
          })}
        </div>

        {/* ACTION BAR */}
        <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 border-t border-slate-200/80 dark:border-white/10">
          <p className="text-[11px] text-amber-400 font-medium">
            {t.limitedSlot}
          </p>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <a
              href={selectedItem.anchorTarget}
              className="px-4 py-3 rounded-xl border border-slate-300 dark:border-white/15 text-slate-800 dark:text-slate-200 font-bold text-xs text-center hover:bg-slate-100 dark:hover:bg-white/5 transition"
            >
              {t.secondaryBtn}
            </a>
            <a
              href="https://lynk.id/yudapamungkas"
              target="_blank"
              rel="noreferrer"
              onClick={handleTrackLead}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 text-slate-950 font-extrabold text-xs sm:text-sm text-center hover:brightness-105 transition flex items-center justify-center gap-2 shadow-[0_10px_24px_rgba(16,185,129,0.25)]"
            >
              <span>{t.button}</span>
              <span>→</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <section
      id="cta"
      style={{ perspective: "1200px" }}
      className="cta-font-clean py-10 sm:py-14 relative overflow-hidden z-20"
    >
      <style>{`
        .cta-font-artistic {
          font-family: 'Playfair Display', Georgia, serif;
          letter-spacing: -0.01em;
        }
        .cta-font-clean {
          font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
        }
        @keyframes ctaTextFloat {
          0%, 100% { transform: translate3d(0, 0, 0) rotateX(0deg); }
          50% { transform: translate3d(0, -3px, 16px) rotateX(5deg); }
        }
        .cta-text-3d {
          transform-style: preserve-3d;
          animation: ctaTextFloat 4.2s ease-in-out infinite;
          text-shadow:
            0 1px 0 rgba(34, 211, 238, 0.35),
            0 12px 26px rgba(16, 185, 129, 0.22);
        }
        @keyframes ctaSheen {
          0% { transform: translateX(-140%) skewX(-18deg); }
          100% { transform: translateX(260%) skewX(-18deg); }
        }
        .cta-sheen::after {
          content: "";
          position: absolute;
          inset: 0;
          width: 40%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.12), transparent);
          animation: ctaSheen 6s ease-in-out infinite;
          pointer-events: none;
        }
      `}</style>

      <div className="max-w-6xl mx-auto px-3 sm:px-6">
        {isDesktop ? (
          <RevealOnScroll>{CardContent}</RevealOnScroll>
        ) : (
          <div>{CardContent}</div>
        )}
      </div>
    </section>
  );
};

export default CTASection;
