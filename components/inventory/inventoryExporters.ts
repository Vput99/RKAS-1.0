import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { SchoolProfile } from '../../types';
import { InventoryItem } from '../../lib/gemini';
import {
  generatePDFHeader,
  generateSignatures,
  formatCurrency,
  defaultTableStyles,
} from '../../lib/pdfUtils';
import { formatInventoryDate } from './inventoryConstants';

export interface InventoryExportContext {
  activeReport: string;
  schoolProfile: SchoolProfile;
  combinedItems: InventoryItem[];
  groupedItems: Record<string, InventoryItem[]>;
  procurementGroupedItems: Record<string, InventoryItem[]>;
  groupedWithdrawalData: { date: string; docNumber: string; items: any[] }[];
  mutationData: Record<string, { awal: number; tambah: number; kurang: number }>;
  mutationOverrides: Record<string, { awal?: number; tambah?: number; kurang?: number }>;
  kibBItems: any[];
  getItemStats: (item: InventoryItem) => {
    lastYearBalance: number;
    totalIn: number;
    totalOut: number;
    remaining: number;
  };
}

export const exportInventoryPDF = (ctx: InventoryExportContext) => {
  const {
    activeReport,
    schoolProfile,
    combinedItems,
    groupedItems,
    procurementGroupedItems,
    groupedWithdrawalData,
    mutationData,
    mutationOverrides,
    kibBItems,
    getItemStats,
  } = ctx;

  const doc = new jsPDF('l', 'mm', 'a4');
  let title = '';
  let headers: any[][] = [];
  const body: any[][] = [];

  if (activeReport === 'pengadaan') {
    title = 'LAPORAN PENGADAAN BMD BERUPA ASET LANCAR PERSEDIAAN';
    headers = [
      [
        { content: 'No', rowSpan: 3, styles: { halign: 'center', valign: 'middle' } },
        { content: 'Nama Barang', rowSpan: 3, styles: { halign: 'center', valign: 'middle' } },
        { content: 'Spesifikasi Nama Barang', rowSpan: 3, styles: { halign: 'center', valign: 'middle' } },
        { content: 'Jumlah Barang', rowSpan: 3, styles: { halign: 'center', valign: 'middle' } },
        { content: 'Satuan Barang', rowSpan: 3, styles: { halign: 'center', valign: 'middle' } },
        { content: 'Harga Satuan', rowSpan: 2, styles: { halign: 'center', valign: 'middle' } },
        { content: 'Total Nilai Barang', rowSpan: 2, styles: { halign: 'center', valign: 'middle' } },
        {
          content: 'Sub Kegiatan dan Rekening Anggaran Belanja Daerah Atas Pengadaan Barang',
          colSpan: 3,
          styles: { halign: 'center', valign: 'middle' },
        },
        { content: 'Tgl Perolehan', rowSpan: 3, styles: { halign: 'center', valign: 'middle' } },
        { content: 'Dokumen Sumber Perolehan', colSpan: 3, styles: { halign: 'center' } },
      ],
      [
        { content: 'Sub Kegiatan', colSpan: 2, styles: { halign: 'center' } },
        { content: 'Rekening Anggaran Belanja Daerah', rowSpan: 2, styles: { halign: 'center' } },
        { content: 'Bentuk Kontrak', rowSpan: 2, styles: { halign: 'center' } },
        { content: 'Nama Penyedia', rowSpan: 2, styles: { halign: 'center' } },
        { content: 'Nomor', rowSpan: 2, styles: { halign: 'center' } },
      ],
      [
        { content: '(Rp.)', styles: { halign: 'center' } },
        { content: '(Rp.)', styles: { halign: 'center' } },
        { content: 'Kode', styles: { halign: 'center' } },
        { content: 'Nama', styles: { halign: 'center' } },
      ],
      ['1', '2', '3', '5', '6', '7', '8=(5x7)', '12', '13', '14', '16', '17', '18', '19'].map((n) => ({
        content: n,
        styles: { halign: 'center', fontStyle: 'bold', fillColor: [240, 240, 240] },
      })),
    ];

    Object.entries(procurementGroupedItems).forEach(([category, items]) => {
      if (items.length === 0) return;
      body.push([
        {
          content: category.toUpperCase(),
          colSpan: 6,
          styles: { fontStyle: 'bold', fillColor: [240, 240, 240], textColor: [51, 65, 85] },
        },
        {
          content: formatCurrency(items.reduce((sum, item) => sum + item.total, 0)),
          styles: { fontStyle: 'bold', fillColor: [240, 240, 240], halign: 'right' },
        },
        { content: '', colSpan: 7, styles: { fillColor: [240, 240, 240] } },
      ]);
      const itemsByDoc: Record<string, InventoryItem[]> = {};
      items.forEach((it) => {
        const key = (it.docNumber || 'TANPA NOMOR').trim();
        if (!itemsByDoc[key]) itemsByDoc[key] = [];
        itemsByDoc[key].push(it);
      });
      Object.entries(itemsByDoc).forEach(([_docKey, docItems], docIdx) => {
        docItems.forEach((item, itemIdx) => {
          body.push([
            itemIdx === 0 ? docIdx + 1 : '',
            item.name,
            item.spec,
            item.quantity,
            item.unit,
            formatCurrency(item.price),
            formatCurrency(item.total),
            item.subActivityCode || '-',
            item.subActivityName || '-',
            item.accountCode || '-',
            itemIdx === 0 ? formatInventoryDate(item.date) : '',
            itemIdx === 0 ? item.contractType || '-' : '',
            itemIdx === 0 ? item.vendor || '-' : '',
            itemIdx === 0 ? item.docNumber : '',
          ]);
        });
      });
    });
  } else if (activeReport === 'pengeluaran') {
    title = 'BUKU PENGELUARAN PERSEDIAAN';
    headers = [
      [
        { content: 'No', rowSpan: 2, styles: { halign: 'center', valign: 'middle' } },
        { content: 'Dokumen', colSpan: 2, styles: { halign: 'center' } },
        { content: 'Nama Barang', rowSpan: 2, styles: { halign: 'center', valign: 'middle' } },
        { content: 'Spesifikasi Nama Barang', rowSpan: 2, styles: { halign: 'center', valign: 'middle' } },
        { content: 'Jumlah', rowSpan: 2, styles: { halign: 'center', valign: 'middle' } },
        { content: 'Satuan Barang', rowSpan: 2, styles: { halign: 'center', valign: 'middle' } },
        { content: 'Harga Satuan (Rp)', rowSpan: 2, styles: { halign: 'center', valign: 'middle' } },
        { content: 'Nilai Total (Rp)', rowSpan: 2, styles: { halign: 'center', valign: 'middle' } },
        { content: 'Keterangan', rowSpan: 2, styles: { halign: 'center', valign: 'middle' } },
      ],
      [
        { content: 'Tanggal', styles: { halign: 'center' } },
        { content: 'Nomor', styles: { halign: 'center' } },
      ],
      ['1', '2', '3', '6', '8', '9', '10', '11', '12=(9x11)', '13'].map((n) => ({
        content: n,
        styles: { halign: 'center', fontStyle: 'bold', fillColor: [240, 240, 240] },
      })),
    ];
    let totalVal = 0;
    groupedWithdrawalData.forEach((group, groupIdx) => {
      group.items.forEach((tx: any, itemIdx: number) => {
        const item = tx.item;
        const total = tx.quantity * item.price;
        totalVal += total;
        body.push([
          itemIdx === 0 ? groupIdx + 1 : '',
          itemIdx === 0 ? formatInventoryDate(group.date) : '',
          itemIdx === 0 ? group.docNumber : '',
          item.name,
          item.spec,
          tx.quantity,
          item.unit,
          formatCurrency(item.price),
          formatCurrency(total),
          tx.notes || '',
        ]);
      });
    });
    body.push([
      { content: 'Jumlah', colSpan: 8, styles: { halign: 'right', fontStyle: 'bold' } },
      { content: formatCurrency(totalVal), styles: { halign: 'right', fontStyle: 'bold' } },
      '',
    ]);
  } else if (activeReport === 'persediaan') {
    title = 'Laporan Persediaan Barang';
    headers = [['No', 'Kodefikasi', 'Nama Barang', 'Sisa Lalu', 'Masuk', 'Keluar', 'Sisa', 'Satuan', 'Harga', 'Total']];
    Object.entries(groupedItems).forEach(([catName, items]) => {
      const groupCode = items[0]?.codification?.split('.').slice(0, 5).join('.') || '1.1.7.xx.xx';
      const displayCatName = catName.includes(' - ') ? catName.split(' - ')[1] : catName;
      body.push([
        { content: '', styles: { fillColor: [240, 240, 240] } },
        {
          content: groupCode,
          styles: { halign: 'center', fontStyle: 'bold', textColor: [0, 102, 204], fillColor: [240, 240, 240] },
        },
        {
          content: displayCatName.toUpperCase(),
          colSpan: 8,
          styles: { fontStyle: 'bold', textColor: [0, 51, 102], fillColor: [240, 240, 240] },
        },
      ]);
      items.forEach((item, i) => {
        const stats = getItemStats(item);
        body.push([
          i + 1,
          item.codification || '-',
          item.name,
          stats.lastYearBalance,
          stats.totalIn,
          stats.totalOut,
          stats.remaining,
          item.unit,
          formatCurrency(item.price),
          formatCurrency(stats.remaining * item.price),
        ]);
      });
    });
  } else if (activeReport === 'mutasi') {
    title = 'Laporan Mutasi Persediaan';
    headers = [['No', 'Kategori / Nama Barang', 'Saldo Awal', 'Pengadaan', 'Pengeluaran', 'Saldo Akhir', 'Satuan', 'Keterangan']];
    Object.entries(mutationData).forEach(([cat, vals]) => {
      const awal = mutationOverrides[cat]?.awal ?? vals.awal;
      const tambah = mutationOverrides[cat]?.tambah ?? vals.tambah;
      const kurang = mutationOverrides[cat]?.kurang ?? vals.kurang;
      const akhir = awal + tambah - kurang;
      body.push([
        {
          content: cat.toUpperCase(),
          colSpan: 8,
          styles: { fontStyle: 'bold', fillColor: [240, 240, 240], textColor: [51, 65, 85] },
        },
      ]);
      body.push([
        '-',
        `REKAPITULASI ${cat.toUpperCase()}`,
        formatCurrency(awal),
        formatCurrency(tambah),
        formatCurrency(kurang),
        formatCurrency(akhir),
        '-',
        '',
      ]);
      combinedItems
        .filter((i) => (i.category || '99 LAINNYA') === cat)
        .forEach((item, i) => {
          const stats = getItemStats(item);
          body.push([
            i + 1,
            item.name,
            formatCurrency(stats.lastYearBalance),
            formatCurrency(stats.totalIn),
            formatCurrency(stats.totalOut),
            formatCurrency(stats.remaining),
            item.unit,
            '',
          ]);
        });
    });
  } else if (activeReport === 'kib_b') {
    title = 'KIB B - Kartu Inventaris Barang Peralatan Dan Mesin';
    headers = [
      [
        'No',
        'Kode Rekening',
        'Nama Barang',
        'Merk',
        'Tipe/Spek',
        'Ukuran',
        'Bahan',
        'Th. Pembelian',
        'Jml',
        'Cara Beli',
        'Dari',
        'Status',
        'Harga Satuan',
        'Jumlah',
        'Kode Prog',
        'Nama Program',
        'Kode Keg',
        'Nama Kegiatan',
        'Kode Sub',
        'Nama Sub Kegiatan',
        'No. Dokumen',
        'Tgl Perolehan',
        'Alamat',
        'CV',
      ],
    ];
    kibBItems.forEach((item: any, i: number) => {
      body.push([
        i + 1,
        item.accountCode,
        item.name,
        item.merk || '-',
        item.spec || '-',
        item.ukuran || '-',
        item.bahan || '-',
        item.year || '-',
        item.quantity,
        item.contractType || 'Kuitansi',
        item.vendor || '-',
        item.status || '-',
        formatCurrency(item.price),
        item.quantity * item.price,
        item.programCode || '-',
        item.programName || '-',
        item.kegiatanCode || '-',
        item.kegiatanName || '-',
        item.subActivityCode || '-',
        item.subActivityName || '-',
        item.docNumber || '-',
        item.date ? new Date(item.date).toLocaleDateString('id-ID') : '-',
        schoolProfile?.address || '-',
        item.cv || '-',
      ]);
    });
  }

  const startY = generatePDFHeader(doc, schoolProfile, title);
  autoTable(doc, {
    ...defaultTableStyles,
    startY,
    head: headers,
    body,
    styles: { fontSize: 7 },
    headStyles: { fillColor: [51, 65, 85] },
  });
  generateSignatures(doc, schoolProfile, (doc as any).lastAutoTable.finalY + 15);
  doc.save(`${title.replace(/ /g, '_')}_${schoolProfile?.fiscalYear || '2026'}.pdf`);
};

