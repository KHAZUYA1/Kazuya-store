import React, { useMemo, useState } from "react";
import { useLanguage } from "../context/LanguageContext";

interface ReviewLocaleContent {
  role: string;
  tag: string;
  text: string;
}

interface ReviewItem {
  id: string;
  name: string;
  star: number;
  ID: ReviewLocaleContent;
  EN: ReviewLocaleContent;
}

const TOTAL_REVIEWS = 500;

const FIRST_NAMES = [
  "Rizky",
  "Dewi",
  "Dimas",
  "Siti",
  "Ahmad",
  "Citra",
  "Budi",
  "Hendra",
  "Nadia",
  "Fajar",
  "Putri",
  "Bagas",
  "Ayu",
  "Rendra",
  "Tania",
  "Yusuf",
  "Maya",
  "Gilang",
  "Intan",
  "Arif",
  "Larasati",
  "Rian",
  "Dina",
  "Bayu",
  "Salma",
  "Zaki",
  "Rina",
  "Dedi",
  "Vina",
  "Hafiz",
  "Nurul",
  "Eko",
  "Salsa",
  "Fikri",
  "Wulan",
  "Taufik",
  "Aulia",
  "Yoga",
  "Kirana",
  "Wahyu",
  "Melinda",
  "Reza",
  "Annisa",
  "Iqbal",
  "Tari",
  "Doni",
  "Kezia",
  "Galih",
  "Ratna",
  "Andi",
  "Naufal",
  "Siska",
  "Heri",
  "Novita",
  "Candra",
  "Mawar",
  "Agung",
  "Surya",
  "Karina",
  "Tommy",
  "Mira",
  "Kevin",
  "Lina",
  "Bima",
  "Yuni",
  "Rosa",
  "Haris",
  "Endah",
  "Alvin",
  "Zahra",
];

const LAST_NAMES = [
  "Pratama",
  "Sartika",
  "Anggara",
  "Aminah",
  "Fauzi",
  "Gunawan",
  "Kusuma",
  "Nugroho",
  "Wulandari",
  "Aditya",
  "Lestari",
  "Wijaya",
  "Maharani",
  "Ramadhan",
  "Anggraini",
  "Saputra",
  "Permata",
  "Hidayat",
  "Firmansyah",
  "Mariana",
  "Prakoso",
  "Khairunnisa",
  "Mubarak",
  "Melati",
  "Kurniawan",
  "Oktaviani",
  "Alfarizi",
  "Huda",
  "Prasetyo",
  "Sabila",
  "Haikal",
  "Rahman",
  "Setiawan",
  "Sari",
  "Pahlevi",
  "Zahra",
  "Maulana",
  "Kusumawati",
  "Iskandar",
  "Natalia",
  "Santoso",
  "Amelia",
  "Akbar",
  "Ratnasari",
  "Wibowo",
  "Hakim",
  "Marlina",
  "Nugraha",
  "Puspita",
  "Savitri",
  "Utami",
  "Winata",
  "Susanto",
  "Hartono",
  "Dinata",
  "Hermawan",
  "Siregar",
  "Lubis",
  "Mahendra",
  "Halim",
];

const ID_ROLES = [
  "Mahasiswa",
  "Karyawan Swasta",
  "Ibu Rumah Tangga",
  "Pedagang Online",
  "Freelancer",
  "Guru / Pengajar",
  "Teknisi Lapangan",
  "Barista & F&B",
  "Desainer Lepas",
  "Admin Gudang",
  "Driver Online",
  "Fotografer",
  "Karyawan Pabrik",
  "Pemilik Toko",
  "Pencari Kerja",
  "Akuntan Junior",
  "Staf Logistik",
  "Penulis Konten",
  "Pekerja Shift",
  "Wiraswasta",
  "Perawat / Nakes",
  "Mekanik Bengkel",
  "Agen Properti",
  "Penjahit / Konveksi",
  "Petani Modern",
  "Reseller Kosmetik",
  "Editor Video Lepas",
  "Staf Administrasi",
  "Pekerja Lepas Event",
  "Konsultan Kecil",
  "Pemilik Warung Kopi",
  "Penerjemah Lepas",
];

const EN_ROLES = [
  "College Student",
  "Private Employee",
  "Homemaker",
  "Online Seller",
  "Freelancer",
  "Teacher / Tutor",
  "Field Technician",
  "Barista & F&B",
  "Independent Designer",
  "Warehouse Admin",
  "Ride-Hailing Driver",
  "Photographer",
  "Factory Worker",
  "Shop Owner",
  "Job Seeker",
  "Junior Accountant",
  "Logistics Staff",
  "Content Writer",
  "Shift Worker",
  "Small Business Owner",
  "Healthcare Worker",
  "Workshop Mechanic",
  "Property Agent",
  "Tailor & Garment",
  "Agri Producer",
  "Retail Reseller",
  "Freelance Video Editor",
  "Admin Staff",
  "Event Crew",
  "Independent Advisor",
  "Coffee Shop Owner",
  "Freelance Translator",
];

