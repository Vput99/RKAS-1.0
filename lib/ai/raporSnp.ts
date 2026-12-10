import { Type } from '@google/genai';
import { AccountCodes, RaporIndicator, SnpAnalysisData, SnpRaporRow } from '../../types';
import { getAiInstance, getAiModel, parseAIResponse } from './core';
import { parseRaporCSV } from './raporParser';

export type SnpProgressCallback = (step: number, totalSteps: number, label: string) => void;

const buildSnpContext = (indicators: RaporIndicator[], targetYear: string) => {
  const prevYear = (parseInt(targetYear, 10) - 1).toString();

  let raporData: SnpRaporRow[] = [];
  const rawRaporText = typeof window !== 'undefined' ? localStorage.getItem('RAW_RAPOR_TEXT') || '' : '';
  if (rawRaporText) {
    try {
      raporData = parseRaporCSV(rawRaporText);
    } catch (e) {
      console.warn('Failed to programmatically parse RAW_RAPOR_TEXT CSV', e);
    }
  }

  if (raporData.length === 0) {
    raporData = indicators.map((ind) => {
      const deltaVal = (ind.score || 0) - (ind.prevScore || 0);
      return {
        no: ind.id,
        indikator: ind.label,
        skorTahunIni: ind.score || 0,
        skorTahunLalu: ind.prevScore || 0,
        delta: deltaVal,
        pencapaianSkor: ind.category || '',
        definisiCapaian: '',
        keterangan: `${deltaVal > 0 ? 'Naik' : deltaVal < 0 ? 'Turun' : 'Tetap'} ${Math.abs(deltaVal).toFixed(2)}`,
      };
    });
  }

  const formatRaporDataToText = (rows: SnpRaporRow[], indent = ''): string => {
    let result = '';
    rows.forEach((row) => {
      result += `${indent}- [${row.no}] ${row.indikator}: Skor ${row.skorTahunIni} (Tahun lalu: ${row.skorTahunLalu}, Delta: ${row.delta.toFixed(2)}, Capaian: ${row.pencapaianSkor})\n`;
      if (row.children && row.children.length > 0) {
        result += formatRaporDataToText(row.children, indent + '  ');
      }
    });
    return result;
  };

  const formattedRaporData = formatRaporDataToText(raporData);
  const rawRaporContext = formattedRaporData
    ? `
=============================================
DATA DETAIL RAPOR PENDIDIKAN ASLI (HIERARKIS):
=============================================
Berikut adalah data detail Rapor Pendidikan sekolah Anda yang diekstraksi dari file asli:
${formattedRaporData}
`
    : '';

  const indicatorsText = indicators
    .map(
      (i) =>
        `- ${i.id} ${i.label}: Skor ${i.score} (Kategori: ${i.category})` +
        (i.prevScore !== undefined ? `, Skor Tahun Lalu: ${i.prevScore}, Trend: ${i.trend}` : '')
    )
    .join('\n');

  const accountContext = Object.entries(AccountCodes)
    .map(([c, n]) => `- ${c}: ${n}`)
    .join('\n');

  return { prevYear, raporData, rawRaporContext, indicatorsText, accountContext };
};

type SnpContext = ReturnType<typeof buildSnpContext>;

