export function formatSalary(salary: number): string {
  return `${salary.toLocaleString('vi-VN')} VNĐ/giờ`;
}

export function formatDate(date: Date): string {
  return date.toLocaleDateString('vi-VN');
}

/**
 * Đọc lương người dùng gõ: "100", "100000" hoặc "100.000" đều là 100000.
 * Số dưới 1.000 được hiểu là nghìn đồng. Trả về null nếu không hợp lệ.
 */
export function parseSalary(text: string): number | null {
  const value = text.trim();
  if (!/^(\d+|\d{1,3}(\.\d{3})+)$/.test(value)) {
    return null;
  }
  const amount = Number(value.replaceAll('.', ''));
  if (amount <= 0) {
    return null;
  }
  return amount < 1000 ? amount * 1000 : amount;
}

/** "Phường 1, Lâm Đồng". Tin cũ chưa chọn tỉnh chỉ hiện khu vực. */
export function formatArea(area: string, province: string): string {
  return [area, province].filter(Boolean).join(', ');
}
