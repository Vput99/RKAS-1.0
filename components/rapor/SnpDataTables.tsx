import React from 'react';
import {
  FileSpreadsheet,
  AlertTriangle,
  CalendarRange,
  Wallet,
  ChevronDown,
  ChevronRight,
  Plus,
  Check,
  Loader2,
  TrendingUp,
  TrendingDown,
  Minus,
} from 'lucide-react';
import { SnpAnalysisData, SnpRaporRow } from '../../types';
import { SnpTab, formatSnpRupiah } from './snpExporters';

interface SnpDataTablesProps {
  snpData: SnpAnalysisData;
  activeTab: SnpTab;
  targetYear: string;
  expandedRows: Set<string>;
  addedRkas: Set<number>;
  isAddingAll: boolean;
  onToggleRow: (no: string) => void;
  onAddRkasItem: (index: number) => void;
  onAddAllRkas: () => void;
}

const getDeltaColor = (delta: number) => {
  if (delta > 0) return 'text-emerald-600';
  if (delta < 0) return 'text-rose-600';
  return 'text-slate-400';
};

const getScoreColor = (score: number) => {
  if (score >= 70) return 'bg-emerald-100 text-emerald-700';
  if (score >= 50) return 'bg-amber-100 text-amber-700';
  return 'bg-rose-100 text-rose-700';
};

