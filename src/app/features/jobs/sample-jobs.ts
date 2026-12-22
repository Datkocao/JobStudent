import { Job } from '../../models/job.model';

type SampleJob = Omit<Job, 'id' | 'employerId' | 'createdAt'>;

const deadline = new Date(2027, 1, 28);

export const SAMPLE_JOBS: readonly SampleJob[] = [
  {
    title: 'Phục vụ quán cà phê',
    description: 'Nhận món, phục vụ khách và giữ khu vực làm việc sạch sẽ.',
    requirements: 'Vui vẻ, đúng giờ. Không cần kinh nghiệm.',
    salary: 22000,
    area: 'Phường Xuân Hương, Đà Lạt',
    type: 'Phục vụ',
    shifts: ['Sáng', 'Tối'],
    quantity: 3,
    deadline,
  },
  {
    title: 'Gia sư Toán lớp 8',
    description: 'Dạy kèm tại nhà học sinh, 3 buổi mỗi tuần.',
    requirements: 'Sinh viên năm 2 trở lên, học tốt môn Toán.',
    salary: 80000,
    area: 'Phường Lâm Viên, Đà Lạt',
    type: 'Gia sư',
    shifts: ['Tối'],
    quantity: 1,
    deadline,
  },
  {
    title: 'Nhân viên bán hàng cuối tuần',
    description: 'Tư vấn khách, thu ngân và sắp xếp hàng hóa.',
    requirements: 'Giao tiếp tốt, làm được thứ Bảy và Chủ nhật.',
    salary: 25000,
    area: 'Phường Xuân Hương, Đà Lạt',
    type: 'Bán hàng',
    shifts: ['Sáng', 'Chiều'],
    quantity: 2,
    deadline,
  },
];
