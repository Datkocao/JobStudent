import { CompanyInfo } from './user.model';

export const JOB_TYPES = ['Phục vụ', 'Bán hàng', 'Gia sư', 'Giao hàng', 'Khác'] as const;
export const SHIFTS = ['Sáng', 'Chiều', 'Tối'] as const;

/** 34 tỉnh, thành phố từ 2025 (Nghị quyết 202/2025/QH15). */
export const PROVINCES = [
  'Hà Nội',
  'TP. Hồ Chí Minh',
  'Đà Nẵng',
  'Hải Phòng',
  'Cần Thơ',
  'Huế',
  'An Giang',
  'Bắc Ninh',
  'Cà Mau',
  'Cao Bằng',
  'Đắk Lắk',
  'Điện Biên',
  'Đồng Nai',
  'Đồng Tháp',
  'Gia Lai',
  'Hà Tĩnh',
  'Hưng Yên',
  'Khánh Hòa',
  'Lai Châu',
  'Lâm Đồng',
  'Lạng Sơn',
  'Lào Cai',
  'Nghệ An',
  'Ninh Bình',
  'Phú Thọ',
  'Quảng Ngãi',
  'Quảng Ninh',
  'Quảng Trị',
  'Sơn La',
  'Tây Ninh',
  'Thái Nguyên',
  'Thanh Hóa',
  'Tuyên Quang',
  'Vĩnh Long',
] as const;

/** 'part': bán thời gian, lương theo giờ. 'full': toàn thời gian, lương theo tháng. */
export type Employment = 'part' | 'full';

/** Phần nhà tuyển dụng nhập khi đăng hoặc sửa tin. */
export type JobInput = Omit<Job, 'id' | 'employerId' | 'createdAt' | 'acceptedCount' | 'closed'>;

export interface JobFilter {
  keyword: string;
  /** Rỗng là mọi loại; 'Khác' là mọi loại ngoài JOB_TYPES. */
  type: string;
  /** Rỗng là mọi tỉnh, thành. */
  province: string;
  area: string;
  shifts: string[];
  /** Rỗng là mọi hình thức. */
  employment: Employment | '';
  /** Khoảng lương theo đơn vị của hình thức đã chọn, null là bỏ trống. */
  salaryFrom: number | null;
  salaryTo: number | null;
}

export const EMPTY_JOB_FILTER: JobFilter = {
  keyword: '',
  type: '',
  province: '',
  area: '',
  shifts: [],
  employment: '',
  salaryFrom: null,
  salaryTo: null,
};

export interface Job extends CompanyInfo {
  id: string;
  employerId: string;
  title: string;
  description: string;
  requirements: string;
  employment: Employment;
  /** Đơn vị đồng: theo giờ nếu bán thời gian, theo tháng nếu toàn thời gian. */
  salary: number;
  /** Tỉnh, thành phố. Rỗng với tin đăng trước khi có mục này. */
  province: string;
  /** Xã, phường, đặc khu. Rỗng với tin cũ. */
  ward: string;
  /** Số nhà, đường hoặc khu vực cụ thể. */
  area: string;
  type: string;
  shifts: string[];
  quantity: number;
  deadline: Date;
  createdAt: Date;
  /** Số người đã được nhận. Còn tuyển = quantity - acceptedCount. */
  acceptedCount: number;
  /** Tin đã đóng: không hiện trong danh sách, không nhận đơn. */
  closed: boolean;
  /** Nhà tuyển dụng đã được duyệt tay, chụp lại lúc đăng hoặc sửa tin. */
  verified: boolean;
  employerType: 'individual' | 'business';
}

export function remainingSlots(job: Job): number {
  return Math.max(0, job.quantity - job.acceptedCount);
}

/** Tin còn hiện trong danh sách: chưa đóng và chưa hết hạn. */
export function isListed(job: Job, now = new Date()): boolean {
  return !job.closed && job.deadline >= now;
}

/** Ca của tin trùng với lịch rảnh (mỗi phần tử lịch dạng "T2-Sáng"). */
export function matchingShifts(shifts: readonly string[], availability: readonly string[]): string[] {
  const free = new Set(availability.map((slot) => slot.split('-')[1]));
  return shifts.filter((shift) => free.has(shift));
}
