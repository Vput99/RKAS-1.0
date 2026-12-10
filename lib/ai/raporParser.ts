import { RaporIndicator, SnpRaporRow } from '../../types';

const CODE_REGEX = /^[A-Z]\.[0-9]+(\.[0-9]+)*$/;
const CATEGORY_KEYWORDS = ['baik', 'sedang', 'kurang', 'tinggi', 'rendah', 'mencapai', 'belum'];

const parseRowCells = (cells: string[]): SnpRaporRow | null => {
  let idIdx = -1;
  for (let i = 0; i < cells.length; i++) {
    const normalized = cells[i].replace(/\s/g, '').replace(/\.$/, '');
    if (CODE_REGEX.test(normalized) && normalized.length > 2) {
      idIdx = i;
      break;
    }
  }

  if (idIdx === -1) return null;

  const no = cells[idIdx].replace(/\s/g, '').replace(/\.$/, '');
  const indikator = (cells[idIdx + 1] || '').trim();
  const lowerIndikator = indikator.toLowerCase();
  if (lowerIndikator.includes('indikator') || lowerIndikator.includes('nama')) {
    return null;
  }

  const numericCells: number[] = [];
  const otherCells: string[] = [];

  for (let i = idIdx + 2; i < cells.length; i++) {
    const cellStr = cells[i].trim();
    if (!cellStr) continue;

    const clean = cellStr.replace(/%/g, '').replace(/,/g, '.').replace(/\s/g, '');
    const num = parseFloat(clean);

    if (!isNaN(num) && /^-?\d+(\.\d+)?$/.test(clean)) {
      numericCells.push(num);
    } else {
      otherCells.push(cellStr);
    }
  }

  const skorTahunIni = numericCells.length > 0 ? numericCells[0] : 0;
  const skorTahunLalu = numericCells.length > 1 ? numericCells[1] : 0;
  const delta = numericCells.length > 2 ? numericCells[2] : skorTahunIni - skorTahunLalu;

  const catCell = otherCells.find(
    (c) => CATEGORY_KEYWORDS.some((kw) => c.toLowerCase().includes(kw)) && c.length < 100
  );
  const pencapaianSkor = catCell || otherCells[0] || '';

  const definisiCapaian =
    otherCells.length > 0 ? [...otherCells].sort((a, b) => b.length - a.length)[0] : '';

  const trendCell = otherCells.find((c) => {
    const lower = c.toLowerCase();
    return lower.includes('naik') || lower.includes('turun') || lower.includes('tetap');
  });
  const keterangan =
    trendCell || `${delta > 0 ? 'Naik' : delta < 0 ? 'Turun' : 'Tetap'} ${Math.abs(delta).toFixed(2)}`;

  return {
    no,
    indikator,
    skorTahunIni,
    skorTahunLalu,
    delta,
    pencapaianSkor,
    definisiCapaian,
    keterangan,
  };
};

const groupRowsByHierarchy = (allRows: SnpRaporRow[]): SnpRaporRow[] => {
  const uniqueRows: SnpRaporRow[] = [];
  const seenCodes = new Set<string>();

  allRows.forEach((row) => {
    if (!seenCodes.has(row.no)) {
      seenCodes.add(row.no);
      uniqueRows.push(row);
    }
  });

  const parents: SnpRaporRow[] = [];
  const childrenMap = new Map<string, SnpRaporRow[]>();

  uniqueRows.forEach((row) => {
    const parts = row.no.split('.');
    if (parts.length === 2) {
      parents.push(row);
    } else if (parts.length > 2) {
      const parentNo = parts.slice(0, 2).join('.');
      const list = childrenMap.get(parentNo) || [];
      list.push(row);
      childrenMap.set(parentNo, list);
    }
  });

  parents.forEach((parent) => {
    const children = childrenMap.get(parent.no);
    if (children) {
      parent.children = children;
    }
  });

  return parents;
};

export const parseRaporGrid = (grid: any[][]): SnpRaporRow[] => {
  const allRows: SnpRaporRow[] = [];

  grid.forEach((row) => {
    if (!Array.isArray(row) || row.length === 0) return;
    const stringCells = row.map((cell) =>
      cell === null || cell === undefined ? '' : String(cell)
    );
    const parsed = parseRowCells(stringCells);
    if (parsed) allRows.push(parsed);
  });

  return groupRowsByHierarchy(allRows);
};

export const parseRaporCSV = (csvText: string): SnpRaporRow[] => {
  const lines = csvText.split('\n');
  const allRows: SnpRaporRow[] = [];

  lines.forEach((line) => {
    if (!line.trim()) return;

    const commaCount = (line.match(/,/g) || []).length;
    const semiCount = (line.match(/;/g) || []).length;
    const separator = semiCount > commaCount ? ';' : ',';

    const cells: string[] = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === separator && !inQuotes) {
        cells.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }
    cells.push(current.trim());

    const cleanCells = cells.map((cell) => cell.replace(/^["']|["']$/g, '').trim());
    const parsed = parseRowCells(cleanCells);
    if (parsed) allRows.push(parsed);
  });

  return groupRowsByHierarchy(allRows);
};

export const flattenRaporToIndicators = (rows: SnpRaporRow[]): RaporIndicator[] => {
  const result: RaporIndicator[] = [];

  const getCategory = (score: number): 'Baik' | 'Sedang' | 'Kurang' => {
    if (score >= 70) return 'Baik';
    if (score >= 50) return 'Sedang';
    return 'Kurang';
  };

  const traverse = (list: SnpRaporRow[]) => {
    list.forEach((row) => {
      const deltaVal = row.delta;
      result.push({
        id: row.no,
        label: row.indikator,
        score: row.skorTahunIni,
        prevScore: row.skorTahunLalu,
        trend: deltaVal > 0 ? 'naik' : deltaVal < 0 ? 'turun' : 'tetap',
        category: getCategory(row.skorTahunIni),
      });
      if (row.children && row.children.length > 0) {
        traverse(row.children);
      }
    });
  };

  traverse(rows);
  return result;
};
