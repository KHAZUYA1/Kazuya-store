import { useState, useEffect, useMemo } from 'react';
import { useLanguage } from '../context/LanguageContext';

const FomoNotification = () => {
  const [visible, setVisible] = useState(false);
  const [data, setData] = useState({
    name: '',
    location: '',
    action: '',
    product: '',
    time: '',
  });

  const { currentLang } = useLanguage();

  const content: any = useMemo(
    () => ({
      ID: {
        names: [
          'Rizky',
          'Dewi',
          'Dimas',
          'Siti',
          'Ahmad',
          'Citra',
          'Budi',
          'Hendra',
          'Nadia',
          'Fajar',
          'Ratna',
          'Yusuf',
          'Aulia',
          'Bagas',
          'Intan',
          'Gilang',
        ],
        locations: [
          'Jakarta',
          'Bandung',
          'Surabaya',
          'Bekasi',
          'Depok',
          'Tangerang',
          'Yogyakarta',
          'Semarang',
          'Malang',
          'Medan',
          'Makassar',
          'Cirebon',
        ],
        textFrom: 'dari',
        textJust: 'Baru saja',
        textTime: 'menit lalu',
        activities: [
          { action: 'membuka', product: 'Modul Validasi Smart-Assist AI' },
          { action: 'memulai', product: 'Jalur Fullstack Web Dari Nol' },
          { action: 'mengecek', product: 'Panduan Ekosistem Resmi Gemini' },
          { action: 'mengakses', product: 'Blueprint Otomasi & Alur Kerja AI' },
          { action: 'menyelesaikan', product: 'Latihan Validasi Konsep Dasar' },
          { action: 'meninjau', product: 'Struktur Proyek & Keamanan Akun' },
        ],
      },
      EN: {
        names: [
          'Rizky',
          'Dewi',
          'Dimas',
          'Siti',
          'Ahmad',
          'Citra',
          'Budi',
          'Hendra',
          'Nadia',
          'Fajar',
          'Ratna',
          'Yusuf',
        ],
        locations: [
          'Jakarta',
          'Bandung',
          'Surabaya',
          'Singapore',
          'Kuala Lumpur',
          'Yogyakarta',
          'Semarang',
          'Medan',
          'Malang',
          'Denpasar',
        ],
        textFrom: 'from',
        textJust: 'Just',
        textTime: 'mins ago',
        activities: [
          { action: 'opened', product: 'Smart-Assist AI Validation Module' },
          { action: 'started', product: 'Fullstack Web From-Scratch Path' },
          { action: 'reviewed', product: 'Official Gemini Ecosystem Guide' },
          { action: 'accessed', product: 'AI Workflow & Automation Blueprint' },
          { action: 'completed', product: 'Core Concept Validation Check' },
          { action: 'explored', product: 'Project Structure & Safety Checklist' },
        ],
      },
    }),
    []
  );

  const t = content[currentLang] || content['ID'];

  useEffect(() => {
    let timeoutId: ReturnType<typeof setTimeout>;
    let hideTimeoutId: ReturnType<typeof setTimeout>;

    const triggerNotification = () => {
      const randomName = t.names[Math.floor(Math.random() * t.names.length)];
      const randomLocation = t.locations[Math.floor(Math.random() * t.locations.length)];
      const randomActivity = t.activities[Math.floor(Math.random() * t.activities.length)];
      const randomTime = Math.floor(Math.random() * 45) + 2;

      setData({
        name: randomName,
        location: randomLocation,
        action: randomActivity.action,
        product: randomActivity.product,
        time: `${randomTime} ${t.textTime}`,
      });

      setVisible(true);

      hideTimeoutId = setTimeout(() => {
        setVisible(false);
      }, 6000);

      const minDelay = 45000;
      const maxDelay = 120000;
      const nextDelay = Math.floor(Math.random() * (maxDelay - minDelay + 1)) + minDelay;

      timeoutId = setTimeout(triggerNotification, nextDelay);
    };

    const initialDelay = setTimeout(triggerNotification, 10000);

    return () => {
      clearTimeout(initialDelay);
      clearTimeout(hideTimeoutId);
      clearTimeout(timeoutId);
    };
  }, [t]);

  if (!visible) return null;

  return (
    <div
      className={`fixed bottom-6 left-6 z-[90] transition-all duration-700 transform ${
        visible
          ? 'translate-x-0 opacity-100'
          : '-translate-x-20 opacity-0 pointer-events-none'
      }`}
    >
      <div className="flex items-center gap-4 bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border border-white/40 dark:border-white/10 p-4 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] max-w-[330px] hover:scale-105 transition-transform cursor-pointer group border-l-4 border-l-cyan-500">
        {/* ICON */}
        <div className="relative shrink-0">
          <div className="w-10 h-10 rounded-full bg-cyan-100 dark:bg-cyan-900/30 flex items-center justify-center text-cyan-600 dark:text-cyan-400">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="w-5 h-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
          <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full border-2 border-white dark:border-slate-900 flex items-center justify-center">
            <svg
              className="w-2 h-2 text-white"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={3}
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>
        </div>

        {/* TEXT CONTENT */}
        <div className="flex flex-col">
          <p className="text-xs text-slate-500 dark:text-gray-400 font-medium mb-0.5">
            <span className="font-bold text-slate-900 dark:text-white">{data.name}</span>{' '}
            {t.textFrom} {data.location}
          </p>
          <p className="text-[11px] leading-tight text-slate-800 dark:text-gray-200 font-bold line-clamp-2">
            {t.textJust} {data.action}{' '}
            <span className="text-cyan-600 dark:text-cyan-400">{data.product}</span>
          </p>
          <p className="text-[9px] text-gray-400 mt-1 flex items-center gap-1">
            <span>⏱️</span> {data.time}
          </p>
        </div>

        {/* CLOSE BUTTON */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            setVisible(false);
          }}
          aria-label="Tutup notifikasi"
          className="absolute -top-2 -right-2 w-5 h-5 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center text-gray-500 hover:bg-rose-500 hover:text-white transition-colors shadow-sm opacity-0 group-hover:opacity-100"
        >
          ×
        </button>
      </div>
    </div>
  );
};

export default FomoNotification;