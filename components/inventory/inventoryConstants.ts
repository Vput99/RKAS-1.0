import { Package, ClipboardList, Calendar, ArrowRightLeft, Layers } from 'lucide-react';

export const formatInventoryDate = (dateStr: string): string => {
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr || '-';
    return d.toLocaleDateString('id-ID');
  } catch {
    return dateStr || '-';
  }
};

export const CATEGORY_SUB_MAP: Record<string, string[]> = {
  Bahan: [
    'Bahan Bangunan dan Konstruksi',
    'Bahan Kimia',
    'Bahan Peldak',
    'Bahan Bakar dan Pelumas',
    'Bahan Baku : Kawat, Kayu',
    'Bahan kimia nuklir',
    'Barang dalam proses',
    'Bahan/bibit tanaman',
    'Isi tabung pemadam kebakaran',
    'Isi tabung gas: isi tabung gas LPG',
    'Bahan/bibit ternak/bibit ikan',
    'Bahan lainnya',
  ],
  'Suku Cadang': [
    'Suku cadang alat angkutan',
    'Suku cadang alat besar',
    'Suku cadang alat kedokteran',
    'Suku cadang alat laboratorium',
    'Suku cadang alat pemancar',
    'Suku cadang alat studio dan komunikasi',
    'Suku cadang alat pertanian',
    'Suku cadang alat bengkel',
    'Suku cadang alat persenjataan',
    'Persediaan dari belanja bantuan sosial',
    'Suku cadang lainnya',
  ],
  'Alat Atau Bahan Untuk Kegiatan Kantor': [
    'Alat tulis kantor',
    'Kertas dan cover',
    'Bahan cetak',
    'Benda pos',
    'Persediaan dokumen/administrasi tender',
    'Bahan komputer',
    'Perabot kantor',
    'Alat listrik',
    'Perlengkapan dinas',
    'Kaporlap dan perlengkapan satwa',
    'Perlengkapan pendukung olah raga',
    'Suvenir/cindera mata',
    'Alat/bahan untuk kegiatan kantor lainnya',
  ],
  'Obat Obatan': ['Obat', 'Obat Lainnya'],
  'Persediaan Untuk dijual atau diserahkan': [
    'Persediaan untuk dijual/diserahkan kepada masyarakat',
    'Persediaan untuk dijual/diserahkan lainnya',
  ],
  'Natura dan Pakan': ['Natura: makanan/ sembako, minuman', 'Pakan', 'Natura dan Pakan Lainnya'],
  'Persediaan Penelitian': [
    'Persediaan Penelitian Biologi',
    'Persediaan Penelitian Biologi Lainnya',
    'Persediaan Penelitian Teknologi',
    'Persediaan Penelitian Lainnya',
  ],
};

export type ReportColorKey = 'blue' | 'orange' | 'green' | 'indigo' | 'purple' | 'teal';

export const REPORT_COLOR_CLASSES: Record<
  ReportColorKey,
  { activeCard: string; activeBg: string; iconWrap: string; subtitle: string; arrow: string }
> = {
  blue: {
    activeCard: 'bg-gradient-to-br from-white to-blue-50/70 border-blue-200 shadow-md',
    activeBg: 'bg-blue-500/5',
    iconWrap: 'bg-blue-100 text-blue-700',
    subtitle: 'text-blue-700',
    arrow: 'text-blue-600',
  },
  orange: {
    activeCard: 'bg-gradient-to-br from-white to-orange-50/70 border-orange-200 shadow-md',
    activeBg: 'bg-orange-500/5',
    iconWrap: 'bg-orange-100 text-orange-700',
    subtitle: 'text-orange-700',
    arrow: 'text-orange-600',
  },
  green: {
    activeCard: 'bg-gradient-to-br from-white to-emerald-50/70 border-emerald-200 shadow-md',
    activeBg: 'bg-emerald-500/5',
    iconWrap: 'bg-emerald-100 text-emerald-700',
    subtitle: 'text-emerald-700',
    arrow: 'text-emerald-600',
  },
  indigo: {
    activeCard: 'bg-gradient-to-br from-white to-indigo-50/70 border-indigo-200 shadow-md',
    activeBg: 'bg-indigo-500/5',
    iconWrap: 'bg-indigo-100 text-indigo-700',
    subtitle: 'text-indigo-700',
    arrow: 'text-indigo-600',
  },
  purple: {
    activeCard: 'bg-gradient-to-br from-white to-purple-50/70 border-purple-200 shadow-md',
    activeBg: 'bg-purple-500/5',
    iconWrap: 'bg-purple-100 text-purple-700',
    subtitle: 'text-purple-700',
    arrow: 'text-purple-600',
  },
  teal: {
    activeCard: 'bg-gradient-to-br from-white to-teal-50/70 border-teal-200 shadow-md',
    activeBg: 'bg-teal-500/5',
    iconWrap: 'bg-teal-100 text-teal-700',
    subtitle: 'text-teal-700',
    arrow: 'text-teal-600',
  },
};

export const INVENTORY_REPORT_MENU = [
  {
    id: 'pengadaan',
    title: 'Laporan Pengadaan BMD',
    subtitle: 'Aset Lancar Persediaan',
    description: 'Laporan daftar pengadaan barang milik daerah dalam bentuk aset lancar persediaan.',
    icon: Package,
    color: 'blue' as ReportColorKey,
  },
  {
    id: 'pengeluaran',
    title: 'Buku Pengeluaran Persediaan',
    subtitle: 'Catatan Keluar Barang',
    description: 'Buku catatan kronologis pengeluaran barang persediaan dari gudang/penyimpanan.',
    icon: ClipboardList,
    color: 'orange' as ReportColorKey,
  },
  {
    id: 'semester',
    title: 'Laporan Persediaan Semester',
    subtitle: 'Per 6 Bulan',
    description: 'Rekapitulasi posisi stok barang persediaan setiap periode semester.',
    icon: Calendar,
    color: 'green' as ReportColorKey,
  },
  {
    id: 'persediaan',
    title: 'Laporan Persediaan',
    subtitle: 'Stok & Saldo Akhir',
    description: 'Rekapitulasi persediaan barang dengan penggolongan dan kodefikasi manual.',
    icon: ClipboardList,
    color: 'indigo' as ReportColorKey,
  },
  {
    id: 'mutasi',
    title: 'Laporan Mutasi Persediaan',
    subtitle: 'Tambah & Kurang',
    description: 'Laporan rincian mutasi tambah dan kurang menurut objek sumber dana keseluruhan.',
    icon: ArrowRightLeft,
    color: 'purple' as ReportColorKey,
  },
  {
    id: 'kib_b',
    title: 'KIB B - Peralatan & Mesin',
    subtitle: 'Kartu Inventaris Barang',
    description:
      'Kartu inventaris barang berupa peralatan dan mesin yang diperoleh dari belanja modal (kode rekening 5.2.xx).',
    icon: Layers,
    color: 'teal' as ReportColorKey,
  },
];