const analyzeSnpPrioritas = async (
  targetYear: string,
  ctx: SnpContext
): Promise<{ success: boolean; data?: { ringkasan: string; prioritas: any[] }; error?: string; rawText?: string }> => {
  const ai = getAiInstance();
  if (!ai) return { success: false, error: 'API Key belum dikonfigurasi.' };

  const prompt = `Anda adalah Pakar Evaluasi Diri Sekolah (EDS) dan Analis Standar Nasional Pendidikan (SNP) Indonesia.

Target Tahun Anggaran: ${targetYear}
Tahun Rapor (data): ${ctx.prevYear}

DATA SKOR INDIKATOR RAPOR PENDIDIKAN:
${ctx.indicatorsText}
${ctx.rawRaporContext}

TUGAS: Buatkan RINGKASAN analisis mutu sekolah dan IDENTIFIKASI PRIORITAS MASALAH.

=============================================
RINGKASAN
=============================================
- Buatlah paragraf analisis umum kondisi mutu sekolah berdasarkan data rapor pendidikan di atas.

=============================================
PRIORITAS MASALAH (Identifikasi Prioritas Masalah)
=============================================
- PENTING (BUAT BANYAK BARIS - WAJIB ANTARA 8 HINGGA 12 BARIS): Anda WAJIB mengidentifikasi minimal 8 dan maksimal 12 prioritas masalah riil dari seluruh data indikator yang ada (terutama yang nilainya Rendah/Sedang atau mengalami penurunan skor/tren penurunan). Jangan membuat kurang dari 8 baris, dan jangan membuat lebih dari 12 baris. Jika masalah prioritas kurang dari 8, carilah sub-indikator lainnya yang nilainya Sedang atau mengalami penurunan trend (delta negatif) meskipun berkategori Baik, agar jumlah prioritas masalah mencapai antara 8 hingga 12 baris.
- PENTING (P5 DITIADAKAN): Program P5 (Projek Penguatan Profil Pelajar Pancasila) ditiadakan untuk sekolah ini. Jangan sekali-kali menyarankan program P5 atau Projek Profil Pancasila untuk mengatasi masalah Karakter (A.3) atau lainnya. Ganti dengan kegiatan alternatif berkarakter lain, seperti Pramuka, ekstrakurikuler kesenian, atau pembiasaan budaya sekolah.
- Identifikasi masalah prioritas berdasarkan kelemahan rapor pendidikan (skor rendah, kategori kurang, trend turun).
- Anda harus memberikan nilai skala prioritas 1-3 untuk Tingkat Prioritas dan Tingkat Urgensi, di mana angka 3 adalah yang paling urgent (paling penting/darurat), 2 sedang, dan 1 rendah.
- Jumlah adalah penjumlahan dari Tingkat Prioritas dan Tingkat Urgensi (Tingkat Prioritas + Tingkat Urgensi).
- Berikan Alasan logis mengapa permasalahan tersebut dipilih dan mengapa diberi bobot prioritas serta urgensi tersebut.
- Kolom wajib: no, snp, indikatorId, indikatorLabel, akarMasalahId, akarMasalahLabel, tingkatPrioritas, tingkatUrgensi, jumlah, alasan.

OUTPUT JSON:
{
  "ringkasan": "Paragraf analisis umum kondisi mutu sekolah...",
  "prioritas": [
    { "no": 1, "snp": "Standar Kelulusan", "indikatorId": "A.1", "indikatorLabel": "Kemampuan Literasi", "akarMasalahId": "A.1.1", "akarMasalahLabel": "Kompetensi membaca teks informasi", "tingkatPrioritas": 3, "tingkatUrgensi": 2, "jumlah": 5, "alasan": "Skor literasi termasuk rendah dan perlu penanganan segera..." }
  ]
}`;

  const schema = {
    type: Type.OBJECT,
    properties: {
      ringkasan: { type: Type.STRING },
      prioritas: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            no: { type: Type.NUMBER },
            snp: { type: Type.STRING },
            indikatorId: { type: Type.STRING },
            indikatorLabel: { type: Type.STRING },
            akarMasalahId: { type: Type.STRING },
            akarMasalahLabel: { type: Type.STRING },
            tingkatPrioritas: { type: Type.NUMBER },
            tingkatUrgensi: { type: Type.NUMBER },
            jumlah: { type: Type.NUMBER },
            alasan: { type: Type.STRING },
          },
          required: [
            'no',
            'snp',
            'indikatorId',
            'indikatorLabel',
            'akarMasalahId',
            'akarMasalahLabel',
            'tingkatPrioritas',
            'tingkatUrgensi',
            'jumlah',
            'alasan',
          ],
        },
      },
    },
    required: ['ringkasan', 'prioritas'],
  };

  try {
    const response = await ai.models.generateContent({
      model: getAiModel(),
      contents: [{ parts: [{ text: prompt }] }],
      config: {
        responseMimeType: 'application/json',
        responseSchema: schema,
        temperature: 0.0,
        maxOutputTokens: 8192,
      },
    });

    const responseText = response.text || '';
    const result = parseAIResponse(responseText);
    if (!result || !result.prioritas) {
      return {
        success: false,
        error: 'Tahap 1 (Prioritas): AI tidak mengembalikan format JSON yang valid.',
        rawText: responseText,
      };
    }
    return { success: true, data: { ringkasan: result.ringkasan || '', prioritas: result.prioritas } };
  } catch (error: any) {
    console.error('SNP Tahap 1 Error:', error);
    return { success: false, error: `Tahap 1 (Prioritas) gagal: ${error.message}` };
  }
};

