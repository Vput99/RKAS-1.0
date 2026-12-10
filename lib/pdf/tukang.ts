import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { getTerbilang } from '../evidenceRules';
import { parseCurrency } from './helpers';

export const generateAbsensiTukang = (data: any) => {
  const doc = new jsPDF();
  const margin = 20;

  doc.setFont('times', 'bold');
  doc.setFontSize(14);
  doc.text('DAFTAR HADIR PEKERJA', 105, margin, { align: 'center' });
  doc.setFontSize(12);
  doc.text(`KEGIATAN: ${data.activityName || '..........................'}`, 105, margin + 6, { align: 'center' });

  const body = (data.workers || []).map((w: any, i: number) => [i + 1, w.name, w.role, '', '', '', '']);

  autoTable(doc, {
    startY: margin + 20,
    head: [['No', 'Nama', 'Jabatan', 'H1', 'H2', 'H3', 'Total']],
    body,
    theme: 'grid',
    styles: { font: 'times', fontSize: 10, cellPadding: 3, lineWidth: 0.1 },
  });

  const finalY = (doc as any).lastAutoTable.finalY + 10;
  doc.text(`${data.city}, ${data.date}`, 140, finalY);
  doc.text('Kepala Sekolah', 140, finalY + 6);
  doc.text(`( ${data.ksName} )`, 140, finalY + 30);

  doc.save('Absensi_Tukang.pdf');
};

export const generateUpahTukang = (data: any) => {
  const doc = new jsPDF('l');

  doc.setFont('times', 'bold');
  doc.setFontSize(12);
  doc.text('KOP SURAT / SEKOLAH', 148, 15, { align: 'center' });
  doc.text(data.schoolName || 'SD Negeri Tempurejo 1', 148, 22, { align: 'center' });

  doc.setFontSize(18);
  doc.text('ROOLSTAAT', 148, 30, { align: 'center' });

  doc.setFontSize(11);
  doc.setFont('times', 'normal');
  doc.text(`Nama Kegiatan: ${data.activityName || 'Rehab Tempat Parkir dan Kamar Mandi'}`, 15, 42);

  const monthYear = data.monthYear || 'Maret 2026';
  const daysArr = Array.from({ length: 31 }, (_, i) => (i + 1).toString());

  const head = [
    [
      { content: 'No', rowSpan: 2, styles: { halign: 'center', valign: 'middle' } },
      { content: 'nama', rowSpan: 2, styles: { halign: 'center', valign: 'middle' } },
      { content: 'Pekerjaan', rowSpan: 2, styles: { halign: 'center', valign: 'middle' } },
      { content: `Bulan : ${monthYear}`, colSpan: 31, styles: { halign: 'center', fillColor: [240, 240, 240] } },
      { content: 'Hari\nKerja', rowSpan: 2, styles: { halign: 'center', valign: 'middle' } },
      { content: 'upah /\nHari', rowSpan: 2, styles: { halign: 'center', valign: 'middle' } },
      { content: 'Upah Total', rowSpan: 2, styles: { halign: 'center', valign: 'middle' } },
      { content: 'Keterangan', rowSpan: 2, styles: { halign: 'center', valign: 'middle' } },
    ],
    daysArr.map((day) => ({ content: day, styles: { halign: 'center', cellPadding: 1 } })),
  ];

  let sumTotalUpah = 0;

  const body: any[] = (data.workers || []).map((w: any, i: number) => {
    const upahHari = parseCurrency(w.dailyWage || w.salary || 100000);

    let hariKerja = 0;
    const daysMarks = daysArr.map((day) => {
      const mark = w.attendance && w.attendance[day] ? 'x' : w.days && Number(day) <= w.days ? 'x' : '';
      if (mark === 'x') hariKerja++;
      return mark;
    });

    if (hariKerja === 0 && w.days) {
      hariKerja = w.days;
      for (let j = 0; j < hariKerja; j++) daysMarks[j] = 'x';
    }

    const upahTotal = hariKerja * upahHari;
    sumTotalUpah += upahTotal;

    return [
      (i + 1).toString(),
      w.name || '............',
      w.role || 'Tukang',
      ...daysMarks,
      hariKerja.toString(),
      new Intl.NumberFormat('id-ID').format(upahHari),
      new Intl.NumberFormat('id-ID').format(upahTotal),
      '',
    ];
  });

  body.push([
    { content: 'Jumlah Total', colSpan: 36, styles: { halign: 'right', fontStyle: 'bold', fontSize: 9 } },
    { content: new Intl.NumberFormat('id-ID').format(sumTotalUpah), styles: { halign: 'right', fontStyle: 'bold' } },
    { content: '', styles: { halign: 'center' } },
  ]);

  const terbilangStr = getTerbilang(sumTotalUpah);

  body.push([
    {
      content: `Terbilang : # ${terbilangStr} #`,
      colSpan: 38,
      styles: { halign: 'center', fontStyle: 'italic', cellPadding: 4, fontSize: 11, textColor: [0, 0, 0] },
    },
  ]);

  const colStyles: any = {
    0: { cellWidth: 8, halign: 'center' },
    1: { cellWidth: 35 },
    2: { cellWidth: 20 },
    34: { cellWidth: 10, halign: 'center' },
    35: { cellWidth: 25, halign: 'right' },
    36: { cellWidth: 30, halign: 'right' },
    37: { cellWidth: 15 },
  };
  for (let i = 0; i < 31; i++) colStyles[i + 3] = { cellWidth: 5.2, halign: 'center', cellPadding: 0.5 };

  autoTable(doc, {
    startY: 48,
    margin: { left: 10, right: 10 },
    head: head as any,
    body,
    theme: 'grid',
    styles: { font: 'times', fontSize: 8, cellPadding: 1, lineWidth: 0.1, lineColor: [0, 0, 0] },
    headStyles: { fillColor: [240, 240, 240], textColor: 20, lineWidth: 0.1, lineColor: [0, 0, 0] },
    columnStyles: colStyles,
  });

  const finalY = (doc as any).lastAutoTable.finalY + 5;

  doc.setFont('times', 'normal');
  doc.setFontSize(9);
  doc.text('- Yang bertanda tangan di bawah ini menerangkan bahwa', 15, finalY + 6);
  doc.text('  upah-upah tersebut telah dibayarkan kepada masing-masing', 15, finalY + 10);
  doc.text('  orang yang berhak menerimanya.', 15, finalY + 14);
  doc.text('- Dibayarkan di hadapan kami', 15, finalY + 20);
  doc.text('Note : Cap Jempol dibaliknya', 15, finalY + 26);

  let lastDateStr = '31 Maret 2026';
  if (monthYear) {
    const m = monthYear.toLowerCase();
    let lastDay = '31';
    if (m.includes('feb')) lastDay = '28';
    else if (m.includes('apr') || m.includes('jun') || m.includes('sep') || m.includes('nov')) lastDay = '30';
    lastDateStr = `${lastDay} ${monthYear}`;
  }

  const rightAlignBase = 220;
  doc.text(`${data.city || 'Kediri'}, ${lastDateStr}`, rightAlignBase, finalY + 6);
  doc.text('Kepala Sekolah', rightAlignBase, finalY + 11);

  doc.setFont('times', 'bold');
  doc.text(data.ksName || 'Nita Ekaningkarti Adji, S.Pd', rightAlignBase, finalY + 26);
  doc.setFont('times', 'normal');
  doc.text(`NIP. ${data.ksNip || '19860213 201409 2 002'}`, rightAlignBase, finalY + 30);

  doc.save('Roolstaat_Upah_Tukang.pdf');
};
