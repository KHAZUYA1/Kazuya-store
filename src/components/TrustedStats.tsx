import { useEffect, useState, useRef } from 'react';
import RevealOnScroll from './RevealOnScroll';
import { useLanguage } from '../context/LanguageContext';

interface StatItem {
  id: number;
  label: string;
  value: number;
  suffix: string;
  icon: string;
}

const TrustedStats = () => {
  const [hasAnimated, setHasAnimated] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const { currentLang } = useLanguage();

  const content: any = {
    ID: {
      heading: 'Pilar Utama Blueprint & Sistem Belajar',
      stats: [
        { id: 1, label: 'Jalur Belajar Terpadu', value: 2, suffix: ' Jalur', icon: '🧭' },
        { id: 2, label: 'Fase Materi Bertahap', value: 4, suffix: ' Fase', icon: '📚' },
        { id: 3, label: 'Validasi Smart-Assist AI', value: 100, suffix: '%', icon: '🛡️' },
        { id: 4, label: 'Garansi Uang Kembali', value: 100, suffix: '%', icon: '✅' },
      ],
    },
    EN: {
      heading: 'Core Blueprint Pillars & Learning Structure',
      stats: [
        { id: 1, label: 'Combined Learning Tracks', value: 2, suffix: ' Tracks', icon: '🧭' },
        { id: 2, label: 'Step-by-Step Phases', value: 4, suffix: ' Phases', icon: '📚' },
        { id: 3, label: 'Smart-Assist AI Validation', value: 100, suffix: '%', icon: '🛡️' },
        { id: 4, label: 'Money-Back Guarantee', value: 100, suffix: '%', icon: '✅' },
      ],
    },
  };

  const statsData: StatItem[] = content[currentLang]?.stats || content['ID'].stats;
  const headingText: string = content[currentLang]?.heading || content['ID'].heading;

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasAnimated) {
          setHasAnimated(true);
        }
      },
      { threshold: 0.2 }
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => observer.disconnect();
  }, [hasAnimated]);

  return (
    <section ref={containerRef} className="py-12 relative z-20">
      <div className="container mx-auto px-6">
        <RevealOnScroll>
          <div className="bg-white/80 dark:bg-black/40 backdrop-blur-xl border border-slate-200 dark:border-white/10 rounded-3xl p-8 shadow-xl dark:shadow-2xl relative overflow-hidden group transition-colors duration-300">
            <div className="absolute inset-0 border-2 border-transparent rounded-3xl bg-gradient-to-r from-transparent via-cyan-500/20 to-transparent opacity-0 group-hover:opacity-100 animate-shimmer pointer-events-none"></div>

            <p className="text-center text-xs md:text-sm font-bold uppercase tracking-widest text-cyan-600 dark:text-cyan-400 mb-8">
              {headingText}
            </p>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {statsData.map((stat, index) => (
                <CounterItem key={stat.id} stat={stat} play={hasAnimated} delay={index * 150} />
              ))}
            </div>
          </div>
        </RevealOnScroll>
      </div>

      <style>{`
        @keyframes shimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
        .animate-shimmer {
          animation: shimmer 2s infinite;
        }
      `}</style>
    </section>
  );
};

const CounterItem = ({ stat, play, delay }: { stat: StatItem; play: boolean; delay: number }) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!play) return;

    let startTimestamp: number | null = null;
    const duration = 2000;

    const step = (timestamp: number) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      const easeProgress = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);

      const currentCount = Math.floor(easeProgress * stat.value);
      setCount(currentCount);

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
    <div className="flex flex-col items-center justify-center text-center space-y-2">
      <div className="text-3xl md:text-4xl mb-2 animate-bounce">{stat.icon}</div>
      <div className="flex items-baseline gap-1">
        <span className="text-3xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-b from-slate-900 to-slate-600 dark:from-white dark:to-gray-400 font-mono">
          {count.toLocaleString('id-ID')}
        </span>
        <span className="text-lg font-bold text-cyan-600 dark:text-cyan-500">{stat.suffix}</span>
      </div>
      <p className="text-xs md:text-sm font-bold text-slate-600 dark:text-gray-400 uppercase tracking-widest transition-colors duration-300">
        {stat.label}
      </p>
    </div>
  );
};

export default TrustedStats;