const analyzeSnpRkt = async (
  targetYear: string,
  prioritasData: any[],
  ctx: SnpContext
): Promise<{ success: boolean; data?: { rkt: any[] }; error?: string; rawText?: string }> => {
  const ai = getAiInstance();
  if (!ai) return { success: false, error: 'API Key belum dikonfigurasi.' };

  const prioritasContext = prioritasData
    .map(
      (p) =>
        `- [No.${p.no}] SNP: ${p.snp} | Indikator: [${p.indikatorId}] ${p.indikatorLabel} | Akar Masalah: [${p.akarMasalahId}] ${p.akarMasalahLabel} | Prioritas: ${p.tingkatPrioritas}, Urgensi: ${p.tingkatUrgensi}, Jumlah: ${p.jumlah}`
    )
    .join('\n');

  const prompt = `Anda adalah Pakar Evaluasi Diri Sekolah (EDS) dan Analis Standar Nasional Pendidikan (SNP) Indonesia.

Target Tahun Anggaran: ${targetYear}
Tahun Rapor (data): ${ctx.prevYear}

DATA SKOR INDIKATOR RAPOR PENDIDIKAN:
${ctx.indicatorsText}

=============================================
HASIL IDENTIFIKASI PRIORITAS MASALAH (dari tahap sebelumnya):
=============================================
${prioritasContext}

=============================================
TUGAS: BUATKAN RENCANA KERJA TAHUNAN (RKT)
=============================================
- Hubungkan/petakan langsung RKT ini dengan ${prioritasData.length} Prioritas Masalah di atas. Jumlah baris RKT HARUS SAMA PERSIS dengan jumlah prioritas masalah (${prioritasData.length} baris).
- Setiap baris RKT harus memetakan ke satu prioritas masalah yang telah diidentifikasi.
- PENTING (P5 DITIADAKAN): Program P5 (Projek Penguatan Profil Pelajar Pancasila) ditiadakan. Jangan menyarankan program P5. Ganti dengan Pramuka, ekstrakurikuler kesenian, atau pembiasaan budaya sekolah.
- RKT harus menganalisis apakah kegiatan tersebut membutuhkan anggaran atau tidak (butuhBiaya = true / false).
- Kolom wajib: no, snp, indikatorId, indikatorLabel, akarMasalahId, akarMasalahLabel, kegiatanBenahi, penjelasanImplementasi, butuhBiaya, kodeArkas, kegiatanArkas, estimasiBiaya.
- Jika butuhBiaya = false, maka kodeArkas diisi string kosong "", kegiatanArkas diisi padanan kegiatannya (atau nama kegiatan non-ARKAS), dan estimasiBiaya diisi 0.
- Jika butuhBiaya = true, kodeArkas diisi kode kegiatan ARKAS (e.g. "04.05.14", "05.02.02", "03.03", "06.05.06") yang relevan, kegiatanArkas diisi padanan nama kegiatan belanja ARKAS, dan estimasiBiaya diisi estimasi nominalnya.

OUTPUT JSON:
{
  "rkt": [
    { "no": 1, "snp": "Standar Kelulusan", "indikatorId": "A.1", "indikatorLabel": "Kemampuan Literasi", "akarMasalahId": "A.1.1", "akarMasalahLabel": "Kompetensi membaca teks informasi", "kegiatanBenahi": "Pelatihan strategi literasi...", "penjelasanImplementasi": "Guru mendapat pelatihan metode membaca aktif...", "butuhBiaya": true, "kodeArkas": "04.05.14", "kegiatanArkas": "Peningkatan Kompetensi Guru", "estimasiBiaya": 5000000 }
  ]
}`;

  const schema = {
    type: Type.OBJECT,
    properties: {
      rkt: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            no: { type: Type.NUMBER },
            snp: { type: Type.STRING },
            indikatorId: { type: Type.STRING },
            indikatorLabel: { type: Type.STRING },
            akarMasalahId: { type: Type.STRING },
            akarMasalahLabel: { type: Type.STRING },
            kegiatanBenahi: { type: Type.STRING },
            penjelasanImplementasi: { type: Type.STRING },
            butuhBiaya: { type: Type.BOOLEAN },
            kodeArkas: { type: Type.STRING },
            kegiatanArkas: { type: Type.STRING },
            estimasiBiaya: { type: Type.NUMBER },
          },
          required: [
            'no',
            'snp',
            'indikatorId',
            'indikatorLabel',
            'akarMasalahId',
            'akarMasalahLabel',
            'kegiatanBenahi',
            'penjelasanImplementasi',
            'butuhBiaya',
            'kodeArkas',
            'kegiatanArkas',
            'estimasiBiaya',
          ],
        },
      },
    },
    required: ['rkt'],
  };

  try {
    const response = await ai.models.generateContent({
      model: getAiModel(),
      contents: [{ parts: [{ text: prompt }] }],
      config: {
        responseMimeType: 'application/json',
        responseSchema: schema,
        temperature: 0.0,
        maxOutputTokens: 8192,
      },
    });

    const responseText = response.text || '';
    const result = parseAIResponse(responseText);
    if (!result || !result.rkt) {
      return {
        success: false,
        error: 'Tahap 2 (RKT): AI tidak mengembalikan format JSON yang valid.',
        rawText: responseText,
      };
    }
    return { success: true, data: { rkt: result.rkt } };
  } catch (error: any) {
    console.error('SNP Tahap 2 Error:', error);
    return { success: false, error: `Tahap 2 (RKT) gagal: ${error.message}` };
  }
};