const ID_TAGS = [
  "Smart-Assist AI",
  "Fullstack Blueprint",
  "Modul Starter",
  "Template & Kerangka",
  "Alur Otomasi Gemini",
  "Struktur Halaman Web",
  "Checklist & Validasi",
  "Ekosistem Resmi",
  "Paket Bertahap",
  "Aset Mandiri",
];

const EN_TAGS = [
  "Smart-Assist AI",
  "Fullstack Blueprint",
  "Starter Modules",
  "Templates & Frameworks",
  "Gemini Automation",
  "Web Page Structure",
  "Checklist & Validation",
  "Official Ecosystem",
  "Tiered Packages",
  "Independent Assets",
];

const COMMENTS_ID_BASE: string[] = [
  "Jujur dulu tuh aku sering copy-paste kode AI tapi pas error bengong sendiri. Di sini pelan-pelan dibikin ngeh alurnya, jadi nggak sekadar nyalin.",
  "Bagus sih, nggak muter-muter. Langsung kelihatan mana yang harus dipahami dulu sebelum nyoba bikin alur yang lebih ramai.",
  "Menurut saya materinya cukup tertib dan terukur untuk dipelajari secara bertahap tanpa mengabaikan aspek keamanan ekosistem.",
  "Seru juga pas bagian validasinya, berasa dicek beneran paham atau cuma nebak-nebak doang hehe.",
  "Gak bikin pusing di awal. Biasanya baca materi baru langsung kena istilah aneh-aneh, ini lumayan ramah buat pemula.",
  "Saya paling menghargai bagian penekanan pada platform resmi. Banyak tool instan yang bikin was-was kalau dipakai jangka panjang.",
  "Lumayan banget buat nyicil belajar malam hari abis beres kerjaan kantor. Nggak kerasa dipaksa ngebut.",
  "Dulu mikir fullstack itu ribet banget, ternyata kalau dipecah per bagian dan dicek konsepnya pelan-pelan masih masuk akal kok.",
  "Catatan-catatannya kepake buat ngerapiin alur kerja klien. Nggak berantakan kayak sebelumnya.",
  "Suka sama gaya validasinya—nggak langsung nyodorin jawaban jadi, jadi otak ikut mikir.",
  "Ambil modul starternya dulu buat ngetes ritme, ternyata enak banget dan nggak bikin kewalahan.",
  "Template strukturnya ngebantu banget waktu ngerapiin halaman produk biar nggak asal tempel blok.",
  "Dari list produk yang ada, bagian checklist & validasi paling kepake buat ngecek ulang sebelum rilis.",
  "Nggak harus langsung ambil paket paling besar—mulai dari modul dasar aja udah kelihatan alurnya.",
  "Panduan alur otomasi di katalog bikin kerjaan rutin mingguan jadi lebih rapi dan gampang dipantau.",
];

const COMMENTS_EN_BASE: string[] = [
  "Honestly, I used to paste AI code and freeze whenever something broke. Walking through the flow step by step here finally made it click.",
  "No fluff—right away you see what needs to be understood before building anything bigger.",
  "The material feels structured and measured enough to study gradually without overlooking ecosystem safety.",
  "The validation part is fun too—it actually checks if you get it instead of letting you guess and move on.",
  "Doesn’t overwhelm you on day one with heavy jargon right out of the gate.",
  "I really appreciate the focus on official platforms. Random shortcuts always make me uneasy long-term.",
  "Pretty solid for squeezing in study time after work without feeling rushed.",
  "Used to think fullstack felt way too heavy, but breaking it down and checking concepts makes it doable.",
  "The notes helped me clean up client workflows that used to be all over the place.",
  "Like that it doesn’t just hand over finished answers—makes your brain actually work.",
  "Started with the starter module to test the pace—super manageable and not overwhelming at all.",
  "The layout templates helped tidy up product pages instead of dropping random blocks.",
  "Out of the catalog items, the checklist & validation guide was especially useful before publishing.",
  "No need to jump straight to the top tier—starting with a basic module already shows the flow.",
  "The automation guides in the product list make weekly routines cleaner and easier to track.",
];

const ID_SUFFIXES = [
  "Cocok buat dicicil di sela jam kerja.",
  "Bikin struktur proyek lebih gampang di-audit.",
  "Alurnya masuk akal untuk dipraktikkan bertahap.",
  "Membantu menjaga kerapian catatan harian.",
];

const EN_SUFFIXES = [
  "Easy to pace around daily work.",
  "Makes project structure simpler to audit.",
  "Logical flow for gradual hands-on practice.",
  "Helps keep daily notes neat over time.",
];

