import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Budget, SchoolProfile } from '../../types';
import {
  generatePDFHeader,
  generateSignatures,
  formatCurrency,
  defaultTableStyles,
} from '../../lib/pdfUtils';

export const SPJ_MONTHS = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

export const formatRupiah = (num: number): string =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(num);

export const getEvidenceList = (description: string, accountCode?: string): string[] => {
  const text = (description + ' ' + (accountCode || '')).toLowerCase();

  if (
    text.includes('honor') ||
    text.includes('gaji') ||
    text.includes('jasa narasumber') ||
    text.includes('instruktur') ||
    text.includes('pembina')
  ) {
    return [
      'SK Penetapan / Surat Tugas dari Kepala Sekolah (Tahun Berjalan)',
      'Surat Perjanjian Kerja (SPK)',
      'Daftar Hadir / Absensi Bulan Berjalan (Tanda Tangan Lengkap)',
      'Laporan Pelaksanaan Tugas / Jurnal Kegiatan',
      'Daftar Tanda Terima Honorarium (Bruto, Potongan Pajak, Netto)',
      'Bukti Transfer Bank ke Rekening Penerima (CMS/Teller)',
      'Bukti Setor Pajak PPh 21 (Kode Billing & NTPN)',
      'Fotokopi KTP & NPWP Penerima',
    ];
  }

  if (
    text.includes('atk') ||
    text.includes('bahan') ||
    text.includes('alat tulis') ||
    text.includes('kertas') ||
    text.includes('kebersihan') ||
    text.includes('spanduk') ||
    text.includes('cetak') ||
    text.includes('penggandaan') ||
    text.includes('lampu') ||
    text.includes('kabel') ||
    text.includes('alat listrik') ||
    text.includes('saklar') ||
    text.includes('siplah')
  ) {
    return [
      'Dokumen Cetak Pesanan (PO) Digital dari SIPLah',
      'Invoice / Faktur Penjualan Definitif (Dari SIPLah)',
      'Berita Acara Serah Terima (BAST) Digital SIPLah',
      'Berita Acara Pemeriksaan Barang (Oleh Tim Pemeriksa Sekolah)',
      'Bukti Transfer ke Virtual Account Marketplace SIPLah',
      'Bukti Pajak (Otomatis dari SIPLah / Manual jika Perlu)',
      'Foto Dokumentasi Barang Terkirim (Fisik di Sekolah)',
      'Fotokopi Pencatatan di Buku Persediaan / KIB',
      'Kuitansi Manual Sekolah (Sebagai Pendukung)',
    ];
  }

  if (
    text.includes('makan') ||
    text.includes('minum') ||
    text.includes('konsumsi') ||
    text.includes('rapat') ||
    text.includes('snack')
  ) {
    return [
      'Surat Undangan & Daftar Hadir Kegiatan',
      'Notulen / Laporan Hasil Kegiatan',
      'Nota / Bon Pembelian Konsumsi (Rincian Menu Jelas)',
      'Kuitansi Pembayaran (Bermaterai jika > Rp 5 Juta)',
      'Bukti Setor PPh 23 (Jasa Katering) atau Pajak Daerah (PB1)',
      'Foto Dokumentasi Kegiatan (Open Camera)',
      'Dokumen SIPLah (Jika memesan Katering via SIPLah)',
    ];
  }

  if (
    text.includes('perjalanan') ||
    text.includes('dinas') ||
    text.includes('transport') ||
    text.includes('sppd')
  ) {
    return [
      'Surat Tugas (Ditandatangani KS)',
      'SPPD (Surat Perintah Perjalanan Dinas) - Cap Instansi Tujuan',
      'Laporan Hasil Perjalanan Dinas',
      'Tiket / Bukti Transportasi Riil',
      'Nota BBM (Jika kendaraan pribadi/sewa)',
      'Kuitansi / Bill Hotel (Jika Menginap)',
      'Daftar Pengeluaran Riil (Format Lampiran Juknis)',
    ];
  }

  if (
    text.includes('modal') ||
    text.includes('buku') ||
    text.includes('laptop') ||
    text.includes('komputer') ||
    text.includes('printer') ||
    text.includes('meja') ||
    text.includes('kursi') ||
    text.includes('aset') ||
    text.includes('elektronik')
  ) {
    return [
      'Dokumen Cetak Pesanan SIPLah (SPK Digital)',
      'Invoice / Faktur Penjualan (Dari SIPLah)',
      'Berita Acara Serah Terima (BAST) Digital SIPLah',
      'Berita Acara Pemeriksaan Barang (Internal Sekolah)',
      'Bukti Transfer ke Rekening Marketplace',
      'Bukti Pungut/Setor Pajak (Oleh Marketplace SIPLah)',
      'Foto Dokumentasi Barang (Fisik di Sekolah)',
      'Fotokopi Pencatatan di Buku Inventaris Aset / KIB',
      'Kartu Garansi Resmi',
    ];
  }

  if (
    text.includes('pemeliharaan') ||
    text.includes('servis') ||
    text.includes('perbaikan') ||
    text.includes('tukang') ||
    text.includes('rehab')
  ) {
    return [
      'Surat Perintah Kerja (SPK) Manual (Jika Jasa Perorangan)',
      'RAB (Rincian Anggaran Biaya) Pekerjaan',
      'Nota Belanja Bahan Material (Bisa SIPLah / Toko Bangunan)',
      'Kuitansi Upah Tukang',
      'Daftar Hadir Tukang',
      'Berita Acara Penyelesaian Pekerjaan & BAST',
      'Bukti Setor PPh 21 (Upah Tukang)',
      'Foto Dokumentasi (0%, 50%, 100%)',
    ];
  }

  if (
    (text.includes('listrik') && !text.includes('alat')) ||
    text.includes('air') ||
    text.includes('internet') ||
    text.includes('langganan') ||
    text.includes('telepon') ||
    text.includes('wifi')
  ) {
    return [
      'Invoice / Tagihan Resmi Penyedia (PLN/Telkom)',
      'Bukti Pembayaran Valid (Struk Bank / NTPN / Bukti Transfer)',
      'Bukti Transaksi Marketplace (Jika bayar via Tokopedia/Shopee/dll)',
    ];
  }

  return [
    'Dokumen SIPLah (Invoice, BAST, Bukti Pesanan)',
    'Bukti Pembayaran Non-Tunai / Transfer',
    'Bukti Pajak (Dipungut Marketplace/Setor Sendiri)',
    'Dokumentasi Foto',
    'Kuitansi / Nota (Jika Transaksi Manual)',
  ];
};

