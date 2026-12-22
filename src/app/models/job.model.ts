export const JOB_TYPES = ['Phục vụ', 'Bán hàng', 'Gia sư', 'Giao hàng', 'Khác'] as const;
export const SHIFTS = ['Sáng', 'Chiều', 'Tối'] as const;

/** Phần nhà tuyển dụng nhập khi đăng hoặc sửa tin. */
export type JobInput = Omit<Job, 'id' | 'employerId' | 'createdAt'>;

export interface Job {
  id: string;
  employerId: string;
  title: string;
  description: string;
  requirements: string;
  /** Lương theo giờ, đơn vị đồng. */
  salary: number;
  area: string;
  type: string;
  shifts: string[];
  quantity: number;
  deadline: Date;
  createdAt: Date;
}
