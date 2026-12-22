export function formatSalary(salary: number): string {
  return `${salary.toLocaleString('vi-VN')} đ/giờ`;
}

export function formatDate(date: Date): string {
  return date.toLocaleDateString('vi-VN');
}
