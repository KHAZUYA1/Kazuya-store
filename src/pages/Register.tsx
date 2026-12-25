import React, { useState, useEffect } from 'react';
import { getAuthInstance, getDb } from '../lib/firebase';
import { Mail, Lock, User, Phone, ArrowRight, ShieldCheck, ArrowLeft, Home } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

interface RegisterProps {
  onBackToMenu?: () => void;
}

interface RegisterLocaleText {
  backMenu: string;
  title: string;
  sub: string;
  namePlaceholder: string;
  emailPlaceholder: string;
  waPlaceholder: string;
  passPlaceholder: string;
  confirmPlaceholder: string;
  btnText: string;
  btnLoading: string;
  errNotMatch: string;
  msgSuccess: string;
  msgFail: string;
  haveAccount: string;
  loginHere: string;
}

interface RegisterTextDictionary {
  ID: RegisterLocaleText;
  EN: RegisterLocaleText;
}

const DEFAULT_TEXT: RegisterTextDictionary = {
  ID: {
    backMenu: 'Kembali ke Menu Utama',
    title: 'Buat Akun Smart-Assist & Fullstack',
    sub: 'Daftar untuk mengakses modul pembuka dan alur belajar di ekosistem resmi.',
    namePlaceholder: 'Nama Lengkap',
    emailPlaceholder: 'Email Aktif (Wajib)',
    waPlaceholder: 'Nomor WhatsApp (Contoh: 0812...)',
    passPlaceholder: 'Buat Password (Minimal 6 Karakter)',
    confirmPlaceholder: 'Ulangi Password Anda',
    btnText: 'DAFTAR AKUN',
    btnLoading: 'Memproses Data...',
    errNotMatch: 'Pendaftaran Gagal: Konfirmasi Password tidak cocok!',
    msgSuccess:
      'Pendaftaran Berhasil! Silakan cek Inbox atau folder Spam Email Anda untuk klik link verifikasi.',
    msgFail: 'Gagal mendaftar: ',
    haveAccount: 'Sudah punya akun?',
    loginHere: 'Login di sini',
  },
  EN: {
    backMenu: 'Back to Main Menu',
    title: 'Create Smart-Assist & Fullstack Account',
    sub: 'Register to access starter modules and the structured learning path.',
    namePlaceholder: 'Full Name',
    emailPlaceholder: 'Active Email (Required)',
    waPlaceholder: 'WhatsApp Number (Example: +62812...)',
    passPlaceholder: 'Create Password (Min. 6 Characters)',
    confirmPlaceholder: 'Repeat Your Password',
    btnText: 'CREATE ACCOUNT',
    btnLoading: 'Processing Data...',
    errNotMatch: 'Registration Failed: Passwords do not match!',
    msgSuccess:
      'Registration Successful! Please check your Inbox or Spam folder to click the verification link.',
    msgFail: 'Registration Failed: ',
    haveAccount: 'Already have an account?',
    loginHere: 'Login here',
  },
};

