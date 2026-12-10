import jsPDF from 'jspdf';
import { formatIdr, parseCurrency } from './helpers';

export const generateSPK = (data: any) => {
  const doc = new jsPDF();
  const margin = 20;

  doc.setFont('times', 'bold');
  doc.setFontSize(14);
  doc.text('SURAT PERINTAH KERJA (SPK)', 105, margin, { align: 'center' });
  doc.setFontSize(12);
  doc.text(`NOMOR : ${data.spkNumber}`, 105, margin + 6, { align: 'center' });

  doc.setFont('times', 'normal');
  doc.setFontSize(11);

  let y = margin + 20;
  doc.text('Yang bertanda tangan di bawah ini:', margin, y);
  y += 8;
  doc.text('1. Nama', margin, y);
  doc.text(`: ${data.ksName}`, margin + 40, y);
  y += 6;
  doc.text('   Jabatan', margin, y);
  doc.text(': Kepala Sekolah', margin + 40, y);
  y += 6;
  doc.text('   Selanjutnya disebut PIHAK PERTAMA.', margin, y);

  y += 10;
  doc.text('2. Nama', margin, y);
  doc.text(`: ${data.contractorName}`, margin + 40, y);
  y += 6;
  doc.text('   Pekerjaan', margin, y);
  doc.text(`: ${data.contractorRole}`, margin + 40, y);
  y += 6;
  doc.text('   Selanjutnya disebut PIHAK KEDUA.', margin, y);

  y += 10;
  const content = `PIHAK PERTAMA memerintahkan PIHAK KEDUA untuk melaksanakan pekerjaan: ${data.description || '.........................'} di ${data.projectLocation}.`;
  const splitContent = doc.splitTextToSize(content, 170);
  doc.text(splitContent, margin, y);
  y += splitContent.length * 6 + 4;

  const formattedAmount = data.amount ? formatIdr(parseCurrency(data.amount)) : 'Rp ....................';
  doc.text(`Nilai Pekerjaan : ${formattedAmount}`, margin, y);

  y += 20;
  doc.text('PIHAK KEDUA', margin + 20, y, { align: 'center' });
  doc.text('PIHAK PERTAMA', 150, y, { align: 'center' });

  y += 25;
  doc.setFont('times', 'bold');
  doc.text(`( ${data.contractorName} )`, margin + 20, y, { align: 'center' });
  doc.text(`( ${data.ksName} )`, 150, y, { align: 'center' });

  doc.save('SPK.pdf');
};

export const generateMOU = (data: any) => {
  const doc = new jsPDF();
  const margin = 20;

  doc.setFont('times', 'bold');
  doc.setFontSize(14);
  doc.text('PERJANJIAN KERJASAMA', 105, margin, { align: 'center' });
  doc.setFontSize(12);
  doc.text(`NOMOR : ${data.mouNumber}`, 105, margin + 6, { align: 'center' });

  doc.setFont('times', 'normal');
  doc.setFontSize(11);

  let y = margin + 20;
  doc.text('Antara:', margin, y);
  y += 8;
  doc.text(`1. ${data.ksName} (Kepala Sekolah) sebagai PIHAK PERTAMA.`, margin, y);
  y += 8;
  doc.text(`2. ${data.contractorName} (${data.contractorRole}) sebagai PIHAK KEDUA.`, margin, y);

  y += 10;
  const content = `Kedua belah pihak sepakat bekerjasama dalam: ${data.description || '.........................'}.`;
  doc.text(doc.splitTextToSize(content, 170), margin, y);

  y += 30;
  doc.text('PIHAK KEDUA', margin + 20, y, { align: 'center' });
  doc.text('PIHAK PERTAMA', 150, y, { align: 'center' });

  y += 25;
  doc.setFont('times', 'bold');
  doc.text(`( ${data.contractorName} )`, margin + 20, y, { align: 'center' });
  doc.text(`( ${data.ksName} )`, 150, y, { align: 'center' });

  doc.save('MOU.pdf');
};
