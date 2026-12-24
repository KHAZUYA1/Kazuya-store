import React, { useMemo, useState, useEffect, useRef } from "react";
import RevealOnScroll from "./RevealOnScroll";
import { useLanguage } from "../context/LanguageContext";

interface FaqEntry {
  q: string;
  a: string;
  category: "security" | "ai" | "curriculum" | "guarantee";
}

const FAQ = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const [activeFilter, setActiveFilter] = useState<
    "all" | FaqEntry["category"]
  >("all");
  const { currentLang } = useLanguage();

  const [isDesktop, setIsDesktop] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const checkScreen = () => setIsDesktop(window.innerWidth > 768);
    checkScreen();
    window.addEventListener("resize", checkScreen);
    return () => window.removeEventListener("resize", checkScreen);
  }, []);

  const toggleFAQ = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDesktop || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: -py * 4, y: px * 5 });
  };

  const content: Record<
    string,
    {
      eyebrow: string;
      title: string;
      subtitle: string;
      filters: { key: "all" | FaqEntry["category"]; label: string }[];
      faqData: FaqEntry[];
      emptyText: string;
      helpPrompt: string;
      helpAction: string;
    }
  > = {
    ID: {
      eyebrow: "gerbangdigital.com • Klarifikasi & Transparansi",
      title: "Pertanyaan Umum",
      subtitle:
        "Hal-hal penting seputar Smart-Assist AI, kurikulum fullstack dari nol, keamanan ekosistem, dan garansi.",
      filters: [
        { key: "all", label: "Semua" },
        { key: "security", label: "Keamanan" },
        { key: "ai", label: "Smart-Assist AI" },
        { key: "curriculum", label: "Kurikulum" },
        { key: "guarantee", label: "Garansi" },
      ],
      faqData: [
        {
          category: "security",
          q: "Mengapa ditekankan untuk tidak memakai platform atau jasa tanpa dasar hukum?",
          a: "Banyak aplikasi pihak ketiga atau jasa instan yang tidak memiliki privacy policy atau pertanggungjawaban hukum yang jelas. Mengandalkan ekosistem resmi seperti Google Gemini serta memahami struktur sistem sendiri membantu mengurangi risiko kehilangan data, perubahan aturan sepihak, atau ketergantungan pada pihak yang tidak jelas.",
        },
        {
          category: "ai",
          q: "Apa bedanya Smart-Assist AI dengan sekadar memakai AI biasa?",
          a: "Smart-Assist AI dirancang dengan pendekatan validasi interaktif agar pengguna tidak sekadar menyalin hasil AI mentah tanpa mengerti. Setiap langkah diarahkan untuk menguji pemahaman dan kesadaran alur kerja sehingga hasilnya lebih terukur dan dapat dipertanggungjawabkan.",
        },
        {
          category: "curriculum",
          q: "Apakah pemula yang belum pernah coding dari nol tetap bisa mengikuti?",
          a: "Bisa. Kurikulum fullstack web & AI automation disusun bertahap dari dasar sehingga kamu bisa memahami cara kerja web, struktur proyek, dan integrasi secara runtut, lalu memadukannya dengan bantuan Smart-Assist AI sesuai kecepatan belajarmu.",
        },
        {
          category: "guarantee",
          q: "Bagaimana ketentuan Garansi 100% Uang Kembali?",
          a: "Jika setelah mempelajari materi yang disediakan kamu merasa isi materi tidak sesuai atau tidak bermanfaat sama sekali, kamu dapat mengajukan klaim pengembalian dana 100% sesuai ketentuan garansi yang berlaku.",
        },
        {
          category: "guarantee",
          q: "Apakah membeli blueprint ini otomatis menjamin penghasilan atau omzet tertentu?",
          a: "Tidak ada jaminan hasil finansial instan atau angka pendapatan tertentu. Blueprint ini menyediakan kerangka belajar, validasi interaktif, dan panduan pengembangan aset digital—hasil akhirnya bergantung pada konsistensi praktik, kualitas eksekusi, serta kondisi pasar masing-masing.",
        },
      ],
      emptyText: "Belum ada pertanyaan di kategori ini.",
      helpPrompt: "Masih punya pertanyaan sebelum memilih paket?",
      helpAction: "Cek Paket & Blueprint ↑",
    },
    EN: {
      eyebrow: "gerbangdigital.com • Clarity & Terms",
      title: "Frequently Asked Questions",
      subtitle:
        "Key answers about Smart-Assist AI, from-scratch fullstack foundations, safer ecosystems, and our guarantee.",
      filters: [
        { key: "all", label: "All" },
        { key: "security", label: "Security" },
        { key: "ai", label: "Smart-Assist AI" },
        { key: "curriculum", label: "Curriculum" },
        { key: "guarantee", label: "Guarantee" },
      ],
      faqData: [
        {
          category: "security",
          q: "Why emphasize avoiding tools or services without clear legal accountability?",
          a: "Many unverified apps or low-cost services operate without clear privacy policies or legal accountability. Using official ecosystems such as Google Gemini alongside real technical understanding helps reduce exposure to abrupt rule changes, data risks, or dependency on unverified providers.",
        },
        {
          category: "ai",
          q: "How is Smart-Assist AI different from standard AI prompting?",
          a: "Smart-Assist AI uses interactive validation so you do not simply copy and paste raw AI output blindly. Each step encourages checking your understanding and workflow logic so your implementation is clearer and more reliable.",
        },
        {
          category: "curriculum",
          q: "Can a beginner starting from scratch follow this curriculum?",
          a: "Yes. The fullstack web & AI automation curriculum progresses step by step from core fundamentals so you can understand how web structure and integrations work while using Smart-Assist AI to support practice.",
        },
        {
          category: "guarantee",
          q: "How does the 100% Money-Back Guarantee work?",
          a: "If after going through the material you find it unhelpful or not as described, you can request a 100% refund under the stated guarantee terms.",
        },
        {
          category: "guarantee",
          q: "Does this blueprint guarantee specific income or business revenue?",
          a: "No specific financial return or income is guaranteed. This blueprint provides structured learning, interactive validation, and guidance for building digital assets—actual outcomes depend on individual practice, execution, and market factors.",
        },
      ],
      emptyText: "No questions in this category yet.",
      helpPrompt: "Still have questions before picking a tier?",
      helpAction: "Check Plans & Blueprint ↑",
    },
  };

  const t = content[currentLang] || content["ID"];

  const visibleFaqs = useMemo(() => {
    if (activeFilter === "all") return t.faqData;
    return t.faqData.filter((item) => item.category === activeFilter);
  }, [t.faqData, activeFilter]);

  const TitleContent = (
    <div className="mb-6">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-mono uppercase tracking-wider bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
          {t.eyebrow}
        </span>
        <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
          {visibleFaqs.length} Q&A
        </span>
      </div>

      <h2 className="faq-font-artistic faq-text-3d italic font-bold text-2xl sm:text-4xl text-slate-900 dark:text-white mt-1 tracking-tight pr-1">
        {t.title}
      </h2>
      <p className="text-slate-600 dark:text-slate-400 text-xs sm:text-sm max-w-2xl mt-1.5 leading-relaxed">
        {t.subtitle}
      </p>

      <div className="mt-4 flex gap-1.5 overflow-x-auto pb-1 hide-scrollbar">
        {t.filters.map((f) => {
          const active = activeFilter === f.key;
          return (
            <button
              key={f.key}
              type="button"
              onClick={() => {
                setActiveFilter(f.key);
                setOpenIndex(0);
              }}
              className={`px-3.5 py-1.5 rounded-full text-[11px] font-bold whitespace-nowrap border transition-all ${
                active
                  ? "bg-gradient-to-r from-cyan-500 to-emerald-500 text-slate-950 border-transparent shadow-sm shadow-emerald-500/20"
                  : "bg-white/90 dark:bg-[#101720] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-white/10 hover:border-cyan-500/40"
              }`}
            >
              {f.label}
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <section
      id="faq"
      style={{ perspective: "1200px" }}
      className="faq-font-clean py-10 sm:py-16 relative z-10"
    >
      <style>{`
        .faq-font-artistic {
          font-family: 'Playfair Display', Georgia, serif;
          letter-spacing: -0.01em;
        }
        .faq-font-clean {
          font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
        }
        @keyframes faqTextFloat {
          0%, 100% { transform: translate3d(0, 0, 0); }
          50% { transform: translate3d(0, -2px, 10px); }
        }
        .faq-text-3d {
          transform-style: preserve-3d;
          animation: faqTextFloat 4.5s ease-in-out infinite;
          text-shadow:
            0 1px 0 rgba(34, 211, 238, 0.3),
            0 10px 24px rgba(16, 185, 129, 0.18);
        }
      `}</style>

      <div className="max-w-4xl mx-auto px-3 sm:px-6">
        <div
          ref={cardRef}
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setTilt({ x: 0, y: 0 })}
          style={{
            transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
            transformStyle: "preserve-3d",
          }}
          className="rounded-2xl sm:rounded-[2rem] border border-cyan-400/20 bg-white/90 dark:bg-[#0c121b]/95 p-4 sm:p-8 shadow-[0_20px_50px_rgba(2,6,23,0.3)] transition-transform duration-200 ease-out"
        >
          {isDesktop ? (
            <RevealOnScroll>{TitleContent}</RevealOnScroll>
          ) : (
            TitleContent
          )}

          <div className="space-y-2.5">
            {visibleFaqs.map((item, index) => {
              const isOpen = openIndex === index;
              const numLabel = String(index + 1).padStart(2, "0");

              const FaqItem = (
                <div
                  className={`border rounded-xl sm:rounded-2xl transition-all duration-200 overflow-hidden ${
                    isOpen
                      ? "bg-gradient-to-br from-emerald-500/[0.08] to-cyan-500/[0.04] border-emerald-400/50 shadow-[0_10px_24px_rgba(16,185,129,0.12)]"
                      : "bg-slate-50/80 dark:bg-[#101720] border-slate-200 dark:border-white/10 hover:border-cyan-500/40"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => toggleFAQ(index)}
                    className="w-full flex items-center justify-between gap-3 p-3.5 sm:p-4 text-left"
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      <span
                        className={`shrink-0 text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-md mt-0.5 ${
                          isOpen
                            ? "bg-emerald-400 text-slate-950"
                            : "bg-cyan-500/10 text-cyan-400"
                        }`}
                      >
                        {numLabel}
                      </span>
                      <span
                        className={`text-xs sm:text-sm font-bold leading-snug ${
                          isOpen
                            ? "text-emerald-300"
                            : "text-slate-900 dark:text-slate-100"
                        }`}
                      >
                        {item.q}
                      </span>
                    </div>

                    <span
                      className={`shrink-0 transition-transform duration-200 ${
                        isOpen
                          ? "rotate-180 text-emerald-400"
                          : "text-slate-400"
                      }`}
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="w-4 h-4 sm:w-5 sm:h-5"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M19 9l-7 7-7-7"
                        />
                      </svg>
                    </span>
                  </button>

                  {isOpen && (
                    <div className="px-3.5 sm:px-4 pb-4 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed border-t border-slate-200/60 dark:border-white/5 pt-3">
                      {item.a}
                    </div>
                  )}
                </div>
              );

              return isDesktop ? (
                <RevealOnScroll key={item.q} delay={index * 40}>
                  {FaqItem}
                </RevealOnScroll>
              ) : (
                <div key={item.q}>{FaqItem}</div>
              );
            })}

            {visibleFaqs.length === 0 && (
              <p className="text-center text-xs text-slate-400 py-8">
                {t.emptyText}
              </p>
            )}
          </div>

          <div className="mt-6 pt-4 border-t border-slate-200/70 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
            <span className="text-slate-500 dark:text-slate-400">
              {t.helpPrompt}
            </span>
            <a
              href="#pricing-section"
              className="font-bold text-emerald-400 hover:underline whitespace-nowrap"
            >
              {t.helpAction}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FAQ;
