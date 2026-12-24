import { Employment } from './job.model';

/** Vùng lương tối thiểu 1-4 của từng xã, phường, theo tỉnh (public/data/wards.json). */
export type WardRegions = Record<string, Record<string, number>>;

/** Nghị định 399/2026/NĐ-CP, hiệu lực 01/01/2027: đồng/giờ (part) và đồng/tháng (full). */
const MIN_WAGE: Record<number, Record<Employment, number>> = {
  1: { part: 27400, full: 5700000 },
  2: { part: 24400, full: 5080000 },
  3: { part: 21400, full: 4450000 },
  4: { part: 19400, full: 4040000 },
};

/** Mức sàn của xã, phường; null nếu chưa chọn hoặc không có dữ liệu. */
export function minWage(
  regions: WardRegions,
  province: string,
  ward: string,
  employment: Employment,
): number | null {
  const region = regions[province]?.[ward];
  return region ? MIN_WAGE[region][employment] : null;
}
