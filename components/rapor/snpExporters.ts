import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { SchoolProfile, SnpAnalysisData, SnpRaporRow } from '../../types';
import { generatePDFHeader, generateSignatures, defaultTableStyles } from '../../lib/pdfUtils';

export type SnpTab = 'rapor' | 'prioritas' | 'rkt' | 'rkas';

export const formatSnpRupiah = (num: number): string =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(num);

const flattenRaporRows = (
  rows: SnpRaporRow[],
  formatter: (row: SnpRaporRow, isChild: boolean) => any[],
  isChild = false,
  acc: any[][] = []
): any[][] => {
  rows.forEach((row) => {
    acc.push(formatter(row, isChild));
    if (row.children && row.children.length > 0) {
      flattenRaporRows(row.children, formatter, true, acc);
    }
  });
  return acc;
};

export const exportSnpPDF = (
  snpData: SnpAnalysisData,
  activeTab: SnpTab,
  targetYear: string,
  profile: SchoolProfile | null
) => {
  const doc = new jsPDF('l', 'mm', 'a4');
  const yearNum = parseInt(targetYear, 10);
  let title = '';
  let headers: any[][] = [];
  let body: any[][] = [];
  let columnStyles: any = {};

  if (activeTab === 'rapor') {
    title = `Analisis Rapor Pendidikan Tahun ${yearNum - 1}`;
    headers = [
      [
        { content: 'No', styles: { halign: 'center' } },
        { content: 'Indikator', styles: { halign: 'left' } },
        { content: `Skor ${yearNum - 1}`, styles: { halign: 'center' } },
        { content: `Skor ${yearNum - 2}`, styles: { halign: 'center' } },
        { content: 'Delta', styles: { halign: 'center' } },
        { content: 'Pencapaian Skor', styles: { halign: 'left' } },
        { content: 'Definisi Capaian', styles: { halign: 'left' } },
        { content: 'Keterangan', styles: { halign: 'center' } },
      ],
    ];

    body = flattenRaporRows(snpData.rapor, (row, isChild) => [
      row.no,
      isChild ? `  ${row.indikator}` : row.indikator,
      row.skorTahunIni.toFixed(2),
      row.skorTahunLalu.toFixed(2),
      (row.delta > 0 ? '+' : '') + row.delta.toFixed(2),
      row.pencapaianSkor,
      row.definisiCapaian,
      row.keterangan || '-',
    ]);
  } else if (activeTab === 'prioritas') {
    title = `Identifikasi Prioritas Masalah Tahun ${targetYear}`;
    headers = [
      [
        { content: 'No', rowSpan: 2, styles: { halign: 'center', valign: 'middle' } },
        { content: 'SNP', rowSpan: 2, styles: { halign: 'center', valign: 'middle' } },
        { content: 'Indikator', colSpan: 2, styles: { halign: 'center', valign: 'middle' } },
        { content: 'Analisa Skala Prioritas', colSpan: 3, styles: { halign: 'center', valign: 'middle' } },
        { content: 'Alasan Pemilihan & Pembobotan', rowSpan: 2, styles: { halign: 'left', valign: 'middle' } },
      ],
      [
        { content: 'Identifikasi (Level 1)', styles: { halign: 'left' } },
        { content: 'Akar Masalah (Level 2)', styles: { halign: 'left' } },
        { content: 'Tingkat Prioritas', styles: { halign: 'center' } },
        { content: 'Tingkat Urgensi', styles: { halign: 'center' } },
        { content: 'Jumlah', styles: { halign: 'center' } },
      ],
    ];
    body = snpData.prioritas.map((row) => [
      row.no,
      row.snp,
      `[${row.indikatorId}] ${row.indikatorLabel}`,
      `[${row.akarMasalahId}] ${row.akarMasalahLabel}`,
      row.tingkatPrioritas.toString(),
      row.tingkatUrgensi.toString(),
      row.jumlah.toString(),
      row.alasan,
    ]);
    columnStyles = {
      0: { cellWidth: 10, halign: 'center' },
      1: { cellWidth: 25 },
      2: { cellWidth: 40 },
      3: { cellWidth: 40 },
      4: { cellWidth: 20, halign: 'center' },
      5: { cellWidth: 20, halign: 'center' },
      6: { cellWidth: 15, halign: 'center' },
      7: { cellWidth: 'auto' },
    };
  } else if (activeTab === 'rkt') {
    title = `Rencana Kerja Tahunan (RKT) Tahun ${targetYear}`;
    headers = [
      [
        'No',
        'Nama SNP',
        'Identifikasi',
        'Akar Masalah',
        'Kegiatan Benahi',
        'Penjelasan Implementasi',
        'Butuh Biaya?',
        'Kode ARKAS',
        'Kegiatan ARKAS/Non ARKAS',
        'Estimasi Biaya',
      ],
    ];
    body = snpData.rkt.map((row) => [
      row.no,
      row.snp,
      `[${row.indikatorId}] ${row.indikatorLabel}`,
      `[${row.akarMasalahId}] ${row.akarMasalahLabel}`,
      row.kegiatanBenahi,
      row.penjelasanImplementasi,
      row.butuhBiaya ? 'Ya' : 'Tidak',
      row.kodeArkas || '-',
      row.kegiatanArkas || row.kegiatanBenahi,
      formatSnpRupiah(row.estimasiBiaya),
    ]);
    const totalRkt = snpData.rkt.reduce((sum, r) => sum + r.estimasiBiaya, 0);
    body.push([
      {
        content: 'TOTAL ESTIMASI BIAYA',
        colSpan: 9,
        styles: { halign: 'right', fontStyle: 'bold', fillColor: [240, 240, 240] },
      },
      {
        content: formatSnpRupiah(totalRkt),
        styles: { halign: 'right', fontStyle: 'bold', fillColor: [240, 240, 240] },
      },
    ]);
    columnStyles = {
      0: { cellWidth: 8, halign: 'center' },
      1: { cellWidth: 22 },
      2: { cellWidth: 30 },
      3: { cellWidth: 30 },
      4: { cellWidth: 35 },
      5: { cellWidth: 'auto' },
      6: { cellWidth: 12, halign: 'center' },
      7: { cellWidth: 18, halign: 'center' },
      8: { cellWidth: 35 },
      9: { cellWidth: 22, halign: 'right' },
    };
  } else if (activeTab === 'rkas') {
    title = `Rancangan ARKAS (RKAS) Tahun ${targetYear}`;
    headers = [
      [
        'No',
        'Nama SNP',
        'Kegiatan Benahi',
        'Penjelasan Implementasi',
        'Kode ARKAS',
        'Kegiatan ARKAS',
        'Bulan',
        'Uraian Kegiatan',
        'Vol',
        'Satuan',
        'Harga Satuan',
        'Total',
        'Sumber',
      ],
    ];

    const rkasRows: any[] = [];
    snpData.rkas.forEach((r) => {
      r.items.forEach((item, idx) => {
        rkasRows.push([
          idx === 0 ? r.no : '',
          idx === 0 ? r.snp : '',
          idx === 0 ? r.kegiatanBenahi : '',
          idx === 0 ? r.penjelasanImplementasi : '',
          idx === 0 ? r.kodeArkas : '',
          idx === 0 ? r.kegiatanArkas : '',
          item.bulan,
          item.uraian,
          item.volume,
          item.satuan,
          formatSnpRupiah(item.hargaSatuan),
          formatSnpRupiah(item.jumlah),
          item.sumberAnggaran,
        ]);
      });
    });
    body = rkasRows;

    const totalRkas = snpData.rkas.reduce((sum, r) => sum + r.totalBiaya, 0);
    body.push([
      {
        content: 'GRAND TOTAL ANGGARAN RKAS',
        colSpan: 11,
        styles: { halign: 'right', fontStyle: 'bold', fillColor: [240, 240, 240] },
      },
      {
        content: formatSnpRupiah(totalRkas),
        colSpan: 2,
        styles: { halign: 'right', fontStyle: 'bold', fillColor: [240, 240, 240] },
      },
    ]);
    columnStyles = {
      0: { cellWidth: 8, halign: 'center' },
      1: { cellWidth: 20 },
      2: { cellWidth: 25 },
      3: { cellWidth: 'auto' },
      4: { cellWidth: 16, halign: 'center' },
      5: { cellWidth: 35 },
      6: { cellWidth: 14 },
      7: { cellWidth: 30 },
      8: { cellWidth: 8, halign: 'center' },
      9: { cellWidth: 12, halign: 'center' },
      10: { cellWidth: 20, halign: 'right' },
      11: { cellWidth: 22, halign: 'right' },
      12: { cellWidth: 12, halign: 'center' },
    };
  }

  const startY = generatePDFHeader(doc, profile, title);
  autoTable(doc, {
    ...defaultTableStyles,
    startY,
    head: headers,
    body,
    columnStyles,
    styles: { fontSize: 7, cellPadding: 2, overflow: 'linebreak' },
    headStyles: { fillColor: [13, 148, 136], halign: 'center', valign: 'middle' },
  });

  const finalY = (doc as any).lastAutoTable.finalY || startY + 50;
  generateSignatures(doc, profile, finalY + 15);
  doc.save(`${title.replace(/ /g, '_')}.pdf`);
};