const Register = ({ onBackToMenu }: RegisterProps) => {
  const { currentLang } = useLanguage();

  const [formData, setFormData] = useState({ nama: '', email: '', wa: '', password: '' });
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const [textData, setTextData] = useState<RegisterTextDictionary>(DEFAULT_TEXT);

  useEffect(() => {
    let active = true;

    const fetchRegistrationText = async () => {
      try {
        const [firestoreDb, { doc, getDoc }] = await Promise.all([
          getDb(),
          import('firebase/firestore'),
        ]);
        const docRef = doc(firestoreDb, 'settings', 'registration_text');
        const docSnap = await getDoc(docRef);

        if (active && docSnap.exists()) {
          const dbData = docSnap.data() as Partial<Record<'ID' | 'EN', Partial<RegisterLocaleText>>>;
          setTextData({
            ID: { ...DEFAULT_TEXT.ID, ...(dbData.ID || {}) },
            EN: { ...DEFAULT_TEXT.EN, ...(dbData.EN || {}) },
          });
        }
      } catch (error) {
        console.error('Gagal menarik teks registrasi dari Firebase:', error);
      }
    };

    fetchRegistrationText();
    return () => {
      active = false;
    };
  }, []);

  const lang = currentLang === 'EN' ? 'EN' : 'ID';
  const t = textData[lang];

  const handleBackToMain = () => {
    if (onBackToMenu) {
      onBackToMenu();
      return;
    }
    window.location.href = '/';
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    setIsSuccess(false);

    if (formData.password !== confirmPassword) {
      setMessage(t.errNotMatch);
      setLoading(false);
      return;
    }

    try {
      const [authInstance, authMod, firestoreDb, firestoreMod] = await Promise.all([
        getAuthInstance(),
        import('firebase/auth'),
        getDb(),
        import('firebase/firestore'),
      ]);

      const userCredential = await authMod.createUserWithEmailAndPassword(
        authInstance,
        formData.email,
        formData.password,
      );
      const user = userCredential.user;

      await authMod.sendEmailVerification(user);

      await firestoreMod.setDoc(firestoreMod.doc(firestoreDb, 'users', user.uid), {
        uid: user.uid,
        nama: formData.nama,
        email: formData.email,
        wa: formData.wa,
        role: 'member',
        status_bayar: 'belum',
        createdAt: new Date().toISOString(),
      });

      setMessage(t.msgSuccess);
      setIsSuccess(true);

      setFormData({ nama: '', email: '', wa: '', password: '' });
      setConfirmPassword('');
    } catch (error: unknown) {
      console.error('Error pendaftaran:', error);
      const errMsg = error instanceof Error ? error.message : 'Terjadi kesalahan saat mendaftar.';
      setMessage(t.msgFail + errMsg);
      setIsSuccess(false);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-800 p-8 rounded-3xl shadow-xl w-full max-w-md border border-slate-200 dark:border-slate-700 mt-10 animate-fade-in-up">
        <div className="flex items-center justify-between mb-6">
          <button
            type="button"
            onClick={handleBackToMain}
            className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white bg-slate-100 dark:bg-slate-900/70 hover:bg-slate-200 dark:hover:bg-slate-700/70 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 transition-colors"
          >
            <ArrowLeft size={14} />
            <span>{t.backMenu}</span>
          </button>
        </div>

        <div className="text-center mb-8">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white">{t.title}</h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-2">{t.sub}</p>
        </div>

        {message && (
          <div
            className={`p-4 rounded-xl mb-6 text-sm font-bold flex items-start gap-2 ${
              isSuccess
                ? 'bg-emerald-100 text-emerald-700 border border-emerald-200'
                : 'bg-red-100 text-red-700 border border-red-200'
            }`}
          >
            <p>{message}</p>
          </div>
        )}

        <form onSubmit={handleRegister} className="space-y-4" autoComplete="off">
          <div className="relative">
            <User className="absolute left-4 top-3.5 text-slate-400" size={18} />
            <input
              type="text"
              name="register_name"
              autoComplete="off"
              required
              placeholder={t.namePlaceholder}
              value={formData.nama}
              onChange={(e) => setFormData({ ...formData, nama: e.target.value })}
              className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl py-3 pl-12 pr-4 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>

          <div className="relative">
            <Mail className="absolute left-4 top-3.5 text-slate-400" size={18} />
            <input
              type="email"
              name="register_email_address"
              autoComplete="off"
              required
              placeholder={t.emailPlaceholder}
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl py-3 pl-12 pr-4 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>

          <div className="relative">
            <Phone className="absolute left-4 top-3.5 text-slate-400" size={18} />
            <input
              type="text"
              name="register_whatsapp"
              autoComplete="off"
              required
              placeholder={t.waPlaceholder}
              value={formData.wa}
              onChange={(e) => setFormData({ ...formData, wa: e.target.value })}
              className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl py-3 pl-12 pr-4 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>

          <div className="relative">
            <Lock className="absolute left-4 top-3.5 text-slate-400" size={18} />
            <input
              type="password"
              name="register_new_password"
              autoComplete="new-password"
              required
              placeholder={t.passPlaceholder}
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl py-3 pl-12 pr-4 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>

          <div className="relative">
            <ShieldCheck className="absolute left-4 top-3.5 text-slate-400" size={18} />
            <input
              type="password"
              name="register_confirm_password"
              autoComplete="new-password"
              required
              placeholder={t.confirmPlaceholder}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl py-3 pl-12 pr-4 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-blue-600 to-emerald-500 text-white font-bold py-4 rounded-xl shadow-lg hover:shadow-emerald-500/40 transition-all flex justify-center items-center gap-2 mt-4 hover:scale-[1.02] active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {loading ? (
              t.btnLoading
            ) : (
              <>
                {t.btnText} <ArrowRight size={18} />
              </>
            )}
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-slate-200 dark:border-slate-700 text-center space-y-3">
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {t.haveAccount}{' '}
            <a href="/login" className="text-blue-600 font-bold hover:underline">
              {t.loginHere}
            </a>
          </p>

          <button
            type="button"
            onClick={handleBackToMain}
            className="inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
          >
            <Home size={14} />
            <span>{t.backMenu}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Register;