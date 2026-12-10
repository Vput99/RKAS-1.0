export const parseCurrency = (val: unknown): number => {
  if (typeof val === 'number') return val;
  if (!val) return 0;
  const cleaned = String(val).replace(/[^0-9,-]+/g, '').replace(',', '.');
  return parseFloat(cleaned) || 0;
};

export const formatIdr = (value: number): string =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(value);