const SnpDataTables: React.FC<SnpDataTablesProps> = ({
  snpData,
  activeTab,
  targetYear,
  expandedRows,
  addedRkas,
  isAddingAll,
  onToggleRow,
  onAddRkasItem,
  onAddAllRkas,
}) => {
  const yearNum = parseInt(targetYear, 10);

  const renderRaporRow = (row: SnpRaporRow, isChild = false): React.ReactNode => {
    const hasChildren = Boolean(row.children && row.children.length > 0);
    const isExpanded = expandedRows.has(row.no);

    return (
      <React.Fragment key={row.no}>
        <tr
          className={`border-b border-slate-100 transition-colors ${
            isChild ? 'bg-slate-50/40' : 'bg-white hover:bg-teal-50/30'
          }`}
        >
          <td
            className={`px-3 py-2.5 text-xs font-mono font-bold ${
              isChild ? 'pl-8 text-slate-400' : 'text-teal-700'
            }`}
          >
            <div className="flex items-center gap-1">
              {hasChildren && (
                <button
                  type="button"
                  onClick={() => onToggleRow(row.no)}
                  className="p-0.5 hover:bg-slate-200 rounded transition-colors"
                >
                  {isExpanded ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
                </button>
              )}
              {row.no}
            </div>
          </td>
          <td className={`px-3 py-2.5 text-xs ${isChild ? 'text-slate-500' : 'font-semibold text-slate-700'}`}>
            {row.indikator}
          </td>
          <td className="px-3 py-2.5 text-center">
            <span className={`text-xs font-bold px-2 py-0.5 rounded-md ${getScoreColor(row.skorTahunIni)}`}>
              {row.skorTahunIni.toFixed(2)}
            </span>
          </td>
          <td className="px-3 py-2.5 text-center text-xs text-slate-500">{row.skorTahunLalu.toFixed(2)}</td>
          <td className={`px-3 py-2.5 text-center text-xs font-bold ${getDeltaColor(row.delta)}`}>
            <div className="flex items-center justify-center gap-0.5">
              {row.delta > 0 ? <TrendingUp size={10} /> : row.delta < 0 ? <TrendingDown size={10} /> : <Minus size={10} />}
              {row.delta > 0 ? '+' : ''}
              {row.delta.toFixed(2)}
            </div>
          </td>
          <td className="px-3 py-2.5 text-[11px] text-slate-600 max-w-[200px]">{row.pencapaianSkor}</td>
          <td className="px-3 py-2.5 text-[11px] text-slate-500 italic max-w-[180px]">{row.definisiCapaian}</td>
          <td className="px-3 py-2.5">
            {row.keterangan && (
              <span
                className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                  row.delta >= 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                }`}
              >
                {row.keterangan}
              </span>
            )}
          </td>
        </tr>
        {hasChildren && isExpanded && row.children!.map((child) => renderRaporRow(child, true))}
      </React.Fragment>
    );
  };

  if (activeTab === 'rapor') {
    return (
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 overflow-hidden">
        <div className="bg-slate-50 px-6 py-4 border-b border-slate-200/70">
          <h4 className="font-bold text-slate-900 flex items-center gap-2">
            <FileSpreadsheet size={18} className="text-teal-700" />
            Analisis Rapor Pendidikan Tahun {yearNum - 1}
          </h4>
          <p className="text-xs text-slate-500 mt-0.5">
            Format tabel berdasarkan Standar Nasional Pendidikan (SNP)
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-800 text-white">
                <th className="px-3 py-3 text-[10px] font-bold uppercase tracking-wider w-[70px]">No</th>
                <th className="px-3 py-3 text-[10px] font-bold uppercase tracking-wider min-w-[200px]">Indikator</th>
                <th className="px-3 py-3 text-[10px] font-bold uppercase tracking-wider text-center w-[90px]">
                  Skor {yearNum - 1}
                </th>
                <th className="px-3 py-3 text-[10px] font-bold uppercase tracking-wider text-center w-[90px]">
                  Skor {yearNum - 2}
                </th>
                <th className="px-3 py-3 text-[10px] font-bold uppercase tracking-wider text-center w-[80px]">Delta</th>
                <th className="px-3 py-3 text-[10px] font-bold uppercase tracking-wider">Pencapaian Skor</th>
                <th className="px-3 py-3 text-[10px] font-bold uppercase tracking-wider">Definisi Capaian</th>
                <th className="px-3 py-3 text-[10px] font-bold uppercase tracking-wider w-[100px]">Keterangan</th>
              </tr>
            </thead>
            <tbody>{snpData.rapor.map((row) => renderRaporRow(row))}</tbody>
          </table>
        </div>
      </div>
    );
  }

  if (activeTab === 'prioritas') {
    return (
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 overflow-hidden">
        <div className="bg-rose-50/50 px-6 py-4 border-b border-slate-200/70">
          <h4 className="font-bold text-slate-900 flex items-center gap-2">
            <AlertTriangle size={18} className="text-rose-600" />
            Identifikasi Prioritas Masalah
          </h4>
          <p className="text-xs text-slate-500 mt-0.5">
            Menilai tingkat prioritas dan urgensi permasalahan (bobot 1-3, angka 3 paling mendesak) beserta analisis alasannya.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-rose-800 text-white">
                <th rowSpan={2} className="px-3 py-3 text-[10px] font-bold uppercase tracking-wider text-center w-[50px] border-r border-rose-700">
                  No
                </th>
                <th rowSpan={2} className="px-3 py-3 text-[10px] font-bold uppercase tracking-wider min-w-[120px] border-r border-rose-700">
                  SNP
                </th>
                <th colSpan={2} className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-center border-b border-r border-rose-700">
                  Indikator
                </th>
                <th colSpan={3} className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-center border-b border-r border-rose-700">
                  Analisa Skala Prioritas
                </th>
                <th rowSpan={2} className="px-3 py-3 text-[10px] font-bold uppercase tracking-wider min-w-[200px]">
                  Alasan Pemilihan &amp; Pembobotan
                </th>
              </tr>
              <tr className="bg-rose-800 text-white">
                <th className="px-3 py-1.5 text-[9px] font-bold uppercase tracking-wider border-r border-rose-700">
                  Identifikasi (Level 1)
                </th>
                <th className="px-3 py-1.5 text-[9px] font-bold uppercase tracking-wider border-r border-rose-700">
                  Akar Masalah (Level 2)
                </th>
                <th className="px-3 py-1.5 text-[9px] font-bold uppercase tracking-wider text-center border-r border-rose-700">
                  Tingkat Prioritas
                </th>
                <th className="px-3 py-1.5 text-[9px] font-bold uppercase tracking-wider text-center border-r border-rose-700">
                  Tingkat Urgensi
                </th>
                <th className="px-3 py-1.5 text-[9px] font-bold uppercase tracking-wider text-center border-r border-rose-700">
                  Jumlah
                </th>
              </tr>
            </thead>
            <tbody>
              {snpData.prioritas.map((row) => (
                <tr key={row.no} className="border-b border-slate-100 hover:bg-rose-50/30 transition-colors">
                  <td className="px-3 py-3 text-xs font-bold text-slate-500 text-center border-r border-slate-100">
                    {row.no}
                  </td>
                  <td className="px-3 py-3 text-xs font-semibold text-slate-700 border-r border-slate-100">
                    {row.snp}
                  </td>
                  <td className="px-3 py-3 border-r border-slate-100">
                    <div className="flex flex-col gap-1">
                      <span className="text-[10px] font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded w-fit">
                        {row.indikatorId}
                      </span>
                      <span className="text-xs font-medium text-slate-800 leading-tight">{row.indikatorLabel}</span>
                    </div>
                  </td>
                  <td className="px-3 py-3 border-r border-slate-100">
                    <div className="flex flex-col gap-1">
                      <span className="text-[10px] font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded w-fit">
                        {row.akarMasalahId}
                      </span>
                      <span className="text-xs text-slate-600 font-medium leading-tight">{row.akarMasalahLabel}</span>
                    </div>
                  </td>
                  <td className="px-3 py-3 text-center text-xs font-bold border-r border-slate-100">
                    <span
                      className={`inline-block w-6 h-6 leading-6 rounded-full text-center font-bold ${
                        row.tingkatPrioritas === 3
                          ? 'bg-rose-100 text-rose-700'
                          : row.tingkatPrioritas === 2
                            ? 'bg-amber-100 text-amber-700'
                            : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {row.tingkatPrioritas}
                    </span>
                  </td>
                  <td className="px-3 py-3 text-center text-xs font-bold border-r border-slate-100">
                    <span
                      className={`inline-block w-6 h-6 leading-6 rounded-full text-center font-bold ${
                        row.tingkatUrgensi === 3
                          ? 'bg-rose-100 text-rose-700'
                          : row.tingkatUrgensi === 2
                            ? 'bg-amber-100 text-amber-700'
                            : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {row.tingkatUrgensi}
                    </span>
                  </td>
                  <td className="px-3 py-3 text-center text-xs font-bold border-r border-slate-100">
                    <span
                      className={`px-2 py-1 rounded-lg text-xs ${
                        row.jumlah >= 5
                          ? 'bg-rose-600 text-white'
                          : row.jumlah >= 3
                            ? 'bg-amber-500 text-white'
                            : 'bg-slate-400 text-white'
                      }`}
                    >
                      {row.jumlah}
                    </span>
                  </td>
                  <td className="px-3 py-3 text-xs text-slate-600 leading-relaxed font-medium">{row.alasan}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (activeTab === 'rkt') {
    return (
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 overflow-hidden">
        <div className="bg-teal-50/50 px-6 py-4 border-b border-slate-200/70">
          <h4 className="font-bold text-slate-900 flex items-center gap-2">
            <CalendarRange size={18} className="text-teal-700" />
            Rencana Kerja Tahunan (RKT) {targetYear}
          </h4>
          <p className="text-xs text-slate-500 mt-0.5">
            Rencana kerja tindak lanjut (Benahi) dan analisis kebutuhan anggaran berdasarkan prioritas masalah.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-teal-800 text-white text-xs">
                <th className="px-3 py-3 text-[10px] font-bold uppercase tracking-wider text-center w-[50px] border-r border-teal-700">
                  No
                </th>
                <th className="px-3 py-3 text-[10px] font-bold uppercase tracking-wider min-w-[120px] border-r border-teal-700">
                  Nama SNP
                </th>
                <th className="px-3 py-3 text-[10px] font-bold uppercase tracking-wider min-w-[140px] border-r border-teal-700">
                  Identifikasi
                </th>
                <th className="px-3 py-3 text-[10px] font-bold uppercase tracking-wider min-w-[140px] border-r border-teal-700">
                  Akar Masalah
                </th>
                <th className="px-3 py-3 text-[10px] font-bold uppercase tracking-wider min-w-[180px] border-r border-teal-700">
                  Kegiatan Benahi (Rapor Pendidikan)
                </th>
                <th className="px-3 py-3 text-[10px] font-bold uppercase tracking-wider min-w-[200px] border-r border-teal-700">
                  Penjelasan Implementasi Kegiatan
                </th>
                <th className="px-3 py-3 text-[10px] font-bold uppercase tracking-wider text-center min-w-[100px] border-r border-teal-700">
                  Butuh Biaya?
                </th>
                <th className="px-3 py-3 text-[10px] font-bold uppercase tracking-wider text-center w-[90px] border-r border-teal-700">
                  Kode ARKAS
                </th>
                <th className="px-3 py-3 text-[10px] font-bold uppercase tracking-wider min-w-[160px]">
                  Kegiatan ARKAS/Non ARKAS
                </th>
              </tr>
            </thead>
            <tbody>
              {snpData.rkt.map((row) => (
                <tr key={row.no} className="border-b border-slate-100 hover:bg-teal-50/30 transition-colors">
                  <td className="px-3 py-3 text-xs font-bold text-slate-500 text-center border-r border-slate-100">
                    {row.no}
                  </td>
                  <td className="px-3 py-3 text-xs font-semibold text-slate-700 border-r border-slate-100">
                    {row.snp}
                  </td>
                  <td className="px-3 py-3 border-r border-slate-100">
                    <div className="flex flex-col gap-1">
                      <span className="text-[10px] font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded w-fit">
                        {row.indikatorId}
                      </span>
                      <span className="text-xs font-medium text-slate-800 leading-tight">{row.indikatorLabel}</span>
                    </div>
                  </td>
                  <td className="px-3 py-3 border-r border-slate-100">
                    <div className="flex flex-col gap-1">
                      <span className="text-[10px] font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded w-fit">
                        {row.akarMasalahId}
                      </span>
                      <span className="text-xs text-slate-600 font-medium leading-tight">{row.akarMasalahLabel}</span>
                    </div>
                  </td>
                  <td className="px-3 py-3 text-xs text-slate-700 font-medium border-r border-slate-100 leading-relaxed">
                    {row.kegiatanBenahi}
                  </td>
                  <td className="px-3 py-3 text-xs text-slate-600 border-r border-slate-100 leading-relaxed">
                    {row.penjelasanImplementasi}
                  </td>
                  <td className="px-3 py-3 text-center border-r border-slate-100">
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                        row.butuhBiaya
                          ? 'bg-emerald-100 text-emerald-700 border border-emerald-200'
                          : 'bg-slate-100 text-slate-500 border border-slate-200'
                      }`}
                    >
                      {row.butuhBiaya ? 'Ya' : 'Tidak'}
                    </span>
                  </td>
                  <td className="px-3 py-3 text-center text-xs font-mono font-bold text-slate-600 border-r border-slate-100">
                    {row.kodeArkas || '-'}
                  </td>
                  <td className="px-3 py-3 text-xs text-slate-700 font-medium">
                    <div className="flex flex-col gap-1">
                      <span>{row.kegiatanArkas || row.kegiatanBenahi}</span>
                      {row.butuhBiaya && row.estimasiBiaya > 0 && (
                        <span className="text-[10px] text-teal-700 font-bold">
                          Est: {formatSnpRupiah(row.estimasiBiaya)}
                        </span>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              <tr className="bg-teal-50 font-bold">
                <td
                  colSpan={8}
                  className="px-3 py-3.5 text-xs text-teal-900 text-right uppercase tracking-wider border-r border-teal-100"
                >
                  Total Estimasi Kegiatan Berbiaya
                </td>
                <td className="px-3 py-3.5 text-sm text-teal-900 font-extrabold">
                  {formatSnpRupiah(snpData.rkt.reduce((s, r) => s + r.estimasiBiaya, 0))}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 overflow-hidden">
        <div className="bg-slate-50 px-6 py-4 border-b border-slate-200/70 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h4 className="font-bold text-slate-900 flex items-center gap-2">
              <Wallet size={18} className="text-teal-700" />
              Rancangan ARKAS (RKAS) {targetYear}
            </h4>
            <p className="text-xs text-slate-500 mt-0.5">
              Rancangan lembar kerja anggaran sekolah berbiaya terintegrasi dengan ARKAS
            </p>
          </div>
          <button
            type="button"
            onClick={onAddAllRkas}
            disabled={isAddingAll}
            className="bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition shadow-sm disabled:opacity-50"
          >
            {isAddingAll ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />}
            Terapkan Semua ke RKAS
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-800 text-white font-bold uppercase tracking-wider text-[10px]">
                <th className="px-2 py-3 text-center w-[50px] border-r border-slate-700">No</th>
                <th className="px-2 py-3 min-w-[120px] border-r border-slate-700">Nama SNP</th>
                <th className="px-2 py-3 min-w-[150px] border-r border-slate-700">Kegiatan Benahi</th>
                <th className="px-2 py-3 min-w-[150px] border-r border-slate-700">Penjelasan Implementasi</th>
                <th className="px-2 py-3 text-center w-[90px] border-r border-slate-700">Kode ARKAS</th>
                <th className="px-2 py-3 min-w-[140px] border-r border-slate-700">Kegiatan ARKAS</th>
                <th className="px-2 py-3 text-center w-[90px] border-r border-slate-700">Bulan</th>
                <th className="px-2 py-3 min-w-[150px] border-r border-slate-700">Uraian Kegiatan ARKAS</th>
                <th className="px-2 py-3 text-center w-[60px] border-r border-slate-700">Vol</th>
                <th className="px-2 py-3 w-[60px] border-r border-slate-700">Satuan</th>
                <th className="px-2 py-3 text-right w-[100px] border-r border-slate-700">Harga Satuan</th>
                <th className="px-2 py-3 text-right w-[110px] border-r border-slate-700">Total</th>
                <th className="px-2 py-3 w-[80px] border-r border-slate-700">Sumber</th>
                <th className="px-2 py-3 text-center w-[100px]">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {snpData.rkas.map((rkas, rkasIdx) => {
                const isBudgeted = addedRkas.has(rkasIdx);
                const rowCount = rkas.items.length || 1;

                return rkas.items.map((item, itemIdx) => {
                  const isFirst = itemIdx === 0;
                  return (
                    <tr
                      key={`${rkasIdx}-${itemIdx}`}
                      className={`border-b border-slate-100 hover:bg-teal-50/20 transition-colors ${
                        isBudgeted ? 'bg-emerald-50/20' : ''
                      }`}
                    >
                      {isFirst && (
                        <>
                          <td rowSpan={rowCount} className="px-2 py-3 text-center font-bold border-r border-slate-200 align-top">
                            {rkas.no}
                          </td>
                          <td rowSpan={rowCount} className="px-2 py-3 font-semibold text-slate-700 border-r border-slate-200 align-top">
                            {rkas.snp}
                          </td>
                          <td rowSpan={rowCount} className="px-2 py-3 text-slate-600 border-r border-slate-200 align-top leading-relaxed">
                            {rkas.kegiatanBenahi}
                          </td>
                          <td rowSpan={rowCount} className="px-2 py-3 text-slate-500 border-r border-slate-200 align-top leading-relaxed">
                            {rkas.penjelasanImplementasi}
                          </td>
                          <td rowSpan={rowCount} className="px-2 py-3 text-center font-mono font-bold text-slate-600 border-r border-slate-200 align-top">
                            {rkas.kodeArkas}
                          </td>
                          <td rowSpan={rowCount} className="px-2 py-3 font-semibold text-slate-700 border-r border-slate-200 align-top">
                            {rkas.kegiatanArkas}
                          </td>
                        </>
                      )}
                      <td className="px-2 py-3 text-center font-medium text-slate-600 border-r border-slate-200">
                        {item.bulan}
                      </td>
                      <td className="px-2 py-3 text-slate-700 font-medium border-r border-slate-200">{item.uraian}</td>
                      <td className="px-2 py-3 text-center text-slate-600 border-r border-slate-200">{item.volume}</td>
                      <td className="px-2 py-3 text-slate-500 border-r border-slate-200">{item.satuan}</td>
                      <td className="px-2 py-3 text-right text-slate-600 border-r border-slate-200">
                        {formatSnpRupiah(item.hargaSatuan)}
                      </td>
                      <td className="px-2 py-3 text-right font-bold text-slate-700 border-r border-slate-200">
                        {formatSnpRupiah(item.jumlah)}
                      </td>
                      <td className="px-2 py-3 border-r border-slate-200">
                        <span className="text-[10px] font-bold bg-teal-50 text-teal-700 px-1.5 py-0.5 rounded uppercase">
                          {item.sumberAnggaran}
                        </span>
                      </td>
                      {isFirst && (
                        <td rowSpan={rowCount} className="px-2 py-3 text-center align-middle">
                          <button
                            type="button"
                            onClick={() => onAddRkasItem(rkasIdx)}
                            disabled={isBudgeted}
                            className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 mx-auto transition ${
                              isBudgeted
                                ? 'bg-emerald-100 text-emerald-700 cursor-not-allowed'
                                : 'bg-teal-600 hover:bg-teal-700 text-white shadow-sm'
                            }`}
                          >
                            {isBudgeted ? <Check size={10} /> : <Plus size={10} />}
                            {isBudgeted ? 'Tersimpan' : 'Masukkan'}
                          </button>
                        </td>
                      )}
                    </tr>
                  );
                });
              })}
              <tr className="bg-teal-50 font-bold">
                <td
                  colSpan={11}
                  className="px-3 py-3.5 text-xs text-teal-900 text-right uppercase tracking-wider border-r border-teal-100"
                >
                  Grand Total Anggaran RKAS
                </td>
                <td colSpan={3} className="px-3 py-3.5 text-sm text-teal-900 font-extrabold">
                  {formatSnpRupiah(snpData.rkas.reduce((s, r) => s + r.totalBiaya, 0))}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default SnpDataTables;
