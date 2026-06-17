export const fmt = {
  price: (n) =>
    typeof n === 'number'
      ? n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
      : '-',

  pct: (n) =>
    typeof n === 'number'
      ? (n >= 0 ? '+' : '') + n.toFixed(2) + '%'
      : '-',

  volume: (v) => {
    if (!v && v !== 0) return '-';
    if (v >= 1e9) return (v / 1e9).toFixed(2) + 'B';
    if (v >= 1e6) return (v / 1e6).toFixed(1) + 'M';
    if (v >= 1e3) return (v / 1e3).toFixed(0) + 'K';
    return String(v);
  },

  change: (n) =>
    typeof n === 'number'
      ? (n >= 0 ? '+' : '') + n.toFixed(2)
      : '-',
};

export function clamp(v, min, max) {
  return Math.min(max, Math.max(min, v));
}