const createRng = (seed: number) => {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const pick = <T,>(arr: T[], rand: () => number): T =>
  arr[Math.floor(rand() * arr.length)];

const buildReviews = (seed: number): ReviewItem[] => {
  const rand = createRng(seed);

  return Array.from({ length: TOTAL_REVIEWS }, (_, index) => {
    const first = pick(FIRST_NAMES, rand);
    const last = pick(LAST_NAMES, rand);
    const name = `${first} ${last}`;

    const roleIdx = Math.floor(rand() * ID_ROLES.length);
    const idRole = ID_ROLES[roleIdx];
    const enRole = EN_ROLES[roleIdx];

    const tagIdx = Math.floor(rand() * ID_TAGS.length);
    const idTag = ID_TAGS[tagIdx];
    const enTag = EN_TAGS[tagIdx];

    const commentIdx = Math.floor(rand() * COMMENTS_ID_BASE.length);
    const addSuffix = rand() > 0.45;
    const idSuffix = addSuffix ? ` ${pick(ID_SUFFIXES, rand)}` : "";
    const enSuffix = addSuffix ? ` ${pick(EN_SUFFIXES, rand)}` : "";

    const star = rand() > 0.88 ? 4 : 5;

    return {
      id: `review-${index + 1}`,
      name,
      star,
      ID: {
        role: idRole,
        tag: idTag,
        text: `${COMMENTS_ID_BASE[commentIdx]}${idSuffix}`,
      },
      EN: {
        role: enRole,
        tag: enTag,
        text: `${COMMENTS_EN_BASE[commentIdx]}${enSuffix}`,
      },
    };
  });
};

const DEFAULT_REVIEWS = buildReviews(20261220);

const Testimonials: React.FC = () => {
  const { currentLang, dictionary } = useLanguage() as {
    currentLang: string;
    dictionary?: any;
  };

  const [isHolding, setIsHolding] = useState(false);
  const [selectedTag, setSelectedTag] = useState<string>("ALL");

  const lang: "ID" | "EN" = currentLang === "EN" ? "EN" : "ID";
  const dictTestimonials = dictionary?.testimonials?.[lang] || {};

  const sectionCopy = {
    eyebrow:
      lang === "EN"
        ? "gerbangdigital.com • Community Notes"
        : "gerbangdigital.com • Catatan Komunitas",
    titlePart1:
      dictTestimonials.titlePart1 ||
      (lang === "EN" ? "Learner Notes &" : "Kata"),
    titlePart2:
      dictTestimonials.titlePart2 || (lang === "EN" ? "Use Cases" : "Mereka"),
    subtitle:
      dictTestimonials.subtitle ||
      (lang === "EN"
        ? "Everyday notes from different backgrounds on Smart-Assist AI and web foundations."
        : "Catatan dari berbagai latar belakang seputar Smart-Assist AI & pengembangan web."),
    allLabel: lang === "EN" ? "All Notes" : "Semua",
  };

  const reviewsList = useMemo(() => {
    if (
      Array.isArray(dictTestimonials.items) &&
      dictTestimonials.items.length > 0
    ) {
      return Array.from({ length: TOTAL_REVIEWS }, (_, idx) => {
        const fallback = DEFAULT_REVIEWS[idx];
        const hasDictItem = idx < dictTestimonials.items.length;
        const item = hasDictItem ? dictTestimonials.items[idx] : null;
        return {
          name: item?.name || fallback.name,
          star: Number(item?.star) || fallback.star,
          role: item?.role || fallback[lang].role,
          tag: item?.tag || fallback[lang].tag,
          text: item?.text || fallback[lang].text,
        };
      });
    }

    return DEFAULT_REVIEWS.map((item) => ({
      name: item.name,
      star: item.star,
      role: item[lang].role,
      tag: item[lang].tag,
      text: item[lang].text,
    }));
  }, [dictTestimonials.items, lang]);

  const tagOptions = useMemo(() => {
    const tags = lang === "EN" ? EN_TAGS : ID_TAGS;
    return ["ALL", ...tags];
  }, [lang]);

  const visibleReviews = useMemo(() => {
    const base =
      selectedTag === "ALL"
        ? reviewsList
        : reviewsList.filter((r: any) => r.tag === selectedTag);
    return base.length > 0 ? base : reviewsList;
  }, [reviewsList, selectedTag]);

  const trackItems = [...visibleReviews, ...visibleReviews];

  return (
    <section
      id="testimonials"
      className="tm-font-clean py-12 sm:py-16 overflow-hidden relative z-10"
    >
      <style>{`
        .tm-font-artistic {
          font-family: 'Playfair Display', Georgia, serif;
          letter-spacing: -0.01em;
        }
        .tm-font-clean {
          font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
        }
        .tm-text-3d {
          text-shadow:
            0 1px 0 rgba(34, 211, 238, 0.3),
            0 10px 24px rgba(16, 185, 129, 0.18);
        }
        @keyframes tmSheen {
          0% { transform: translateX(-140%) skewX(-18deg); }
          100% { transform: translateX(260%) skewX(-18deg); }
        }
        .tm-sheen {
          position: relative;
          overflow: hidden;
        }
        .tm-sheen::after {
          content: "";
          position: absolute;
          inset: 0;
          width: 38%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.11), transparent);
          transform: translateX(-140%) skewX(-18deg);
          pointer-events: none;
        }
        .tm-sheen:hover::after {
          animation: tmSheen 1.1s ease-out;
        }
        @keyframes scroll-left {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .animate-scroll-left {
          animation: scroll-left 900s linear infinite;
        }
      `}</style>

      <div className="max-w-6xl mx-auto px-3 sm:px-6 mb-6">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-[10px] font-mono uppercase tracking-wider">
            {sectionCopy.eyebrow}
          </span>
          <h2 className="tm-font-artistic tm-text-3d italic font-bold text-2xl sm:text-4xl text-slate-900 dark:text-white tracking-tight mt-2 pr-1">
            {sectionCopy.titlePart1}{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-emerald-400">
              {sectionCopy.titlePart2}
            </span>
          </h2>
          <p className="text-slate-500 dark:text-slate-400 mt-1 text-xs sm:text-sm max-w-2xl">
            {sectionCopy.subtitle}
          </p>
        </div>

        {/* Filter Chips */}
        <div className="mt-4 flex gap-1.5 overflow-x-auto pb-1 hide-scrollbar">
          {tagOptions.map((tag) => {
            const active = selectedTag === tag;
            return (
              <button
                key={tag}
                type="button"
                onClick={() => setSelectedTag(tag)}
                className={`px-3.5 py-1.5 rounded-full text-[11px] font-bold whitespace-nowrap border transition-all ${
                  active
                    ? "bg-gradient-to-r from-cyan-500 to-emerald-500 text-slate-950 border-transparent shadow-sm shadow-emerald-500/20"
                    : "bg-white/90 dark:bg-[#0d141e] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-white/10 hover:border-cyan-400/40"
                }`}
              >
                {tag === "ALL" ? sectionCopy.allLabel : tag}
              </button>
            );
          })}
        </div>
      </div>

      <div className="relative w-full">
        <div className="hidden sm:block absolute top-0 left-0 w-16 h-full bg-gradient-to-r from-white dark:from-[#06090f] to-transparent z-20 pointer-events-none" />
        <div className="hidden sm:block absolute top-0 right-0 w-16 h-full bg-gradient-to-l from-white dark:from-[#06090f] to-transparent z-20 pointer-events-none" />

        <div
          onPointerDown={() => setIsHolding(true)}
          onPointerUp={() => setIsHolding(false)}
          onPointerLeave={() => setIsHolding(false)}
          onPointerCancel={() => setIsHolding(false)}
          style={{
            animationPlayState: isHolding ? "paused" : undefined,
          }}
          className="flex gap-3.5 sm:gap-5 animate-scroll-left w-max hover:[animation-play-state:paused] select-none touch-pan-x cursor-grab active:cursor-grabbing px-3 sm:px-6"
        >
          {trackItems.map((review: any, i: number) => (
            <div
              key={`${review.name}-${i}`}
              className="tm-sheen w-[275px] sm:w-[350px] bg-white dark:bg-[#0d141e] p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-white/10 hover:-translate-y-1 hover:border-emerald-400/55 hover:shadow-[0_16px_34px_rgba(16,185,129,0.14)] transition-all duration-200 flex flex-col gap-3 shadow-xs"
            >
              <div className="flex justify-between items-center gap-2">
                <div className="flex text-amber-400 text-xs">
                  {[...Array(review.star)].map((_, n) => (
                    <span key={n}>★</span>
                  ))}
                </div>
                <span className="text-[10px] text-emerald-400 font-semibold bg-emerald-500/10 border border-emerald-500/25 px-2 py-0.5 rounded-full truncate">
                  {review.tag}
                </span>
              </div>

              <p className="text-slate-700 dark:text-slate-300 text-xs leading-relaxed">
                “{review.text}”
              </p>

              <div className="flex items-center gap-2.5 mt-auto pt-3 border-t border-slate-100 dark:border-white/10">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cyan-500 to-emerald-500 flex items-center justify-center text-slate-950 tm-font-artistic italic font-bold text-sm shrink-0">
                  {review.name.trim().charAt(0)}
                </div>
                <div className="overflow-hidden">
                  <h4 className="font-bold text-slate-900 dark:text-white text-xs truncate">
                    {review.name.trim()}
                  </h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {review.role}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