const analyzeSnpRkas = async (
  targetYear: string,
  rktData: any[],
  ctx: SnpContext
): Promise<{ success: boolean; data?: { rkas: any[] }; error?: string; rawText?: string }> => {
  const ai = getAiInstance();
  if (!ai) return { success: false, error: 'API Key belum dikonfigurasi.' };

  const rktBerbiaya = rktData.filter((r) => r.butuhBiaya === true && r.estimasiBiaya > 0);
  if (rktBerbiaya.length === 0) {
    return { success: true, data: { rkas: [] } };
  }

  const rktContext = rktBerbiaya
    .map(
      (r) =>
        `- [No.${r.no}] SNP: ${r.snp} | Kegiatan: ${r.kegiatanBenahi} | Penjelasan: ${r.penjelasanImplementasi} | Kode ARKAS: ${r.kodeArkas} | Kegiatan ARKAS: ${r.kegiatanArkas} | Estimasi: Rp${r.estimasiBiaya.toLocaleString('id-ID')}`
    )
    .join('\n');

  const prompt = `Anda adalah Pakar Evaluasi Diri Sekolah (EDS) dan Analis Standar Nasional Pendidikan (SNP) Indonesia.

Target Tahun Anggaran: ${targetYear}

=============================================
DAFTAR KEGIATAN RKT YANG MEMBUTUHKAN BIAYA (dari tahap sebelumnya):
=============================================
${rktContext}

=============================================
TUGAS: BUATKAN RKAS (Rencana Kegiatan dan Anggaran Sekolah)
=============================================
- Rincikan SETIAP kegiatan RKT berbiaya di atas menjadi rincian barang/jasa spesifik (lembar kerja rancangan ARKAS).
- Jumlah baris RKAS = jumlah kegiatan RKT berbiaya di atas (${rktBerbiaya.length} baris).
- Kolom utama: no, snp, kegiatanBenahi, penjelasanImplementasi, kodeArkas, kegiatanArkas, totalBiaya.
- Setiap kegiatan harus memiliki array "items" berisi detail barang/jasa yang akan dibelanjakan:
  - uraian (Uraian Kegiatan ARKAS, e.g. "Pembelian ATK", "Honor Narasumber")
  - bulan (Bulan Dianggarkan, e.g. "Agustus", "Maret")
  - volume (Jumlah barang/jasa, e.g. 10, 5)
  - satuan (e.g. "rim", "paket", "eks", "OJ")
  - hargaSatuan (nominal per unit)
  - jumlah (Total biaya = volume x hargaSatuan)
  - sumberAnggaran (e.g. "BOSP")
  - kodeRekening (Gunakan HANYA kode rekening resmi dari daftar di bawah)
- Gunakan HANYA kode rekening dari daftar berikut:
${ctx.accountContext}
- Harga harus REALISTIS untuk sekolah SD di Indonesia (contoh: ATK ~Rp50.000-500.000, Honor Narasumber ~Rp300.000-500.000/OJ, Konsumsi ~Rp25.000-50.000/orang).

OUTPUT JSON:
{
  "rkas": [
    {
      "no": 1,
      "snp": "Standar Kelulusan",
      "kegiatanBenahi": "Pelatihan strategi literasi...",
      "penjelasanImplementasi": "Guru mendapat pelatihan metode membaca aktif...",
      "kodeArkas": "04.05.14",
      "kegiatanArkas": "Peningkatan Kompetensi Guru",
      "totalBiaya": 5000000,
      "items": [
        { "uraian": "Honor Narasumber", "bulan": "Agustus", "volume": 6, "satuan": "OJ", "hargaSatuan": 500000, "jumlah": 3000000, "sumberAnggaran": "BOSP", "kodeRekening": "5.1.02.02.01.0003" },
        { "uraian": "Konsumsi Peserta", "bulan": "Agustus", "volume": 20, "satuan": "orang", "hargaSatuan": 50000, "jumlah": 1000000, "sumberAnggaran": "BOSP", "kodeRekening": "5.1.02.01.01.0053" }
      ]
    }
  ]
}`;

  const schema = {
    type: Type.OBJECT,
    properties: {
      rkas: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            no: { type: Type.NUMBER },
            snp: { type: Type.STRING },
            kegiatanBenahi: { type: Type.STRING },
            penjelasanImplementasi: { type: Type.STRING },
            kodeArkas: { type: Type.STRING },
            kegiatanArkas: { type: Type.STRING },
            totalBiaya: { type: Type.NUMBER },
            items: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  uraian: { type: Type.STRING },
                  bulan: { type: Type.STRING },
                  volume: { type: Type.NUMBER },
                  satuan: { type: Type.STRING },
                  hargaSatuan: { type: Type.NUMBER },
                  jumlah: { type: Type.NUMBER },
                  sumberAnggaran: { type: Type.STRING },
                  kodeRekening: { type: Type.STRING },
                },
                required: [
                  'uraian',
                  'bulan',
                  'volume',
                  'satuan',
                  'hargaSatuan',
                  'jumlah',
                  'sumberAnggaran',
                  'kodeRekening',
                ],
              },
            },
          },
          required: [
            'no',
            'snp',
            'kegiatanBenahi',
            'penjelasanImplementasi',
            'kodeArkas',
            'kegiatanArkas',
            'totalBiaya',
            'items',
          ],
        },
      },
    },
    required: ['rkas'],
  };

  try {
    const response = await ai.models.generateContent({
      model: getAiModel(),
      contents: [{ parts: [{ text: prompt }] }],
      config: {
        responseMimeType: 'application/json',
        responseSchema: schema,
        temperature: 0.0,
        maxOutputTokens: 8192,
      },
    });

    const responseText = response.text || '';
    const result = parseAIResponse(responseText);
    if (!result || !result.rkas) {
      return {
        success: false,
        error: 'Tahap 3 (RKAS): AI tidak mengembalikan format JSON yang valid.',
        rawText: responseText,
      };
    }
    return { success: true, data: { rkas: result.rkas } };
  } catch (error: any) {
    console.error('SNP Tahap 3 Error:', error);
    return { success: false, error: `Tahap 3 (RKAS) gagal: ${error.message}` };
  }
};

