import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { getTerbilang } from '../evidenceRules';
import { formatIdr, parseCurrency } from './helpers';

export const generateKuitansi = (data: any) => {
  const doc = new jsPDF('l', 'mm', 'a5');

  doc.setLineWidth(1);
  doc.rect(10, 10, 190, 128);

  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('KUITANSI PEMBAYARAN', 105, 25, { align: 'center' });

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Tahun Anggaran : ${data.year}`, 150, 35);
  doc.text('No. Bukti : .....................', 150, 40);
  doc.text('Mata Anggaran : .....................', 150, 45);

  const startY = 55;
  const gap = 10;

  doc.text('Sudah Terima Dari', 20, startY);
  doc.text(':', 60, startY);
  doc.text(`Bendahara BOS ${data.schoolName}`, 65, startY);

  doc.text('Uang Sejumlah', 20, startY + gap);
  doc.text(':', 60, startY + gap);
  doc.setFont('helvetica', 'bolditalic');
  const nominalStr = data.amount
    ? formatIdr(parseCurrency(data.amount))
    : 'Rp ..................................................';
  doc.text(nominalStr, 65, startY + gap);

  doc.setFont('helvetica', 'normal');
  doc.text('Untuk Pembayaran', 20, startY + gap * 2);
  doc.text(':', 60, startY + gap * 2);

  const splitDesc = doc.splitTextToSize(
    data.description || '..........................................................................................',
    120
  );
  doc.text(splitDesc, 65, startY + gap * 2);

  const terbilangY = startY + gap * 2 + splitDesc.length * 5 + 5;
  doc.text('Terbilang', 20, terbilangY);
  doc.text(':', 60, terbilangY);
  doc.setFont('helvetica', 'bold');

  const displayTerbilang = data.terbilang || getTerbilang(parseCurrency(data.amount));
  const splitTerbilang = doc.splitTextToSize(`# ${displayTerbilang} #`, 120);
  doc.text(splitTerbilang, 65, terbilangY);

  const signY = 110;
  doc.setFont('helvetica', 'normal');
  doc.text('Setuju Dibayar,', 30, signY, { align: 'center' });
  doc.text('Kepala Sekolah', 30, signY + 5, { align: 'center' });
  doc.text('Lunas Dibayar,', 105, signY, { align: 'center' });
  doc.text('Bendahara', 105, signY + 5, { align: 'center' });

  doc.text(`${data.city}, ${data.date}`, 170, signY - 5, { align: 'center' });
  doc.text('Yang Menerima,', 170, signY, { align: 'center' });

  doc.setFont('helvetica', 'bold');
  doc.text(data.ksName || '( ........................... )', 30, signY + 25, { align: 'center' });
  doc.text(data.trName || '( ........................... )', 105, signY + 25, { align: 'center' });
  doc.text(data.receiver || '( ........................... )', 170, signY + 25, { align: 'center' });

  doc.save(`Kuitansi_${data.description ? data.description.substring(0, 10) : 'Kosong'}.pdf`);
};

