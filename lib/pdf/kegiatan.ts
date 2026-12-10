import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export const generateDaftarHadir = (data: any) => {
  const doc = new jsPDF();
  const margin = 20;

  doc.setFont('times', 'bold');
  doc.setFontSize(14);
  doc.text('DAFTAR HADIR KEGIATAN', 105, margin, { align: 'center' });
  doc.setFontSize(12);
  doc.text(data.activityName || '........................................', 105, margin + 6, { align: 'center' });

  doc.setFontSize(11);
  doc.setFont('times', 'normal');
  doc.text(`Hari/Tanggal : ${data.date}`, margin, margin + 20);
  doc.text(`Tempat       : ${data.projectLocation || data.schoolName}`, margin, margin + 26);

  const participants =
    data.officials && data.officials.length > 0 && data.officials[0].name !== ''
      ? data.officials
      : Array(15).fill({ name: '', role: '' });

  const body = participants.map((p: any, i: number) => [i + 1, p.name, p.role, '', '']);

  autoTable(doc, {
    startY: margin + 35,
    head: [['No', 'Nama Lengkap', 'Jabatan / Unsur', 'Tanda Tangan', 'Ket']],
    body,
    theme: 'grid',
    styles: { font: 'times', fontSize: 11, cellPadding: 3, lineWidth: 0.1, lineColor: 0 },
    columnStyles: {
      0: { cellWidth: 10, halign: 'center' },
      1: { cellWidth: 60 },
      2: { cellWidth: 40 },
      3: { cellWidth: 40 },
      4: { cellWidth: 20 },
    },
  });

  const finalY = (doc as any).lastAutoTable.finalY + 15;
  doc.text(`${data.city}, ${data.date}`, 140, finalY);
  doc.text('Mengetahui,', 140, finalY + 6);
  doc.text('Kepala Sekolah', 140, finalY + 12);
  doc.setFont('times', 'bold');
  doc.text(`( ${data.ksName} )`, 140, finalY + 35);
  doc.setFont('times', 'normal');
  doc.text(`NIP. ${data.ksNip}`, 140, finalY + 40);

  doc.save('Daftar_Hadir.pdf');
};

export const generateSK = (data: any) => {
  const doc = new jsPDF();
  const margin = 20;

  doc.setFont('times', 'bold');
  doc.setFontSize(12);
  doc.text('PEMERINTAH KABUPATEN/KOTA', 105, margin, { align: 'center' });
  doc.text('DINAS PENDIDIKAN', 105, margin + 5, { align: 'center' });
  doc.setFontSize(14);
  doc.text(data.schoolName.toUpperCase(), 105, margin + 12, { align: 'center' });
  doc.setLineWidth(0.5);
  doc.line(margin, margin + 18, 190, margin + 18);

  const titleY = margin + 30;
  doc.setFontSize(12);
  doc.text('KEPUTUSAN KEPALA SEKOLAH', 105, titleY, { align: 'center' });
  doc.text(`NOMOR : ${data.skNumber}`, 105, titleY + 6, { align: 'center' });
  doc.text('TENTANG', 105, titleY + 14, { align: 'center' });
  const titleText = (data.description || 'PENETAPAN ...').toUpperCase();
  const splitTitle = doc.splitTextToSize(titleText, 150);
  doc.text(splitTitle, 105, titleY + 20, { align: 'center' });

  let currentY = titleY + 20 + splitTitle.length * 6 + 10;
  doc.setFont('times', 'normal');

  doc.text('Menimbang', margin, currentY);
  doc.text(':', margin + 30, currentY);
  const considerations = data.skConsiderations || 'a. Bahwa...';
  const splitCons = doc.splitTextToSize(considerations, 130);
  doc.text(splitCons, margin + 35, currentY);
  currentY += splitCons.length * 6 + 6;

  doc.text('Mengingat', margin, currentY);
  doc.text(':', margin + 30, currentY);
  const remembering =
    '1. Undang-Undang Nomor 20 Tahun 2003;\n2. Permendikbud tentang Juknis BOSP;\n3. RKAS Tahun ' + data.year;
  const splitRem = doc.splitTextToSize(remembering, 130);
  doc.text(splitRem, margin + 35, currentY);
  currentY += splitRem.length * 6 + 10;

  doc.setFont('times', 'bold');
  doc.text('MEMUTUSKAN', 105, currentY, { align: 'center' });
  currentY += 10;

  doc.setFont('times', 'normal');
  doc.text('Menetapkan', margin, currentY);
  doc.text(':', margin + 30, currentY);
  doc.text('PERTAMA', margin + 35, currentY);
  doc.text(': Menetapkan nama-nama yang tercantum dalam lampiran keputusan ini.', margin + 60, currentY, {
    maxWidth: 100,
    align: 'justify',
  });

  currentY += 10;
  doc.text('KEDUA', margin + 35, currentY);
  doc.text(`: Biaya dibebankan pada Anggaran BOSP Tahun ${data.year}.`, margin + 60, currentY, {
    maxWidth: 100,
    align: 'justify',
  });

  currentY += 10;
  doc.text('KETIGA', margin + 35, currentY);
  doc.text(': Keputusan ini berlaku sejak tanggal ditetapkan.', margin + 60, currentY);

  const signY = currentY + 20;
  doc.text(`Ditetapkan di : ${data.city}`, 130, signY);
  doc.text(`Pada Tanggal  : ${data.date}`, 130, signY + 6);
  doc.text('Kepala Sekolah,', 130, signY + 12);
  doc.setFont('times', 'bold');
  doc.text(`( ${data.ksName} )`, 130, signY + 35);
  doc.setFont('times', 'normal');
  doc.text(`NIP. ${data.ksNip}`, 130, signY + 40);

  doc.addPage();
  doc.setFont('times', 'bold');
  doc.text('LAMPIRAN KEPUTUSAN KEPALA SEKOLAH', margin, margin);
  doc.text(`Nomor : ${data.skNumber}`, margin, margin + 6);

  const body = (data.skAppointees || []).map((p: any, i: number) => [i + 1, p.name, p.role, '']);

  autoTable(doc, {
    startY: margin + 20,
    head: [['No', 'Nama', 'Jabatan / Tugas', 'Keterangan']],
    body,
    theme: 'grid',
    styles: { font: 'times' },
  });

  doc.save('SK_Penetapan.pdf');
};