export const exportSnpExcel = (
  snpData: SnpAnalysisData,
  activeTab: SnpTab,
  targetYear: string,
  profile: SchoolProfile | null
) => {
  const yearNum = parseInt(targetYear, 10);
  let title = '';
  let sheetData: any[][] = [];
  const fileName = `${profile?.name || 'SD'}_Analisa_SNP_${activeTab}_${targetYear}.xlsx`;

  if (activeTab === 'rapor') {
    title = `Analisis Rapor Pendidikan Tahun ${yearNum - 1}`;
    sheetData = [
      [title],
      [profile?.name || ''],
      [`Tahun Anggaran ${targetYear}`],
      [],
      ['No', 'Indikator', `Skor ${yearNum - 1}`, `Skor ${yearNum - 2}`, 'Delta', 'Pencapaian Skor', 'Definisi Capaian', 'Keterangan'],
      ...flattenRaporRows(snpData.rapor, (row, isChild) => [
        row.no,
        isChild ? `  ${row.indikator}` : row.indikator,
        row.skorTahunIni,
        row.skorTahunLalu,
        row.delta,
        row.pencapaianSkor,
        row.definisiCapaian,
        row.keterangan || '',
      ]),
    ];
  } else if (activeTab === 'prioritas') {
    title = `Identifikasi Prioritas Masalah Tahun ${targetYear}`;
    sheetData = [
      [title],
      [profile?.name || ''],
      [],
      [
        'No',
        'SNP',
        'Identifikasi (Level 1) Kode',
        'Identifikasi (Level 1) Label',
        'Akar Masalah (Level 2) Kode',
        'Akar Masalah (Level 2) Label',
        'Tingkat Prioritas',
        'Tingkat Urgensi',
        'Jumlah',
        'Alasan Pemilihan & Pembobotan',
      ],
      ...snpData.prioritas.map((row) => [
        row.no,
        row.snp,
        row.indikatorId,
        row.indikatorLabel,
        row.akarMasalahId,
        row.akarMasalahLabel,
        row.tingkatPrioritas,
        row.tingkatUrgensi,
        row.jumlah,
        row.alasan,
      ]),
    ];
  } else if (activeTab === 'rkt') {
    title = `Rencana Kerja Tahunan (RKT) Tahun ${targetYear}`;
    sheetData = [
      [title],
      [profile?.name || ''],
      [],
      [
        'No',
        'Nama SNP',
        'Identifikasi Kode',
        'Identifikasi Label',
        'Akar Masalah Kode',
        'Akar Masalah Label',
        'Kegiatan Benahi',
        'Penjelasan Implementasi',
        'Butuh Biaya?',
        'Kode ARKAS',
        'Kegiatan ARKAS/Non ARKAS',
        'Estimasi Biaya',
      ],
      ...snpData.rkt.map((row) => [
        row.no,
        row.snp,
        row.indikatorId,
        row.indikatorLabel,
        row.akarMasalahId,
        row.akarMasalahLabel,
        row.kegiatanBenahi,
        row.penjelasanImplementasi,
        row.butuhBiaya ? 'Ya' : 'Tidak',
        row.kodeArkas || '',
        row.kegiatanArkas || row.kegiatanBenahi,
        row.estimasiBiaya,
      ]),
    ];
    const totalRkt = snpData.rkt.reduce((sum, r) => sum + r.estimasiBiaya, 0);
    sheetData.push(['Total Estimasi Biaya', '', '', '', '', '', '', '', '', '', '', totalRkt]);
  } else if (activeTab === 'rkas') {
    title = `Rancangan ARKAS (RKAS) Tahun ${targetYear}`;
    sheetData = [
      [title],
      [profile?.name || ''],
      [],
      [
        'No',
        'Nama SNP',
        'Kegiatan Benahi',
        'Penjelasan Implementasi',
        'Kode ARKAS',
        'Kegiatan ARKAS',
        'Bulan',
        'Uraian Kegiatan ARKAS',
        'Vol',
        'Satuan',
        'Harga Satuan',
        'Total',
        'Sumber',
      ],
    ];
    snpData.rkas.forEach((r) => {
      r.items.forEach((item, idx) => {
        sheetData.push([
          idx === 0 ? r.no : '',
          idx === 0 ? r.snp : '',
          idx === 0 ? r.kegiatanBenahi : '',
          idx === 0 ? r.penjelasanImplementasi : '',
          idx === 0 ? r.kodeArkas : '',
          idx === 0 ? r.kegiatanArkas : '',
          item.bulan,
          item.uraian,
          item.volume,
          item.satuan,
          item.hargaSatuan,
          item.jumlah,
          item.sumberAnggaran,
        ]);
      });
    });
    const totalRkas = snpData.rkas.reduce((sum, r) => sum + r.totalBiaya, 0);
    sheetData.push(['Grand Total Anggaran', '', '', '', '', '', '', '', '', '', '', totalRkas, '']);
  }

  const ws = XLSX.utils.aoa_to_sheet(sheetData);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, activeTab.toUpperCase());
  XLSX.writeFile(wb, fileName);
};
