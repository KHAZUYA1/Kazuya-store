const RunningText = () => {
  return (
    <div className="bg-cyan-700 dark:bg-slate-900 text-white text-xs font-bold py-2 overflow-hidden relative z-[60] border-b border-white/10">
      <div className="whitespace-nowrap animate-marquee flex gap-10">
        {/* KONTEN TEKS UTAMA */}
        <span className="mx-4 flex items-center gap-2">
          🛡️ SMART-ASSIST AI + FULLSTACK BLUEPRINT: Validasi Interaktif & Pemahaman Dari Nol
        </span>
        <span className="mx-4 flex items-center gap-2">
          ✨ Ekosistem Resmi Google Gemini • Hindari Platform & Jasa Tanpa Dasar Hukum
        </span>
        <span className="mx-4 flex items-center gap-2">
          💻 Dua Jalur Terpadu: Eksekusi Cepat Tervalidasi + Fondasi Web dari Nol
        </span>
        <span className="mx-4 flex items-center gap-2">
          ✅ Dilindungi Garansi 100% Uang Kembali Sesuai Ketentuan
        </span>

        {/* DUPLIKAT (AGAR LOOPING MULUS) */}
        <span className="mx-4 flex items-center gap-2">
          🛡️ SMART-ASSIST AI + FULLSTACK BLUEPRINT: Validasi Interaktif & Pemahaman Dari Nol
        </span>
        <span className="mx-4 flex items-center gap-2">
          ✨ Ekosistem Resmi Google Gemini • Hindari Platform & Jasa Tanpa Dasar Hukum
        </span>
        <span className="mx-4 flex items-center gap-2">
          ✅ Dilindungi Garansi 100% Uang Kembali Sesuai Ketentuan
        </span>
      </div>

      <style>{`
        @keyframes marquee {
          0% { transform: translateX(100%); }
          100% { transform: translateX(-100%); }
        }
        .animate-marquee {
          animation: marquee 28s linear infinite;
        }
        .animate-marquee:hover {
          animation-play-state: paused;
          cursor: default;
        }
      `}</style>
    </div>
  );
};

export default RunningText;