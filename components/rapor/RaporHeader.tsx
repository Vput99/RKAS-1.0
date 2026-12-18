import React from 'react';
import { TrendingUp, CalendarRange } from 'lucide-react';

interface RaporHeaderProps {
  targetYear: string;
  setTargetYear: (year: string) => void;
}

const RaporHeader: React.FC<RaporHeaderProps> = ({ targetYear, setTargetYear }) => {
  return (
    <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 pb-4 border-b border-slate-200/80">
      <div className="space-y-1">
        <div className="flex items-center gap-2.5">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Rapor Pendidikan &amp; PBD
          </h2>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-teal-50 text-teal-700 border border-teal-200/70">
            <TrendingUp size={12} /> Mutu
          </span>
        </div>
        <p className="text-sm text-slate-500">
          Analisis capaian sekolah untuk Perencanaan Berbasis Data (PBD) dan rancangan SNP.
        </p>
      </div>

      <div className="flex items-center">
        <div className="bg-white rounded-lg border border-slate-200 shadow-sm flex items-center overflow-hidden">
          <div className="bg-teal-50 px-3 py-2 border-r border-slate-200 text-teal-700 font-semibold text-xs flex items-center gap-1.5">
            <CalendarRange size={14} />
            Target RKAS
          </div>
          <select
            value={targetYear}
            onChange={(e) => setTargetYear(e.target.value)}
            className="px-3 py-2 text-xs font-semibold text-slate-800 focus:outline-none bg-white"
          >
            <option value="2027">Tahun 2027 (Rapor 2026)</option>
            <option value="2026">Tahun 2026 (Rapor 2025)</option>
          </select>
        </div>
      </div>
    </div>
  );
};

export default RaporHeader;
