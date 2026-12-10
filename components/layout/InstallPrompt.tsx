import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, School, Share, PlusSquare } from 'lucide-react';

interface InstallPromptProps {
  showIOSPrompt: boolean;
  setShowIOSPrompt: (show: boolean) => void;
}

const InstallPrompt = ({ showIOSPrompt, setShowIOSPrompt }: InstallPromptProps) => {
  useEffect(() => {
    if (!showIOSPrompt) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowIOSPrompt(false);
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [showIOSPrompt, setShowIOSPrompt]);

  return (
    <AnimatePresence>
      {showIOSPrompt && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="ios-install-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setShowIOSPrompt(false)}
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-[90] flex items-end sm:items-center justify-center p-4"
        >
          <motion.div
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white border border-slate-200 rounded-3xl w-full max-w-sm p-7 relative shadow-2xl"
          >
            <button
              type="button"
              aria-label="Tutup panduan instalasi"
              onClick={() => setShowIOSPrompt(false)}
              className="absolute top-5 right-5 text-slate-500 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 p-2 rounded-full transition-colors"
            >
              <X size={18} />
            </button>

            <div className="w-14 h-14 bg-teal-50 rounded-2xl flex items-center justify-center text-teal-700 mb-5 border border-teal-100">
              <School size={28} />
            </div>

            <h3 id="ios-install-title" className="font-extrabold text-xl text-slate-900 mb-1.5 tracking-tight">
              Install di iPhone/iPad
            </h3>
            <p className="text-sm text-slate-600 mb-5 leading-relaxed">
              iOS tidak mendukung tombol install otomatis. Ikuti langkah manual berikut:
            </p>

            <ol className="space-y-3 text-sm text-slate-700 font-medium">
              <li className="flex items-center gap-3.5 p-3 bg-slate-50 rounded-xl border border-slate-200/70">
                <div className="w-9 h-9 bg-white rounded-lg flex items-center justify-center text-teal-700 border border-slate-200 shrink-0">
                  <Share size={18} />
                </div>
                <span>
                  1. Tekan tombol <b className="text-slate-900">Share</b> di bawah layar Safari.
                </span>
              </li>
              <li className="flex items-center gap-3.5 p-3 bg-slate-50 rounded-xl border border-slate-200/70">
                <div className="w-9 h-9 bg-white rounded-lg flex items-center justify-center text-slate-700 border border-slate-200 shrink-0">
                  <PlusSquare size={18} />
                </div>
                <span className="flex-1">
                  2. Geser ke bawah dan pilih <b className="text-slate-900">Add to Home Screen</b>.
                </span>
              </li>
              <li className="flex items-center gap-3.5 p-3 bg-slate-50 rounded-xl border border-slate-200/70">
                <div className="w-9 h-9 bg-white rounded-lg flex items-center justify-center text-slate-700 border border-slate-200 shrink-0">
                  <span className="font-bold text-xs uppercase">Add</span>
                </div>
                <span>
                  3. Tekan <b className="text-slate-900">Add</b> di pojok kanan atas.
                </span>
              </li>
            </ol>

            <button
              type="button"
              onClick={() => setShowIOSPrompt(false)}
              className="w-full mt-6 bg-teal-600 hover:bg-teal-700 text-white py-3.5 rounded-xl font-bold shadow-sm transition-colors"
            >
              Mengerti, Tutup
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default InstallPrompt;
