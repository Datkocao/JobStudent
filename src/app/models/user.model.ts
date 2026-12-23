export type UserRole = 'student' | 'employer';

export interface AppUser {
  uid: string;
  role: UserRole;
  fullName: string;
  email: string;
  phone: string;
  /** Chỉ nhà tuyển dụng có. */
  company?: CompanyInfo;
}

/** Thông tin công ty, chụp lại vào mỗi tin tuyển dụng. */
export interface CompanyInfo {
  companyName: string;
  companyAddress: string;
  contactPhone: string;
  contactEmail: string;
}

export const WEEK_DAYS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'] as const;

/** Phần sinh viên tự sửa trong hồ sơ CV. */
export interface StudentProfile {
  fullName: string;
  phone: string;
  skills: string[];
  experience: string;
  /** Lịch rảnh, mỗi phần tử dạng "T2-Sáng". */
  availability: string[];
  /** Link Google Drive tới CV PDF, rỗng nếu chưa có. */
  cvUrl: string;
}