export const exportInventoryExcel = (ctx: InventoryExportContext) => {
  const {
    activeReport,
    schoolProfile,
    combinedItems,
    groupedItems,
    procurementGroupedItems,
    groupedWithdrawalData,
    mutationData,
    mutationOverrides,
    kibBItems,
    getItemStats,
  } = ctx;

  let title = '';
  let sheetData: any[][] = [];
  const fileName = `${schoolProfile?.name || 'SD'}_${activeReport}_${schoolProfile?.fiscalYear || '2026'}.xlsx`;

  if (activeReport === 'pengadaan') {
    title = 'LAPORAN PENGADAAN BMD BERUPA ASET LANCAR PERSEDIAAN';
    sheetData = [
      [title],
      [schoolProfile?.name || ''],
      [`TAHUN ANGGARAN ${schoolProfile?.fiscalYear || ''}`],
      [],
      [
        'No',
        'Nama Barang',
        'Spesifikasi',
        'Jumlah',
        'Satuan',
        'Harga Satuan',
        'Total Nilai',
        'Sub Kegiatan Kode',
        'Sub Kegiatan Nama',
        'Rekening Kode',
        'Tgl Perolehan',
        'Bentuk Kontrak',
        'Penyedia',
        'Nomor',
      ],
    ];
    Object.entries(procurementGroupedItems).forEach(([category, items]) => {
      if (items.length === 0) return;
      sheetData.push([
        category.toUpperCase(),
        '',
        '',
        '',
        '',
        '',
        items.reduce((sum, item) => sum + item.total, 0),
        '',
        '',
        '',
        '',
        '',
        '',
        '',
      ]);
      const itemsByDoc: Record<string, InventoryItem[]> = {};
      items.forEach((it) => {
        const key = (it.docNumber || 'TANPA NOMOR').trim();
        if (!itemsByDoc[key]) itemsByDoc[key] = [];
        itemsByDoc[key].push(it);
      });
      Object.entries(itemsByDoc).forEach(([_docKey, docItems], docIdx) => {
        docItems.forEach((item, itemIdx) => {
          sheetData.push([
            itemIdx === 0 ? docIdx + 1 : '',
            item.name,
            item.spec,
            item.quantity,
            item.unit,
            item.price,
            item.total,
            item.subActivityCode,
            item.subActivityName,
            item.accountCode,
            itemIdx === 0 ? item.date : '',
            itemIdx === 0 ? item.contractType : '',
            itemIdx === 0 ? item.vendor : '',
            itemIdx === 0 ? item.docNumber : '',
          ]);
        });
      });
    });
  } else if (activeReport === 'pengeluaran') {
    title = 'BUKU PENGELUARAN PERSEDIAAN';
    sheetData = [
      [title],
      [schoolProfile?.name || ''],
      ['No', 'Tanggal', 'Nomor Dokumen', 'Nama Barang', 'Spesifikasi', 'Jumlah', 'Satuan', 'Harga Satuan', 'Total Nilai', 'Keterangan'],
    ];
    groupedWithdrawalData.forEach((group, groupIdx) => {
      group.items.forEach((tx: any, itemIdx: number) => {
        const item = tx.item;
        sheetData.push([
          itemIdx === 0 ? groupIdx + 1 : '',
          itemIdx === 0 ? group.date : '',
          itemIdx === 0 ? group.docNumber : '',
          item.name,
          item.spec,
          tx.quantity,
          item.unit,
          item.price,
          tx.quantity * item.price,
          tx.notes || '',
        ]);
      });
    });
  } else if (activeReport === 'persediaan') {
    title = 'LAPORAN PERSEDIAAN BARANG';
    sheetData = [[title], ['No', 'Kodefikasi', 'Nama Barang', 'Saldo Awal', 'Masuk', 'Keluar', 'Sisa', 'Satuan', 'Harga', 'Total']];
    Object.entries(groupedItems).forEach(([catName, items]) => {
      const groupCode = items[0]?.codification?.split('.').slice(0, 5).join('.') || '1.1.7.xx.xx';
      const displayCatName = catName.includes(' - ') ? catName.split(' - ')[1] : catName;
      sheetData.push(['', groupCode, displayCatName.toUpperCase(), '', '', '', '', '', '', '']);
      items.forEach((item, i) => {
        const stats = getItemStats(item);
        sheetData.push([
          i + 1,
          item.codification || '-',
          item.name,
          stats.lastYearBalance,
          stats.totalIn,
          stats.totalOut,
          stats.remaining,
          item.unit,
          item.price,
          stats.remaining * item.price,
        ]);
      });
    });
  } else if (activeReport === 'mutasi') {
    title = 'LAPORAN MUTASI PERSEDIAAN';
    sheetData = [
      [title],
      [schoolProfile?.name || ''],
      ['No', 'Kategori / Nama Barang', 'Saldo Awal', 'Pengadaan', 'Pengeluaran', 'Saldo Akhir', 'Satuan', 'Keterangan'],
    ];
    Object.entries(mutationData).forEach(([cat, vals]) => {
      const awal = mutationOverrides[cat]?.awal ?? vals.awal;
      const tambah = mutationOverrides[cat]?.tambah ?? vals.tambah;
      const kurang = mutationOverrides[cat]?.kurang ?? vals.kurang;
      const akhir = awal + tambah - kurang;
      sheetData.push([cat.toUpperCase(), '', awal, tambah, kurang, akhir, '', '']);
      combinedItems
        .filter((i) => (i.category || '99 LAINNYA') === cat)
        .forEach((item, i) => {
          const stats = getItemStats(item);
          sheetData.push([
            i + 1,
            item.name,
            stats.lastYearBalance,
            stats.totalIn,
            stats.totalOut,
            stats.remaining,
            item.unit,
            '',
          ]);
        });
    });
  } else if (activeReport === 'kib_b') {
    title = 'KIB B - Peralatan dan Mesin';
    sheetData = [
      [title],
      [
        'No',
        'Kode Rekening',
        'Nama Barang',
        'Merk',
        'Tipe',
        'Ukuran',
        'Bahan',
        'Tahun',
        'Jumlah',
        'Cara Beli',
        'Harga',
        'Total',
        'Program',
        'Kegiatan',
        'Sub Kegiatan',
        'No. Dokumen',
        'Tgl Perolehan',
      ],
    ];
    kibBItems.forEach((item: any, i: number) => {
      sheetData.push([
        i + 1,
        item.accountCode,
        item.name,
        item.merk || '',
        item.spec || '',
        item.ukuran || '',
        item.bahan || '',
        item.year || '',
        item.quantity,
        item.contractType || '',
        item.price,
        item.price * item.quantity,
        item.programName || '',
        item.kegiatanName || '',
        item.subActivityName || '',
        item.docNumber || '',
        item.date || '',
      ]);
    });
  } else {
    sheetData = [['No Data For This Report Types']];
  }

  const ws = XLSX.utils.aoa_to_sheet(sheetData);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
  XLSX.writeFile(wb, fileName);
};
