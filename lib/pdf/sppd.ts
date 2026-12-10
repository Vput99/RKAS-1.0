import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { formatIdr, parseCurrency } from './helpers';

export const generateSuratTugas = (data: any) => {
  const doc = new jsPDF();
  const margin = 20;

  doc.setFont('times', 'bold');
  doc.setFontSize(14);
  doc.text('PEMERINTAH KABUPATEN/KOTA', 105, margin, { align: 'center' });
  doc.text('DINAS PENDIDIKAN', 105, margin + 6, { align: 'center' });
  doc.text(data.schoolName.toUpperCase(), 105, margin + 12, { align: 'center' });
  doc.setLineWidth(0.5);
  doc.line(margin, margin + 22, 190, margin + 22);

  const titleY = margin + 35;
  doc.setFontSize(12);
  doc.text('SURAT TUGAS', 105, titleY, { align: 'center' });
  doc.setFont('times', 'normal');
  doc.text(`NOMOR : ${data.suratTugasNumber}`, 105, titleY + 6, { align: 'center' });

  let currentY = titleY + 20;
  doc.text('Dasar', margin, currentY);
  doc.text(':', margin + 25, currentY);
  const dasar = 'Dokumen Pelaksanaan Anggaran (DPA) / RKAS Sekolah Tahun Anggaran ' + data.year;
  doc.text(dasar, margin + 30, currentY);

  currentY += 15;
  doc.setFont('times', 'bold');
  doc.text('MEMERINTAHKAN :', 105, currentY, { align: 'center' });

  currentY += 10;
  doc.setFont('times', 'normal');
  doc.text('Kepada', margin, currentY);
  doc.text(':', margin + 25, currentY);

  let officialY = currentY;
  data.officials.forEach((off: any, idx: number) => {
    doc.text(`${idx + 1}.`, margin + 30, officialY);
    doc.text('Nama', margin + 38, officialY);
    doc.text(`: ${off.name}`, margin + 70, officialY);
    officialY += 6;
    doc.text('NIP', margin + 38, officialY);
    doc.text(`: ${off.nip}`, margin + 70, officialY);
    officialY += 6;
    doc.text('Pangkat/Gol', margin + 38, officialY);
    doc.text(`: ${off.rank}`, margin + 70, officialY);
    officialY += 6;
    doc.text('Jabatan', margin + 38, officialY);
    doc.text(`: ${off.role}`, margin + 70, officialY);
    officialY += 10;
  });

  currentY = officialY;
  doc.text('Untuk', margin, currentY);
  doc.text(':', margin + 25, currentY);
  const desc = `Melaksanakan perjalanan dinas dalam rangka ${data.description || '...........................................'} ke ${data.destination || '...........'} pada tanggal ${data.departureDate} s/d ${data.returnDate}.`;
  const splitDesc = doc.splitTextToSize(desc, 135);
  doc.text(splitDesc, margin + 30, currentY);

  const closingY = currentY + splitDesc.length * 6 + 10;
  doc.text('Demikian surat tugas ini dibuat untuk dilaksanakan dengan penuh tanggung jawab.', margin, closingY);

  const signY = closingY + 20;
  doc.text(`Ditetapkan di : ${data.city}`, 140, signY);
  doc.text(`Pada Tanggal  : ${data.date}`, 140, signY + 6);
  doc.text('Kepala Sekolah,', 140, signY + 12);
  doc.setFont('times', 'bold');
  doc.text(`( ${data.ksName} )`, 140, signY + 35);
  doc.setFont('times', 'normal');
  doc.text(`NIP. ${data.ksNip}`, 140, signY + 40);

  doc.save('Surat_Tugas.pdf');
};