export const calculateMonthlyAllocation = (item: Budget, month: number): number => {
  const plannedMonths =
    item.realization_months && item.realization_months.length > 0
      ? [...item.realization_months].sort((a, b) => a - b)
      : [1];

  let totalPlannedUntilNow = 0;

  if (item.month_quantities && Object.keys(item.month_quantities).length > 0) {
    const unitPrice = item.unit_price || (item.quantity ? item.amount / item.quantity : 0);
    Object.entries(item.month_quantities).forEach(([mStr, qty]) => {
      const m = parseInt(mStr, 10);
      if (m <= month) {
        totalPlannedUntilNow += qty * unitPrice;
      }
    });
  } else {
    const plannedAmountPerMonth = item.amount / plannedMonths.length;
    const passedPlannedMonths = plannedMonths.filter((m) => m <= month);
    if (passedPlannedMonths.length > 0) {
      totalPlannedUntilNow = plannedAmountPerMonth * passedPlannedMonths.length;
    }
  }

  const totalRealizedUntilNow = item.realizations?.reduce((s, r) => s + r.amount, 0) || 0;
  const available = Math.max(0, totalPlannedUntilNow - totalRealizedUntilNow);
  const realizedThisMonth =
    item.realizations?.filter((r) => r.month === month).reduce((s, r) => s + r.amount, 0) || 0;

  return Math.round(available + realizedThisMonth);
};

export const exportSpjReceiptPdf = (params: {
  item: Budget;
  profile: SchoolProfile | null;
  activeMonthIndex: number;
  formAmount: string;
  formVendor: string;
  formDate: string;
}) => {
  const { item, profile, activeMonthIndex, formAmount, formVendor, formDate } = params;
  const doc = new jsPDF();
  const title = 'BUKTI PENGELUARAN KAS (KUITANSI)';
  const startY = generatePDFHeader(doc, profile, title);

  autoTable(doc, {
    ...defaultTableStyles,
    startY,
    head: [['Keterangan', 'Detail']],
    body: [
      ['No. Bukti', `SPJ/${activeMonthIndex}/${item.id.substring(0, 5)}`],
      ['Tahun Anggaran', profile?.fiscalYear || '2026'],
      ['Sudah Terima Dari', profile?.name || 'Sekolah'],
      ['Jumlah Uang', formatCurrency(Number(formAmount) || 0)],
      ['Uraian Pembayaran', item.description],
      ['Nama Toko / Penerima', formVendor || '-'],
      ['Tanggal', formDate || new Date().toISOString().split('T')[0]],
    ],
    theme: 'grid',
  });

  generateSignatures(doc, profile, (doc as any).lastAutoTable.finalY + 20);
  doc.save(`Kuitansi_${item.description.substring(0, 15)}_${activeMonthIndex}.pdf`);
};
