import { EMPTY_JOB_FILTER, Job } from '../../models/job.model';
import { filterJobs } from './job-filter';
import { parseSalary } from './job-format';

const job = {
  title: 'Phục vụ quán cà phê',
  type: 'Phục vụ',
  province: 'Lâm Đồng',
  area: 'Đà Lạt',
  description: 'Bưng bê',
  requirements: 'Nhanh nhẹn',
  salary: 25000,
} as Job;

describe('filterJobs', () => {
  it('tìm từ khóa không dấu', () => {
    expect(filterJobs([job], { ...EMPTY_JOB_FILTER, keyword: 'phuc vu da lat' }).length).toBe(1);
  });

  it('lọc theo tỉnh, thành', () => {
    expect(filterJobs([job], { ...EMPTY_JOB_FILTER, province: 'Lâm Đồng' }).length).toBe(1);
    expect(filterJobs([job], { ...EMPTY_JOB_FILTER, province: 'Hà Nội' }).length).toBe(0);
  });

  it('lọc lương theo khoảng và hình thức', () => {
    const part = { ...EMPTY_JOB_FILTER, employment: 'part' as const };
    expect(filterJobs([job], { ...part, salaryFrom: 20000, salaryTo: 30000 }).length).toBe(1);
    expect(filterJobs([job], { ...part, salaryFrom: 30000 }).length).toBe(0);
    expect(filterJobs([job], { ...part, salaryTo: 20000 }).length).toBe(0);
    expect(filterJobs([job], { ...EMPTY_JOB_FILTER, employment: 'full' }).length).toBe(0);
  });
});

describe('parseSalary', () => {
  it('hiểu số dưới 1.000 là nghìn đồng', () => {
    expect(parseSalary('25')).toBe(25000);
  });

  it('hiểu số gõ tắt của lương tháng', () => {
    expect(parseSalary('5678', 'full')).toBe(5678000);
    expect(parseSalary('5.678.000', 'full')).toBe(5678000);
  });

  it('báo không hợp lệ khi để trống', () => {
    expect(parseSalary('')).toBe(null);
  });
});
