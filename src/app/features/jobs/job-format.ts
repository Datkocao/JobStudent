export function formatSalary(salary: number, employment: 'part' | 'full' = 'part'): string {
  const unit = employment === 'full' ? 'tháng' : 'giờ';
  return `${salary.toLocaleString('vi-VN')} VNĐ/${unit}`;
}

export function formatDate(date: Date): string {
  return date.toLocaleDateString('vi-VN');
}

/**
 * Đọc lương người dùng gõ: "100", "100000" hoặc "100.000" đều là 100000.
 * Gõ tắt là nghìn đồng: bán thời gian dưới 1.000, toàn thời gian dưới 100.000
 * ("5678" là 5.678.000). Trả về null nếu không hợp lệ.
 */
export function parseSalary(text: string, employment: 'part' | 'full' = 'part'): number | null {
  const value = text.trim();
  if (!/^(\d+|\d{1,3}(\.\d{3})+)$/.test(value)) {
    return null;
  }
  const amount = Number(value.replaceAll('.', ''));
  if (amount <= 0) {
    return null;
  }
  return amount < (employment === 'full' ? 100_000 : 1000) ? amount * 1000 : amount;
}

/** "Phường 1, Lâm Đồng". Tin cũ chưa chọn tỉnh chỉ hiện khu vực. */
export function formatArea(area: string, province: string, ward = ''): string {
  return [area, ward, province].filter(Boolean).join(', ');
}
