import React, { useState, useEffect } from 'react';
import { collection, getDocs, doc, getDoc, query, orderBy } from 'firebase/firestore'; 
import { auth, db } from '../lib/firebase'; 
import { onAuthStateChanged } from 'firebase/auth'; 
import { 
  PlayCircle, Lock, ExternalLink, Star, 
  TrendingUp, ShieldAlert, Zap, X, CheckCircle,
  FileCode, BookOpen, Gift, Crown, ArrowRight, ArrowLeft,
  User 
} from 'lucide-react';
import PaymentHandler from '../components/PaymentHandler';

const MemberArea = () => {
  // ✅ DATA KURIKULUM SEKARANG DINAMIS (DITARIK DARI DATABASE)
  const [curriculum, setCurriculum] = useState<any[]>([]);
  
  const [selectedModule, setSelectedModule] = useState<any>(null);
  const [isPayOpen, setIsPayOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState({ name: "", url: "" });
  const [paymentLinks, setPaymentLinks] = useState({ basic: '', premium: '', pro: '' });
  const [playingVideoUrl, setPlayingVideoUrl] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<any>(null); 
  const [isPremiumUser, setIsPremiumUser] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // 1. CEK STATUS USER & PEMBAYARAN (REAL-TIME)
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setCurrentUser(user);
        try {
          const userDoc = await getDoc(doc(db, "users", user.uid));
          if (userDoc.exists()) {
            const userData = userDoc.data();
            // Jika admin atau sudah lunas, buka semua gembok
            if (userData.status_bayar === "lunas" || userData.role === "admin") {
              setIsPremiumUser(true);
            }
          }
        } catch (error) { console.error(error); }
      } else {
        setCurrentUser(null);
      }
      setIsLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // 2. AMBIL DATA MATERI ASLI DARI DATABASE FIREBASE
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Ambil Link Pembayaran
        const paySnap = await getDoc(doc(db, "content", "payment_links"));
        if (paySnap.exists()) setPaymentLinks(paySnap.data() as any);

        // ✅ AMBIL MATERI YANG ANDA INPUT DI ADMIN
        const q = query(collection(db, "curriculum"), orderBy("order", "asc"));
        const snapshot = await getDocs(q);
        const dataModules = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        
        setCurriculum(dataModules); // Masukkan hasil inputan Admin ke tampilan Member
      } catch (error) {
        console.error("Gagal load materi:", error);
      }
    };
    fetchData();
  }, []);

  const handleBuy = (planName: string, type: 'basic' | 'premium' | 'pro') => {
    if (!currentUser) {
      alert("Halo! Untuk mengamankan akses Aset Digital Anda, silakan Daftar atau Login terlebih dahulu.");
      window.location.href = "/register"; return;
    }
    const url = paymentLinks[type as keyof typeof paymentLinks];
    if (!url) { alert("Pendaftaran sedang ditutup sementara."); return; }
    setSelectedPlan({ name: planName, url: url });
    setIsPayOpen(true);
  };

  // 3. FUNGSI AKSES MATERI (REAL DATA)
  const handleAccessContent = (item: any) => {
    if (!item.url) {
      alert("Admin belum mengunggah link materi untuk bagian ini.");
      return;
    }
    // Jika tipe video, tampilkan player popup
    if (item.type === 'video') {
      setPlayingVideoUrl(item.url);
    } else {
      // Jika tipe ebook/file, buka tab baru (download)
      window.open(item.url, "_blank");
    }
  };

  const getIcon = (type: string, isUnlocked: boolean) => {
     if (isUnlocked && type === 'video') return <PlayCircle size={32} />;
     switch(type) {
        case 'source_code': return <FileCode size={28} />;
        case 'ebook': return <BookOpen size={28} />;
        case 'bonus': return <Gift size={28} />;
        case 'asset': return <Crown size={28} />;
        case 'ai': return <Zap size={28} />;
        default: return <Lock size={28} />;
     }
  };

  const getBadgeColor = (type: string) => {
     switch(type) {
        case 'source_code': return "bg-blue-100 text-blue-800 border-blue-200";
        case 'strategy': return "bg-purple-100 text-purple-800 border-purple-200";
        case 'ai': return "bg-yellow-100 text-yellow-800 border-yellow-200";
        case 'bonus': return "bg-pink-100 text-pink-800 border-pink-200";
        default: return "bg-slate-200 text-slate-700 border-slate-300 dark:bg-slate-800 dark:text-slate-300";
     }
  };

  if (isLoading) return <div className="min-h-screen flex items-center justify-center bg-slate-900 text-cyan-400 font-bold animate-pulse">Menghubungkan ke Server...</div>;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0a0a0a] text-slate-900 dark:text-white font-sans relative">
      
      {/* MODAL POPUP VIDEO PLAYER */}
      {playingVideoUrl && (
        <div className="fixed inset-0 z-[120] flex flex-col items-center justify-center bg-black/95 backdrop-blur-sm p-4 animate-fade-in">
          <div className="w-full max-w-4xl flex justify-end mb-4">
             <button onClick={() => setPlayingVideoUrl(null)} className="bg-slate-800 hover:bg-red-600 text-white px-5 py-2.5 rounded-full font-bold transition-all shadow-lg flex items-center gap-2">
                <X size={20} /> Tutup Materi
              </button>
          </div>
          <div className="w-full max-w-4xl bg-black rounded-2xl overflow-hidden shadow-2xl relative border border-slate-800 aspect-video">
              <iframe src={playingVideoUrl} className="w-full h-full" allowFullScreen allow="autoplay; fullscreen"></iframe>
          </div>
        </div>
      )}

      {/* POPUP INTIP ISI (UI ASLI ANDA) */}
      {selectedModule && !isPremiumUser && !selectedModule.isFree && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/90 md:bg-black/80 md:backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-700 relative animate-scale-up">
            <button onClick={() => setSelectedModule(null)} className="absolute top-4 right-4 bg-slate-100 dark:bg-slate-800 p-2 rounded-full hover:bg-red-500 hover:text-white transition z-10"><X size={20} /></button>
            <div className="h-32 bg-gradient-to-r from-slate-900 to-slate-800 flex items-center justify-center relative overflow-hidden">
               <Lock size={48} className="text-white/10 scale-[3] absolute" />
               <div className="z-10 bg-yellow-500/20 text-yellow-400 border border-yellow-500/50 px-4 py-2 rounded-full flex items-center gap-2 font-bold text-sm">
                  <Lock size={16} /> KONTEN PREMIUM (VIP)
               </div>
            </div>
            <div className="p-8">
               <h3 className="text-xl font-black mb-4 leading-tight">{selectedModule.title}</h3>
               <p className="text-slate-600 dark:text-slate-300 mb-8 text-sm leading-relaxed font-medium">{selectedModule.longDesc || selectedModule.description}</p>
               <button onClick={() => handleBuy("PAKET BUSINESS OWNER (VIP)", "pro")} className="w-full py-4 bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-black rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 hover:scale-[1.02]">
                 🔥 AMBIL AKSES SEKARANG
               </button>
            </div>
          </div>
        </div>
      )}

      {/* HEADER MEMBER AREA */}
      <div className="bg-white/95 dark:bg-[#111]/95 md:backdrop-blur-md border-b border-slate-200 dark:border-slate-800 p-4 sticky top-0 z-30 shadow-sm">
        <div className="container mx-auto flex justify-between items-center">
          <div className="flex items-center gap-4">
             <button onClick={() => window.location.href = '/'} className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition text-slate-500 hover:text-white"><ArrowLeft size={24} /></button>
             <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-cyan-500 rounded-xl flex items-center justify-center text-white font-black shadow-lg">G</div>
                <div className="hidden sm:block">
                    <h1 className="font-black text-xl leading-none tracking-tight">Member Area</h1>
                    <span className={`text-xs font-bold uppercase ${isPremiumUser ? 'text-green-500' : 'text-blue-500'}`}>
                      {isPremiumUser ? '👑 Akses VIP (Active)' : 'Member Aktif (Trial)'}
                    </span>
                </div>
             </div>
          </div>
          {!isPremiumUser && (
            <button onClick={() => document.getElementById('special-offer')?.scrollIntoView({ behavior: 'smooth' })} className="bg-gradient-to-r from-orange-500 to-red-600 text-white text-xs font-bold px-4 py-2.5 rounded-full md:animate-pulse">🔓 BUKA SEMUA</button>
          )}
        </div>
      </div>

      <div className="container mx-auto p-4 md:p-8 max-w-4xl">
        
        {/* BANNER STATUS */}
        {isPremiumUser ? (
           <div className="bg-gradient-to-r from-green-500 to-emerald-600 rounded-3xl p-8 shadow-2xl mb-12 text-white flex flex-col md:flex-row items-center gap-6 animate-fade-in">
              <Crown size={40} className="text-yellow-300" />
              <div className="text-center md:text-left">
                 <div className="inline-flex items-center gap-2 bg-yellow-400 text-slate-900 px-3 py-1 rounded-full text-xs font-black mb-3"><CheckCircle size={14}/> STATUS: LUNAS</div>
                 <h2 className="text-2xl md:text-3xl font-black mb-2">Selamat Datang, Sultan!</h2>
                 <p className="text-green-100 text-sm">Seluruh materi kurikulum di database sudah terbuka penuh untuk Anda.</p>
              </div>
           </div>
        ) : (
          <div className="bg-gradient-to-r from-slate-900 to-slate-800 rounded-3xl p-8 shadow-2xl mb-12 text-white text-center">
            <h2 className="text-2xl md:text-4xl font-black mb-4 tracking-tight">Intip "Gudang Senjata"<br/>Yang Akan Anda Miliki.</h2>
            <p className="text-slate-300 mb-8 max-w-2xl mx-auto">Berikut adalah materi kurikulum real-time dari database. Materi bertanda gratis bisa Anda akses sekarang juga.</p>
          </div>
        )}

        {/* --- DAFTAR MATERI ASLI DARI DATABASE --- */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8 gap-4">
            <h3 className="text-xl md:text-2xl font-black flex items-center gap-3 text-slate-900 dark:text-white">
                <TrendingUp className="text-blue-600" size={32} /> Kurikulum Lengkap
            </h3>
        </div>
        
        <div className="grid gap-4">
          {curriculum.length === 0 ? (
            <div className="text-center py-20 text-slate-500 italic font-bold">Materi belum ada di database, silakan tambah lewat Dashboard Admin.</div>
          ) : (
            curriculum.map((item) => {
              const isUnlocked = item.isFree || isPremiumUser;
              
              // Dynamic Button UI
              let btnBg = "bg-blue-600 hover:bg-blue-700";
              let btnLabel = "AKSES MATERI";
              if (item.type === 'video') { btnBg = "bg-green-600 hover:bg-green-700"; btnLabel = "TONTON VIDEO"; }
              if (item.type === 'ebook') { btnBg = "bg-orange-500 hover:bg-orange-600"; btnLabel = "BACA / DOWNLOAD"; }

              return (
                <div key={item.id} className={`relative overflow-hidden group rounded-2xl border-2 transition-all duration-300 ${isUnlocked ? 'bg-white dark:bg-[#1a1a1a] border-green-500/50 md:shadow-lg' : 'bg-slate-50 dark:bg-[#111] border-slate-200 dark:border-slate-800 opacity-95'}`}>
                  <div className="p-5 flex flex-col md:flex-row gap-5 items-start md:items-center justify-between">
                      <div className="flex items-start gap-4 flex-1">
                        <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 shadow-sm ${isUnlocked ? 'bg-green-100 text-green-700 dark:bg-green-900' : 'bg-white dark:bg-slate-800 text-slate-500'}`}>
                           {getIcon(item.type, isUnlocked)}
                        </div>
                        <div>
                           <h4 className={`font-black text-lg mb-1 leading-tight ${isUnlocked ? 'text-slate-900 dark:text-white' : 'text-slate-700 dark:text-slate-400'}`}>{item.title}</h4>
                           <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-1">{item.description || item.desc}</p>
                           <div className="flex flex-wrap gap-2 mt-3">
                              <span className={`text-[10px] font-bold border px-2 py-1 rounded-md ${getBadgeColor(item.type)}`}>
                                 {item.duration?.includes(":") ? `⏱ ${item.duration} Menit` : `📦 ${item.duration}`}
                              </span>
                              {item.isFree && <span className="text-[10px] font-bold bg-green-100 text-green-700 border border-green-200 px-2 py-1 rounded-md">✅ GRATIS</span>}
                           </div>
                        </div>
                      </div>

                      <div className="w-full md:w-auto mt-2 md:mt-0">
                         {isUnlocked ? (
                            <button onClick={() => handleAccessContent(item)} className={`w-full md:w-auto px-6 py-3 text-white text-sm font-bold rounded-xl shadow-md transition-all active:scale-95 flex items-center justify-center gap-2 ${btnBg}`}>
                               {btnLabel}
                            </button>
                         ) : (
                            <div className="flex flex-row md:flex-col items-center md:items-end justify-between gap-3">
                               <div className="flex items-center gap-1.5 text-[10px] font-black text-red-600 bg-red-100 px-2 py-1 rounded-md border border-red-200">
                                  <Lock size={12} /> LOCKED
                               </div>
                               <button onClick={() => setSelectedModule(item)} className="text-sm font-bold text-blue-600 hover:underline cursor-pointer flex items-center gap-1">Intip Isi <ExternalLink size={12}/></button>
                            </div>
                         )}
                      </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
        
        {/* PENAWARAN (Hanya muncul jika belum VIP) */}
        {!isPremiumUser && (
          <div id="special-offer" className="mt-16 bg-slate-900 border border-slate-700 rounded-3xl p-10 text-center text-white shadow-2xl relative overflow-hidden">
             <ShieldAlert size={56} className="text-red-500 mx-auto mb-4 animate-bounce" />
             <h3 className="text-2xl font-black mb-6">Dapatkan Akses Penuh (Paket VIP)</h3>
             <button onClick={() => handleBuy("PAKET BUSINESS OWNER (VIP)", "pro")} className="w-full max-w-md mx-auto px-8 py-5 bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-black rounded-2xl shadow-lg hover:scale-105 transition-all">AKTIVASI VIP SEKARANG</button>
          </div>
        )}
      </div>

      <PaymentHandler isOpen={isPayOpen} onClose={() => setIsPayOpen(false)} planName={selectedPlan.name} paymentUrl={selectedPlan.url} />
    </div>
  );
};

export default MemberArea;