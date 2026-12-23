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

export interface Education {
  school: string;
  period: string;
  major: string;
  specialization: string;
  gpa: string;
}

export interface Project {
  name: string;
  date: string;
  role: string;
  description: string;
  tech: string;
  status: string;
  link: string;
}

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
  /** Ảnh đã thu nhỏ, dạng data URL, rỗng nếu chưa có. */
  photo: string;
  /** Vị trí mong muốn, ví dụ "Phục vụ". */
  headline: string;
  summary: string;
  /** Dạng yyyy-mm-dd. */
  birthday: string;
  address: string;
  website: string;
  hobbies: string[];
  education: Education[];
  projects: Project[];
}

/** Điền giá trị rỗng cho trường còn thiếu (hồ sơ và đơn tạo trước khi có mẫu CV). */
export function toStudentProfile(data: Partial<StudentProfile>): StudentProfile {
  return {
    fullName: data.fullName ?? '',
    phone: data.phone ?? '',
    skills: data.skills ?? [],
    experience: data.experience ?? '',
    availability: data.availability ?? [],
    cvUrl: data.cvUrl ?? '',
    photo: data.photo ?? '',
    headline: data.headline ?? '',
    summary: data.summary ?? '',
    birthday: data.birthday ?? '',
    address: data.address ?? '',
    website: data.website ?? '',
    hobbies: data.hobbies ?? [],
    education: data.education ?? [],
    projects: data.projects ?? [],
  };
}