export const analyzeRaporSnp = async (
  indicators: RaporIndicator[],
  targetYear: string,
  onProgress?: SnpProgressCallback
): Promise<{ success: boolean; data?: SnpAnalysisData; error?: string; rawText?: string }> => {
  const ai = getAiInstance();
  if (!ai) return { success: false, error: 'API Key belum dikonfigurasi di Settings.' };

  const ctx = buildSnpContext(indicators, targetYear);

  onProgress?.(1, 3, 'Mengidentifikasi Prioritas Masalah...');
  const step1 = await analyzeSnpPrioritas(targetYear, ctx);
  if (!step1.success || !step1.data) {
    return {
      success: false,
      error: step1.error || 'Tahap 1 (Prioritas) gagal.',
      rawText: step1.rawText,
    };
  }

  onProgress?.(2, 3, 'Menyusun Rencana Kerja Tahunan (RKT)...');
  const step2 = await analyzeSnpRkt(targetYear, step1.data.prioritas, ctx);
  if (!step2.success || !step2.data) {
    return {
      success: false,
      error: step2.error || 'Tahap 2 (RKT) gagal.',
      rawText: step2.rawText,
    };
  }

  onProgress?.(3, 3, 'Merincikan Anggaran RKAS...');
  const step3 = await analyzeSnpRkas(targetYear, step2.data.rkt, ctx);
  if (!step3.success || !step3.data) {
    return {
      success: false,
      error: step3.error || 'Tahap 3 (RKAS) gagal.',
      rawText: step3.rawText,
    };
  }

  const analysis: SnpAnalysisData = {
    year: targetYear,
    generatedAt: new Date().toISOString(),
    ringkasan: step1.data.ringkasan,
    rapor: ctx.raporData,
    prioritas: step1.data.prioritas,
    rkt: step2.data.rkt,
    rkas: step3.data.rkas,
  };

  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem('LAST_RAW_SNP_RESPONSE', JSON.stringify(analysis, null, 2));
    } catch {
      // Abaikan jika kapasitas localStorage penuh.
    }
  }

  return { success: true, data: analysis };
};
