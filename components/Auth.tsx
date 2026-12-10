import React, { useState } from 'react';
import { supabase } from '../lib/supabase';
import { Lock, Mail, Loader2, UserPlus, LogIn, Building2, AlertCircle } from 'lucide-react';
import { saveSchoolProfile } from '../lib/db';
import { motion, AnimatePresence } from 'framer-motion';
import LogoRKAS from './LogoRKAS';

interface AuthProps {
  onLoginSuccess: () => void;
}

const Auth: React.FC<AuthProps> = ({ onLoginSuccess }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [schoolName, setSchoolName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (!supabase) {
      setTimeout(() => {
        onLoginSuccess();
        setLoading(false);
      }, 1000);
      return;
    }

    try {
      if (isLogin) {
        const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
        if (signInError) throw signInError;
        window.location.reload();
      } else {
        if (!schoolName.trim()) throw new Error('Nama Sekolah wajib diisi.');
        const { data: authData, error: authError } = await supabase.auth.signUp({ email, password });
        if (authError) throw authError;

        if (authData.user) {
          const initialProfile = {
            name: schoolName,
            npsn: '',
            address: '',
            headmaster: '',
            headmasterNip: '',
            treasurer: '',
            treasurerNip: '',
            fiscalYear: '2026',
            studentCount: 0,
            budgetCeiling: 0,
          };
          const { data: sessionData } = await supabase.auth.getSession();
          if (sessionData.session) await saveSchoolProfile(initialProfile);
        }
        alert('Registrasi Sekolah Berhasil! Anda akan otomatis login.');
        window.location.reload();
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Terjadi kesalahan';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-slate-50 selection:bg-teal-200">
      {/* Left Side: Brand Panel */}
      <div className="hidden lg:flex relative bg-slate-900 overflow-hidden items-center justify-center p-12">
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 20% 20%, rgba(20, 184, 166, 0.25), transparent 55%), radial-gradient(circle at 80% 80%, rgba(14, 165, 233, 0.2), transparent 50%), #0f172a',
          }}
        />

        <div className="relative z-10 max-w-md text-center">
          <div className="w-24 h-24 bg-slate-800/80 rounded-3xl flex items-center justify-center mb-8 mx-auto border border-slate-700/80 shadow-xl">
            <LogoRKAS className="w-20 h-20" />
          </div>

          <h2 className="text-4xl font-extrabold text-white mb-5 tracking-tight leading-tight">
            Digitalisasi <br />
            <span className="text-teal-400">RKAS Pintar</span>
          </h2>

          <p className="text-slate-300 text-base leading-relaxed mb-10">
            Sistem pengelolaan anggaran sekolah, pencatatan SPJ, BKU, dan administrasi BOSP yang terintegrasi untuk bendahara dan kepala sekolah.
          </p>

          <div className="grid grid-cols-3 gap-4 pt-8 border-t border-slate-800">
            <div>
              <p className="text-white font-bold text-lg">Multi-Sekolah</p>
              <p className="text-teal-300/80 text-xs mt-1">Data terisolasi</p>
            </div>
            <div>
              <p className="text-white font-bold text-lg">Cloud Sync</p>
              <p className="text-teal-300/80 text-xs mt-1">Cadangan otomatis</p>
            </div>
            <div>
              <p className="text-white font-bold text-lg">Siap Cetak</p>
              <p className="text-teal-300/80 text-xs mt-1">PDF &amp; Excel</p>
            </div>
          </div>
        </div>
      </div>

      {/* Right Side: Auth Form */}
      <div className="flex items-center justify-center p-6 md:p-12 lg:p-16">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="w-full max-w-md"
        >
          <div className="lg:hidden text-center mb-8">
            <div className="w-16 h-16 bg-slate-900 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-md border border-slate-700/60">
              <LogoRKAS className="w-14 h-14" />
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">RKAS Pintar SD</h1>
          </div>

          <div className="bg-white p-7 md:p-9 rounded-3xl shadow-lg shadow-slate-900/5 border border-slate-200/80">
            <div className="mb-8 text-center">
              <h2 className="text-2xl font-extrabold text-slate-900 mb-2 tracking-tight">
                {isLogin ? 'Selamat Datang' : 'Daftarkan Sekolah'}
              </h2>
              <p className="text-sm text-slate-600">
                {isLogin
                  ? 'Masuk untuk mengelola anggaran dan SPJ sekolah.'
                  : 'Buat akun sekolah untuk mulai menggunakan RKAS Pintar.'}
              </p>
            </div>

            <AnimatePresence mode="popLayout">
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="bg-rose-50 text-rose-700 text-sm font-semibold p-3.5 rounded-xl mb-5 flex items-center gap-2.5 border border-rose-200"
                >
                  <AlertCircle size={18} className="shrink-0" />
                  <span className="flex-1">{error}</span>
                </motion.div>
              )}
            </AnimatePresence>

            <form onSubmit={handleAuth} className="space-y-4">
              <AnimatePresence mode="popLayout">
                {!isLogin && (
                  <motion.div
                    initial={{ opacity: 0, height: 0, overflow: 'hidden' }}
                    animate={{ opacity: 1, height: 'auto', overflow: 'visible' }}
                    exit={{ opacity: 0, height: 0, overflow: 'hidden' }}
                  >
                    <label
                      htmlFor="auth-school-name"
                      className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5"
                    >
                      Nama Sekolah
                    </label>
                    <div className="relative group">
                      <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-teal-600 transition-colors">
                        <Building2 size={18} />
                      </div>
                      <input
                        id="auth-school-name"
                        type="text"
                        required={!isLogin}
                        value={schoolName}
                        onChange={(e) => setSchoolName(e.target.value)}
                        className="w-full pl-11 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 outline-none transition-all font-semibold text-slate-800"
                        placeholder="Contoh: SD NEGERI 1 MAWAR"
                      />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div>
                <label
                  htmlFor="auth-email"
                  className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5"
                >
                  Email Sekolah
                </label>
                <div className="relative group">
                  <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-teal-600 transition-colors">
                    <Mail size={18} />
                  </div>
                  <input
                    id="auth-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-11 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 outline-none transition-all font-semibold text-slate-800"
                    placeholder="sekolah@dikbud.id"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="auth-password"
                  className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5"
                >
                  Password
                </label>
                <div className="relative group">
                  <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-teal-600 transition-colors">
                    <Lock size={18} />
                  </div>
                  <input
                    id="auth-password"
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-11 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 outline-none transition-all font-semibold text-slate-800"
                    placeholder="••••••••"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-teal-600 hover:bg-teal-700 active:scale-[0.99] text-white font-bold py-3.5 rounded-xl transition-all shadow-md shadow-teal-600/20 flex items-center justify-center gap-2.5 mt-6 disabled:opacity-70 disabled:pointer-events-none"
              >
                {loading ? (
                  <>
                    <Loader2 className="animate-spin" size={18} /> Memproses...
                  </>
                ) : (
                  <>
                    <span>{isLogin ? 'Masuk ke Dashboard' : 'Buat Akun Sekolah'}</span>
                    {isLogin ? <LogIn size={18} /> : <UserPlus size={18} />}
                  </>
                )}
              </button>
            </form>

            <div className="mt-6 pt-6 border-t border-slate-100 flex flex-col items-center">
              <p className="text-slate-600 text-sm">
                {isLogin ? 'Sekolah belum terdaftar?' : 'Sudah punya akun sekolah?'}
              </p>
              <button
                type="button"
                onClick={() => {
                  setIsLogin(!isLogin);
                  setError('');
                }}
                className="mt-2 text-teal-700 font-bold hover:text-teal-800 transition-colors px-4 py-2 bg-teal-50 rounded-xl hover:bg-teal-100 text-sm"
              >
                {isLogin ? 'Registrasi Sekarang' : 'Masuk di Sini'}
              </button>
            </div>
          </div>

          <p className="mt-8 text-center text-[11px] text-slate-500 font-semibold">
            RKAS Pintar SD &middot; Manajemen Keuangan Sekolah
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export default Auth;