export const generateSPPD = (data: any) => {
  const doc = new jsPDF();

  data.officials.forEach((official: any, index: number) => {
    if (index > 0) doc.addPage();

    const margin = 20;

    doc.setFont('times', 'bold');
    doc.setFontSize(10);
    doc.text('PEMERINTAH KABUPATEN/KOTA', margin, 15);
    doc.text('DINAS PENDIDIKAN', margin, 20);
    doc.text(data.schoolName.toUpperCase(), margin, 25);

    doc.setFontSize(9);
    doc.text('Lembar ke : ............', 140, 15);
    doc.text('Kode No   : ............', 140, 20);
    doc.text('Nomor     : ' + data.sppdNumber, 140, 25);

    const titleY = 40;
    doc.setFontSize(12);
    doc.text('SURAT PERINTAH PERJALANAN DINAS', 105, titleY, { align: 'center' });
    doc.text('(SPPD)', 105, titleY + 6, { align: 'center' });

    const tableBody = [
      ['1.', 'Pejabat berwenang yang memberi perintah', `Kepala ${data.schoolName}`],
      ['2.', 'Nama Pegawai yang diperintah', official.name],
      [
        '3.',
        'a. Pangkat dan Golongan\nb. Jabatan / Instansi\nc. Tingkat Biaya Perjalanan Dinas',
        `a. ${official.rank}\nb. ${official.role}\nc. C`,
      ],
      ['4.', 'Maksud Perjalanan Dinas', data.description || '...........................................'],
      ['5.', 'Alat Angkutan yang dipergunakan', data.transportMode || 'Kendaraan Umum'],
      ['6.', 'a. Tempat Berangkat\nb. Tempat Tujuan', `a. ${data.schoolName}\nb. ${data.destination}`],
      [
        '7.',
        'a. Lamanya Perjalanan Dinas\nb. Tanggal Berangkat\nc. Tanggal Harus Kembali',
        `a. 1 (Satu) Hari\nb. ${data.departureDate}\nc. ${data.returnDate}`,
      ],
      ['8.', 'Pembebanan Anggaran\na. Instansi\nb. Mata Anggaran', `\na. Dinas Pendidikan\nb. BOSP ${data.year}`],
      ['9.', 'Keterangan Lain-lain', 'Lihat Sebelah'],
    ];

    autoTable(doc, {
      startY: 55,
      head: [['No', 'Uraian', 'Keterangan']],
      body: tableBody,
      theme: 'grid',
      styles: { font: 'times', fontSize: 10, cellPadding: 2, lineColor: 0, lineWidth: 0.1 },
      columnStyles: {
        0: { cellWidth: 10, halign: 'center' },
        1: { cellWidth: 80 },
        2: { cellWidth: 80 },
      },
    });

    const finalY = (doc as any).lastAutoTable.finalY + 10;
    doc.setFont('times', 'normal');
    doc.text(`Ditetapkan di : ${data.city}`, 130, finalY);
    doc.text(`Pada Tanggal  : ${data.date}`, 130, finalY + 5);
    doc.text('Kepala Sekolah,', 130, finalY + 15);
    doc.setFont('times', 'bold');
    doc.text(`( ${data.ksName} )`, 130, finalY + 35);
    doc.setFont('times', 'normal');
    doc.text(`NIP. ${data.ksNip}`, 130, finalY + 40);
  });

  doc.save('SPPD_Perjalanan_Dinas.pdf');
};

export const generateDaftarTransport = (data: any) => {
  const doc = new jsPDF();
  const margin = 20;

  doc.setFont('times', 'bold');
  doc.setFontSize(14);
  doc.text('DAFTAR PENERIMAAN UANG TRANSPORT', 105, margin, { align: 'center' });
  doc.text('PERJALANAN DINAS', 105, margin + 6, { align: 'center' });

  doc.setFont('times', 'normal');
  doc.setFontSize(11);
  doc.text(`Kegiatan        : ${data.description || '...........................................'}`, margin, margin + 20);
  doc.text(`Hari/Tanggal : ${data.date}`, margin, margin + 26);
  doc.text(`Tempat          : ${data.destination || '...........................................'}`, margin, margin + 32);

  const transportPerPerson = parseCurrency(data.amount || 0);

  const body = (data.officials || []).map((off: any, i: number) => [
    i + 1,
    off.name,
    `${data.schoolName} - ${data.destination}`,
    formatIdr(transportPerPerson),
    '',
  ]);

  const totalAmount = transportPerPerson * (data.officials ? data.officials.length : 0);
  body.push(['', 'TOTAL', '', formatIdr(totalAmount), '']);

  autoTable(doc, {
    startY: margin + 40,
    head: [['No', 'Nama Pegawai', 'Rute Perjalanan', 'Uang Transport', 'Tanda Tangan']],
    body,
    theme: 'grid',
    styles: { font: 'times', fontSize: 11, cellPadding: 3, lineWidth: 0.1, lineColor: 0 },
    columnStyles: {
      0: { cellWidth: 10, halign: 'center' },
      1: { cellWidth: 50 },
      2: { cellWidth: 60 },
      3: { cellWidth: 35, halign: 'right' },
      4: { cellWidth: 35 },
    },
    didParseCell: (cellData) => {
      if (cellData.row.index === body.length - 1) {
        cellData.cell.styles.fontStyle = 'bold';
      }
    },
  });

  const finalY = (doc as any).lastAutoTable.finalY + 15;

  doc.text('Setuju Dibayar,', 20, finalY);
  doc.text('Lunas Dibayar,', 85, finalY);
  doc.text('Mengetahui,', 150, finalY);

  doc.text('Kepala Sekolah', 20, finalY + 5);
  doc.text('Bendahara', 85, finalY + 5);
  doc.text('Kepala Sekolah', 150, finalY + 5);

  doc.setFont('times', 'bold');
  doc.text(`( ${data.ksName} )`, 20, finalY + 25);
  doc.text(`( ${data.trName} )`, 85, finalY + 25);
  doc.text(`( ${data.ksName} )`, 150, finalY + 25);

  doc.setFont('times', 'normal');
  doc.text(`NIP. ${data.ksNip}`, 20, finalY + 30);
  doc.text(`NIP. ${data.trNip}`, 85, finalY + 30);
  doc.text(`NIP. ${data.ksNip}`, 150, finalY + 30);

  doc.save('Daftar_Transport.pdf');
};

