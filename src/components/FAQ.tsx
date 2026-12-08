import { useState, useEffect } from 'react';
import RevealOnScroll from './RevealOnScroll';
import { useLanguage } from '../context/LanguageContext';

const FAQ = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const { currentLang } = useLanguage();

  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const checkScreen = () => setIsDesktop(window.innerWidth > 768);
    checkScreen();
    window.addEventListener('resize', checkScreen);
    return () => window.removeEventListener('resize', checkScreen);
  }, []);

  const toggleFAQ = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  const content: any = {
    ID: {
      title: 'Pertanyaan Umum',
      subtitle:
        'Hal-hal penting seputar Smart-Assist AI, kurikulum fullstack dari nol, keamanan ekosistem, dan garansi.',
      faqData: [
        {
          q: 'Mengapa ditekankan untuk tidak memakai platform atau jasa tanpa dasar hukum?',
          a: 'Banyak aplikasi pihak ketiga atau jasa instan yang tidak memiliki privacy policy atau pertanggungjawaban hukum yang jelas. Mengandalkan ekosistem resmi seperti Google Gemini serta memahami struktur sistem sendiri membantu mengurangi risiko kehilangan data, perubahan aturan sepihak, atau ketergantungan pada pihak yang tidak jelas.',
        },
        {
          q: 'Apa bedanya Smart-Assist AI dengan sekadar memakai AI biasa?',
          a: 'Smart-Assist AI dirancang dengan pendekatan validasi interaktif agar pengguna tidak sekadar menyalin hasil AI mentah tanpa mengerti. Setiap langkah diarahkan untuk menguji pemahaman dan kesadaran alur kerja sehingga hasilnya lebih terukur dan dapat dipertanggungjawabkan.',
        },
        {
          q: 'Apakah pemula yang belum pernah coding dari nol tetap bisa mengikuti?',
          a: 'Bisa. Kurikulum fullstack web & AI automation disusun bertahap dari dasar sehingga kamu bisa memahami cara kerja web, struktur proyek, dan integrasi secara runtut, lalu memadukannya dengan bantuan Smart-Assist AI sesuai kecepatan belajarmu.',
        },
        {
          q: 'Bagaimana ketentuan Garansi 100% Uang Kembali?',
          a: 'Jika setelah mempelajari materi yang disediakan kamu merasa isi materi tidak sesuai atau tidak bermanfaat sama sekali, kamu dapat mengajukan klaim pengembalian dana 100% sesuai ketentuan garansi yang berlaku.',
        },
        {
          q: 'Apakah membeli blueprint ini otomatis menjamin penghasilan atau omzet tertentu?',
          a: 'Tidak ada jaminan hasil finansial instan atau angka pendapatan tertentu. Blueprint ini menyediakan kerangka belajar, validasi interaktif, dan panduan pengembangan aset digital—hasil akhirnya bergantung pada konsistensi praktik, kualitas eksekusi, serta kondisi pasar masing-masing.',
        },
      ],
    },
    EN: {
      title: 'Frequently Asked Questions',
      subtitle:
        'Key answers about Smart-Assist AI, from-scratch fullstack foundations, safer ecosystems, and our guarantee.',
      faqData: [
        {
          q: 'Why emphasize avoiding tools or services without clear legal accountability?',
          a: 'Many unverified apps or low-cost services operate without clear privacy policies or legal accountability. Using official ecosystems such as Google Gemini alongside real technical understanding helps reduce exposure to abrupt rule changes, data risks, or dependency on unverified providers.',
        },
        {
          q: 'How is Smart-Assist AI different from standard AI prompting?',
          a: 'Smart-Assist AI uses interactive validation so you do not simply copy and paste raw AI output blindly. Each step encourages checking your understanding and workflow logic so your implementation is clearer and more reliable.',
        },
        {
          q: 'Can a beginner starting from scratch follow this curriculum?',
          a: 'Yes. The fullstack web & AI automation curriculum progresses step by step from core fundamentals so you can understand how web structure and integrations work while using Smart-Assist AI to support practice.',
        },
        {
          q: 'How does the 100% Money-Back Guarantee work?',
          a: 'If after going through the material you find it unhelpful or not as described, you can request a 100% refund under the stated guarantee terms.',
        },
        {
          q: 'Does this blueprint guarantee specific income or business revenue?',
          a: 'No specific financial return or income is guaranteed. This blueprint provides structured learning, interactive validation, and guidance for building digital assets—actual outcomes depend on individual practice, execution, and market factors.',
        },
      ],
    },
  };

  const t = content[currentLang] || content['ID'];

  const TitleContent = (
    <div className="text-center mb-12">
      <h2 className="text-3xl md:text-5xl font-black text-slate-900 dark:text-white mb-4">
        {t.title}
      </h2>
      <p className="text-gray-500 dark:text-gray-400 max-w-2xl mx-auto">{t.subtitle}</p>
    </div>
  );

  return (
    <section id="faq" className="py-24 relative z-10 transition-colors duration-300">
      <div className="container mx-auto px-6 max-w-4xl">
        {isDesktop ? (
          <RevealOnScroll>{TitleContent}</RevealOnScroll>
        ) : (
          <div>{TitleContent}</div>
        )}

        <div className="space-y-4">
          {t.faqData.map((item: any, index: number) => {
            const FaqItem = (
              <div
                className={`group border rounded-2xl transition-all duration-300 overflow-hidden ${
                  openIndex === index
                    ? 'bg-white/10 border-cyan-500/50 shadow-[0_0_20px_rgba(6,182,212,0.15)]'
                    : 'bg-white/5 border-gray-200 dark:border-white/10 hover:border-cyan-500/30'
                }`}
              >
                <button
                  onClick={() => toggleFAQ(index)}
                  className="w-full flex items-center justify-between p-6 text-left focus:outline-none"
                >
                  <span
                    className={`text-base md:text-lg font-bold transition-colors ${
                      openIndex === index
                        ? 'text-cyan-500'
                        : 'text-slate-800 dark:text-gray-200'
                    }`}
                  >
                    {item.q}
                  </span>

                  <span
                    className={`transform transition-transform duration-300 ${
                      openIndex === index ? 'rotate-180 text-cyan-500' : 'text-gray-400'
                    }`}
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="w-6 h-6"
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

                <div
                  className={`px-6 text-sm md:text-base text-gray-600 dark:text-gray-400 transition-all duration-300 ease-in-out overflow-hidden ${
                    openIndex === index ? 'max-h-60 pb-6 opacity-100' : 'max-h-0 opacity-0'
                  }`}
                >
                  {item.a}
                </div>
              </div>
            );

            return isDesktop ? (
              <RevealOnScroll key={index} delay={index * 100}>
                {FaqItem}
              </RevealOnScroll>
            ) : (
              <div key={index}>{FaqItem}</div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default FAQ;