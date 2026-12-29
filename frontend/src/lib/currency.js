export const USD_TO_VND = 25000;

export function toVnd(usdAmount) {
  const num = Number(usdAmount);
  if (!Number.isFinite(num)) return 0;
  return Math.round(num * USD_TO_VND);
}

export function vndToUsd(vndAmount) {
  const num = Number(vndAmount);
  if (!Number.isFinite(num) || num <= 0) return 0;
  return Number((num / USD_TO_VND).toFixed(2));
}

// Full VNĐ formatting (e.g. 250.000 VNĐ)
export function formatVnd(usdAmount) {
  const vnd = toVnd(usdAmount);
  return `${vnd.toLocaleString('vi-VN')} VNĐ`;
}

// Compact VNĐ formatting for cards, KPI tiles & chart axes (e.g. 1,7 tỷ VNĐ / 503,8 tr VNĐ)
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
      ? `${sign}${fmt(abs / 1_000_000_000, 2)} tỷ VNĐ`
      : `${sign}${fmt(abs / 1_000_000_000, 2)}B VNĐ`;
  }
  if (abs >= 1_000_000) {
    return lang === 'vi'
      ? `${sign}${fmt(abs / 1_000_000, 1)} tr VNĐ`
      : `${sign}${fmt(abs / 1_000_000, 1)}M VNĐ`;
  }
  return `${sign}${abs.toLocaleString('vi-VN')} VNĐ`;
}