export const generateLaporanSPPD = (data: any) => {
  const doc = new jsPDF();
  const margin = 20;

  doc.setFont('times', 'bold');
  doc.setFontSize(14);
  doc.text('PEMERINTAH KABUPATEN/KOTA', 105, margin, { align: 'center' });
  doc.text('DINAS PENDIDIKAN', 105, margin + 6, { align: 'center' });
  doc.text(data.schoolName.toUpperCase(), 105, margin + 12, { align: 'center' });
  doc.setLineWidth(0.5);
  doc.line(margin, margin + 22, 190, margin + 22);

  const titleY = margin + 35;
  doc.setFontSize(12);
  doc.text('LAPORAN PERJALANAN DINAS', 105, titleY, { align: 'center' });

  doc.setFont('times', 'normal');
  doc.setFontSize(11);
  let y = titleY + 15;

  doc.setFont('times', 'bold');
  doc.text('I. DASAR', margin, y);
  doc.setFont('times', 'normal');
  y += 6;
  doc.text(`Surat Tugas Kepala Sekolah Nomor: ${data.suratTugasNumber} Tanggal ${data.date}`, margin + 5, y);

  y += 10;
  doc.setFont('times', 'bold');
  doc.text('II. MAKSUD DAN TUJUAN', margin, y);
  doc.setFont('times', 'normal');
  y += 6;
  const splitTujuan = doc.splitTextToSize(data.description || 'Melaksanakan tugas dinas...', 165);
  doc.text(splitTujuan, margin + 5, y);
  y += splitTujuan.length * 5 + 5;

  doc.setFont('times', 'bold');
  doc.text('III. WAKTU DAN TEMPAT', margin, y);
  doc.setFont('times', 'normal');
  y += 6;
  doc.text(`Hari / Tanggal : ${data.date}`, margin + 5, y);
  y += 6;
  doc.text(`Tempat            : ${data.destination}`, margin + 5, y);

  y += 10;
  doc.setFont('times', 'bold');
  doc.text('IV. PETUGAS', margin, y);
  doc.setFont('times', 'normal');
  y += 6;
  data.officials.forEach((off: any, i: number) => {
    doc.text(`${i + 1}. ${off.name} (${off.role})`, margin + 5, y);
    y += 6;
  });

  y += 5;
  doc.setFont('times', 'bold');
  doc.text('V. HASIL KEGIATAN', margin, y);
  doc.setFont('times', 'normal');
  y += 6;
  const resultText = data.reportResult || 'Kegiatan telah dilaksanakan dengan baik.';
  const splitResult = doc.splitTextToSize(resultText, 165);
  doc.text(splitResult, margin + 5, y);
  y += splitResult.length * 5 + 5;

  doc.setFont('times', 'bold');
  doc.text('VI. PENUTUP', margin, y);
  doc.setFont('times', 'normal');
  y += 6;
  doc.text('Demikian laporan ini dibuat untuk dipergunakan sebagaimana mestinya.', margin + 5, y);

  y += 20;
  doc.text(`${data.city}, ${data.date}`, 140, y);
  y += 6;
  doc.text('Pelapor / Petugas,', 140, y);

  y += 25;
  doc.setFont('times', 'bold');
  doc.text(`( ${data.officials[0]?.name || '.......................'} )`, 140, y);
  doc.setFont('times', 'normal');
  doc.text(`NIP. ${data.officials[0]?.nip || '.......................'}`, 140, y + 5);

  doc.save('Laporan_SPPD.pdf');
};