export const generateNotaKonsumsi = (data: any) => {
  const doc = new jsPDF();
  const margin = 20;

  doc.setFont('times', 'bold');
  doc.setFontSize(14);
  doc.text('NOTA RINCIAN BELANJA KONSUMSI / MAMIN', 105, margin, { align: 'center' });
  doc.setFontSize(11);
  doc.setFont('times', 'normal');
  doc.text('Sesuai Ketentuan Juknis BOSP Tahun 2026', 105, margin + 6, { align: 'center' });

  doc.setLineWidth(0.3);
  doc.line(margin, margin + 10, 190, margin + 10);

  let y = margin + 18;
  doc.text(`Nama Sekolah / Satdik : ${data.schoolName || '-'}`, margin, y);
  doc.text(`No. Nota / Bukti       : ${data.spkNumber || '.....................'}`, 130, y);

  y += 6;
  doc.text(`Nama Kegiatan        : ${data.activityName || data.description || 'Rapat / Kegiatan Sekolah'}`, margin, y);
  doc.text(`Tanggal Transaksi    : ${data.date}`, 130, y);

  y += 6;
  doc.text(
    `Penyedia / Katering  : ${data.receiver || data.contractorName || 'Katering / Rumah Makan Local UMKM'}`,
    margin,
    y
  );

  const totalVal = parseCurrency(data.amount);
  const count = data.attendeeCount || 15;

  const items =
    data.maminItems && data.maminItems.length > 0
      ? data.maminItems
      : totalVal > 0
        ? [
            {
              menu: `Paket Makan Siang & Snack (${data.activityName || data.description || 'Konsumsi Kegiatan'})`,
              qty: count,
              unit: 'Paket / Box',
              price: Math.floor(totalVal / count),
            },
          ]
        : [
            {
              menu: 'Makan Siang Prasmanan / Box (Nasi, Lauk Utama, Sayur, Buah)',
              qty: count,
              unit: 'Porsi',
              price: 25000,
            },
            {
              menu: 'Snack Rapat (Kue 3 Macam + Mineral)',
              qty: count,
              unit: 'Kotak',
              price: 10000,
            },
          ];

  let totalNominal = 0;
  const body = items.map((it: any, idx: number) => {
    const qty = Number(it.qty) || 1;
    const price = parseCurrency(it.price) || 0;
    const subtotal = qty * price;
    totalNominal += subtotal;
    return [idx + 1, it.menu, `${qty} ${it.unit || 'Porsi'}`, formatIdr(price), formatIdr(subtotal)];
  });

  const displayTotal = totalVal > 0 ? totalVal : totalNominal;

  body.push([
    { content: 'TOTAL JUMLAH BELANJA KONSUMSI', colSpan: 4, styles: { halign: 'right', fontStyle: 'bold' } },
    { content: formatIdr(displayTotal), styles: { halign: 'right', fontStyle: 'bold' } },
  ]);

  autoTable(doc, {
    startY: y + 8,
    head: [['No', 'Rincian Menu Konsumsi', 'Banyaknya', 'Harga Satuan', 'Jumlah (Rp)']],
    body,
    theme: 'grid',
    styles: { font: 'times', fontSize: 10, cellPadding: 3, lineWidth: 0.1, lineColor: 0 },
    columnStyles: {
      0: { cellWidth: 10, halign: 'center' },
      1: { cellWidth: 80 },
      2: { cellWidth: 25, halign: 'center' },
      3: { cellWidth: 25, halign: 'right' },
      4: { cellWidth: 30, halign: 'right' },
    },
  });

  const finalY = (doc as any).lastAutoTable.finalY + 8;

  doc.setFont('times', 'bolditalic');
  doc.text(`Terbilang: # ${getTerbilang(displayTotal)} #`, margin, finalY);

  const signY = finalY + 12;
  doc.setFont('times', 'normal');
  doc.text('Setuju Dibayar,', margin, signY);
  doc.text('Lunas Dibayar,', 85, signY);
  doc.text(`${data.city || 'Tempat'}, ${data.date}`, 145, signY - 5);
  doc.text('Penyedia / Katering,', 145, signY);

  doc.text('Kepala Sekolah', margin, signY + 5);
  doc.text('Bendahara Sekolah', 85, signY + 5);

  doc.setFont('times', 'bold');
  doc.text(`( ${data.ksName || '...........................'} )`, margin, signY + 28);
  doc.text(`( ${data.trName || '...........................'} )`, 85, signY + 28);
  doc.text(`( ${data.receiver || data.contractorName || '...........................'} )`, 145, signY + 28);

  doc.setFont('times', 'normal');
  doc.text(`NIP. ${data.ksNip || '...........................'}`, margin, signY + 33);
  doc.text(`NIP. ${data.trNip || '...........................'}`, 85, signY + 33);

  doc.save(`Nota_Konsumsi_${(data.date || '').replace(/ /g, '_')}.pdf`);
};
