import { motion } from 'framer-motion';

const LoadingScreen = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.25 }}
        className="bg-white px-8 py-7 rounded-2xl shadow-lg border border-slate-200/80 flex flex-col items-center gap-4"
      >
        <div className="w-12 h-12 border-[3px] border-teal-100 border-t-teal-600 rounded-full animate-spin" />
        <p className="text-slate-700 font-bold text-sm">Memuat RKAS Pintar...</p>
      </motion.div>
    </div>
  );
};

export default LoadingScreen;
