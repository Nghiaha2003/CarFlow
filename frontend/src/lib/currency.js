export const USD_TO_VND = 25000;

export function toVnd(usdAmount) {
  const num = Number(usdAmount);
  if (!Number.isFinite(num)) return 0;
  return Math.round(num * USD_TO_VND);
}

// Full VNĐ formatting for transaction values & share unit prices (e.g. 250.000 ₫)
export function formatVnd(usdAmount) {
  const vnd = toVnd(usdAmount);
  return `${vnd.toLocaleString('vi-VN')} ₫`;
}

// Compact VNĐ formatting for cards, KPI tiles & chart axes (e.g. 1,7 tỷ ₫ / 503,8 triệu ₫)
export function formatVndCompact(usdAmount, lang = 'vi') {
  const vnd = toVnd(usdAmount);
  const abs = Math.abs(vnd);
  const sign = vnd < 0 ? '-' : '';
  const fmt = (val, decimals) => {
    const fixed = Number(val.toFixed(decimals));
    return lang === 'vi'
      ? fixed.toLocaleString('vi-VN', { maximumFractionDigits: decimals })
      : fixed.toLocaleString('en-US', { maximumFractionDigits: decimals });
  };

  if (abs >= 1_000_000_000) {
    return lang === 'vi'
      ? `${sign}${fmt(abs / 1_000_000_000, 2)} tỷ ₫`
      : `${sign}${fmt(abs / 1_000_000_000, 2)}B ₫`;
  }
  if (abs >= 1_000_000) {
    return lang === 'vi'
      ? `${sign}${fmt(abs / 1_000_000, 1)} tr ₫`
      : `${sign}${fmt(abs / 1_000_000, 1)}M ₫`;
  }
  return `${sign}${abs.toLocaleString('vi-VN')} ₫`;
}
