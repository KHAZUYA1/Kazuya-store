import React, { useEffect, useMemo, useRef, useState } from "react";

const SECTION_STOPS = [
  { id: "top", label: "Hero", min: 0 },
  { id: "pricing-section", label: "Blueprint", min: 22 },
  { id: "catalog", label: "Katalog", min: 52 },
  { id: "faq", label: "FAQ", min: 76 },
  { id: "cta", label: "Akses", min: 90 },
];

const ScrollProgress = () => {
  const [scrollPercent, setScrollPercent] = useState(0);
  const [isScrubbing, setIsScrubbing] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const railRef = useRef<HTMLDivElement>(null);

  const updateFromClientX = (clientX: number, shouldScroll: boolean) => {
    const rail = railRef.current;
    if (!rail) return;
    const rect = rail.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    const pct = ratio * 100;
    setScrollPercent(pct);

    if (shouldScroll) {
      const docHeight =
        document.documentElement.scrollHeight -
        document.documentElement.clientHeight;
      if (docHeight > 0) {
        window.scrollTo({
          top: ratio * docHeight,
          behavior: isScrubbing ? "auto" : "smooth",
        });
      }
    }
  };

  useEffect(() => {
    let frameId = 0;

    const handleScroll = () => {
      if (frameId) return;
      frameId = window.requestAnimationFrame(() => {
        frameId = 0;
        const winScroll =
          window.scrollY ||
          document.body.scrollTop ||
          document.documentElement.scrollTop;
        const height =
          document.documentElement.scrollHeight -
          document.documentElement.clientHeight;
        const scrolled = height > 0 ? (winScroll / height) * 100 : 0;
        setScrollPercent(Math.min(100, Math.max(0, scrolled)));
      });
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (frameId) window.cancelAnimationFrame(frameId);
    };
  }, []);

  useEffect(() => {
    if (!isScrubbing) return;

    const onMove = (e: MouseEvent | TouchEvent) => {
      const clientX = "touches" in e ? e.touches[0]?.clientX : e.clientX;
      if (typeof clientX === "number") updateFromClientX(clientX, true);
    };

    const onUp = () => setIsScrubbing(false);

    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("touchmove", onMove, { passive: true });
    window.addEventListener("mouseup", onUp);
    window.addEventListener("touchend", onUp);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("touchmove", onMove);
      window.removeEventListener("mouseup", onUp);
      window.removeEventListener("touchend", onUp);
    };
  }, [isScrubbing]);

  const activeSection = useMemo(() => {
    let current = SECTION_STOPS[0];
    for (const stop of SECTION_STOPS) {
      if (scrollPercent >= stop.min) current = stop;
    }
    return current;
  }, [scrollPercent]);

  const handleNextSection = () => {
    const idx = SECTION_STOPS.findIndex((s) => s.id === activeSection.id);
    const next =
      SECTION_STOPS[(idx + 1) % SECTION_STOPS.length] || SECTION_STOPS[0];
    if (next.id === "top") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    document
      .getElementById(next.id)
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const roundedPct = Math.round(scrollPercent);
  const showHud = scrollPercent > 4 || isScrubbing;

  return (
    <>
      <style>{`
        .sp-font-artistic {
          font-family: 'Playfair Display', Georgia, serif;
          letter-spacing: -0.01em;
        }
        .sp-font-clean {
          font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
        }
        @keyframes spSheenSweep {
          0% { transform: translateX(-140%) skewX(-18deg); }
          100% { transform: translateX(320%) skewX(-18deg); }
        }
        .sp-bar-sheen::after {
          content: "";
          position: absolute;
          inset: 0;
          width: 38%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.45), transparent);
          animation: spSheenSweep 3.2s ease-in-out infinite;
          pointer-events: none;
        }
      `}</style>

      {/* 3D Top Progress Rail (Interactive Scrubbing) */}
      <div
        ref={railRef}
        role="progressbar"
        aria-label="Progres baca halaman"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={roundedPct}
        onMouseDown={(e) => {
          setIsScrubbing(true);
          updateFromClientX(e.clientX, true);
        }}
        onTouchStart={(e) => {
          setIsScrubbing(true);
          const x = e.touches[0]?.clientX;
          if (typeof x === "number") updateFromClientX(x, true);
        }}
        className="sp-font-clean fixed top-0 left-0 w-full h-2 z-[99999] bg-[#06090f]/80 backdrop-blur-xs border-b border-cyan-400/20 cursor-pointer select-none"
      >
        <div
          className="sp-bar-sheen relative h-full bg-gradient-to-r from-cyan-400 via-emerald-400 to-teal-300 shadow-[0_0_16px_rgba(16,185,129,0.75)] rounded-r-full transition-[width] duration-150 ease-out"
          style={{ width: `${scrollPercent}%` }}
        >
          <span
            aria-hidden="true"
            className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 w-3 h-3 rounded-full bg-white ring-2 ring-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.95)]"
          />
        </div>
      </div>

      {/* Interactive 3D Floating HUD Pill (Digeser ke bawah agar tidak menutup Navbar) */}
      <div
        style={{ perspective: "900px" }}
        className={`sp-font-clean fixed top-24 sm:top-24 right-3 sm:right-6 z-[90] transition-all duration-300 ${
          showHud
            ? "opacity-100 translate-y-0 pointer-events-auto"
            : "opacity-0 -translate-y-2 pointer-events-none"
        }`}
      >
        <button
          type="button"
          onClick={handleNextSection}
          onMouseMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const px = (e.clientX - rect.left) / rect.width - 0.5;
            const py = (e.clientY - rect.top) / rect.height - 0.5;
            setTilt({ x: -py * 14, y: px * 16 });
          }}
          onMouseLeave={() => setTilt({ x: 0, y: 0 })}
          style={{
            transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
            transformStyle: "preserve-3d",
          }}
          title="Klik untuk lompat ke bagian berikutnya"
          className="group flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#09111b]/90 backdrop-blur-xl border border-cyan-400/35 shadow-[0_12px_28px_rgba(2,6,23,0.55)] hover:border-emerald-400/75 transition-transform duration-150"
        >
          <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)]" />
          <span className="sp-font-artistic italic font-bold text-xs text-white tabular-nums">
            {roundedPct}%
          </span>
          <span className="text-[10px] font-mono uppercase text-cyan-300/90 hidden sm:inline">
            · {activeSection.label}
          </span>
          <span className="text-[10px] text-emerald-300 group-hover:translate-x-0.5 transition-transform">
            ↗
          </span>
        </button>
      </div>
    </>
  );
};

export default ScrollProgress;