export const generateNotulenRapat = (data: any) => {
  const doc = new jsPDF();
  const margin = 20;

  doc.setFont('times', 'bold');
  doc.setFontSize(12);
  doc.text('PEMERINTAH KABUPATEN/KOTA', 105, margin, { align: 'center' });
  doc.text('DINAS PENDIDIKAN', 105, margin + 5, { align: 'center' });
  doc.setFontSize(14);
  doc.text((data.schoolName || 'SEKOLAH').toUpperCase(), 105, margin + 12, { align: 'center' });
  doc.setLineWidth(0.5);
  doc.line(margin, margin + 18, 190, margin + 18);

  let y = margin + 28;
  doc.setFontSize(14);
  doc.text('NOTULEN RAPAT', 105, y, { align: 'center' });

  doc.setFontSize(11);
  doc.setFont('times', 'normal');
  y += 12;

  doc.text('Hari / Tanggal', margin, y);
  doc.text(':', margin + 40, y);
  doc.text(data.date || '-', margin + 45, y);

  y += 6;
  doc.text('Waktu Pelaksanaan', margin, y);
  doc.text(':', margin + 40, y);
  doc.text(data.meetingTime || '08.00 WIB s/d Selesai', margin + 45, y);

  y += 6;
  doc.text('Tempat Rapat', margin, y);
  doc.text(':', margin + 40, y);
  doc.text(data.projectLocation || data.schoolName || '-', margin + 45, y);

  y += 6;
  doc.text('Acara / Agenda', margin, y);
  doc.text(':', margin + 40, y);
  const splitAgenda = doc.splitTextToSize(
    data.activityName || data.description || 'Rapat Koordinasi Kegiatan Sekolah',
    125
  );
  doc.text(splitAgenda, margin + 45, y);
  y += splitAgenda.length * 6;

  y += 2;
  doc.text('Pimpinan Rapat', margin, y);
  doc.text(':', margin + 40, y);
  doc.text(data.meetingLeader || data.ksName || '-', margin + 45, y);

  y += 6;
  doc.text('Notulis', margin, y);
  doc.text(':', margin + 40, y);
  doc.text(data.notulisName || data.trName || '-', margin + 45, y);

  y += 6;
  doc.text('Jumlah Peserta Hadir', margin, y);
  doc.text(':', margin + 40, y);
  doc.text(
    `${data.attendeeCount || (data.officials ? data.officials.length : '15')} Orang (Daftar Hadir Terlampir)`,
    margin + 45,
    y
  );

  y += 10;
  doc.setFont('times', 'bold');
  doc.text('HASIL RAPAT / KESEPAKATAN :', margin, y);

  y += 6;
  doc.setFont('times', 'normal');
  const meetingResult =
    data.reportResult ||
    data.meetingResult ||
    '1. Pembukaan rapat oleh Pimpinan Rapat.\n2. Pembahasan rencana pelaksanaan kegiatan BOSP.\n3. Menyepakati penyediaan konsumsi rapat sesuai standar BOSP 2026.\n4. Penutup dan doa bersama.';

  const splitResults = doc.splitTextToSize(meetingResult, 170);
  doc.text(splitResults, margin, y);

  y += splitResults.length * 6 + 15;

  doc.text(`${data.city || 'Tempat'}, ${data.date}`, 140, y);
  y += 6;
  doc.text('Mengetahui,', margin + 15, y);
  doc.text('Notulis Rapat,', 140, y);

  y += 5;
  doc.text('Pimpinan Rapat / Headmaster', margin + 15, y);

  y += 25;
  doc.setFont('times', 'bold');
  doc.text(`( ${data.meetingLeader || data.ksName || '...........................'} )`, margin + 15, y);
  doc.text(`( ${data.notulisName || data.trName || '...........................'} )`, 140, y);

  doc.setFont('times', 'normal');
  doc.text(`NIP. ${data.ksNip || '...........................'}`, margin + 15, y + 5);
  doc.text(`NIP. ${data.trNip || '...........................'}`, 140, y + 5);

  doc.save(`Notulen_Rapat_${(data.date || '').replace(/ /g, '_')}.pdf`);
};
