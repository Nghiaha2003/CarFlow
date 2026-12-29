export const USD_TO_VND = 25000;

export function toVnd(usdAmount) {
  const num = Number(usdAmount);
  if (!Number.isFinite(num)) return 0;
  return Math.round(num * USD_TO_VND);
}

export function formatVnd(usdAmount) {
  return `${toVnd(usdAmount).toLocaleString('vi-VN')} VNĐ`;
}
