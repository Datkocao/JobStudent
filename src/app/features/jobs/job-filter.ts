import { Job, JOB_TYPES, JobFilter } from '../../models/job.model';

/** Bỏ dấu và chữ hoa để "phuc vu" khớp "Phục vụ". */
function normalize(text: string): string {
  return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replaceAll('đ', 'd').trim();
}

/** Khoảng lương chỉ áp dụng khi đã chọn hình thức, vì đơn vị khác nhau. */
function matchesPay(job: Job, { employment, salaryFrom, salaryTo }: JobFilter): boolean {
  if (employment === '') {
    return true;
  }
  return (
    // Tin cũ chưa có hình thức được tính là bán thời gian.
    (job.employment ?? 'part') === employment &&
    (salaryFrom === null || job.salary >= salaryFrom) &&
    (salaryTo === null || job.salary <= salaryTo)
  );
}

/** Lọc trên danh sách đã tải. Ca làm và loại có sẵn đã được lọc trên Firestore. */
export function filterJobs(jobs: readonly Job[], filter: JobFilter): Job[] {
  const words = normalize(filter.keyword).split(/\s+/).filter(Boolean);
  const area = normalize(filter.area);
  const listed: readonly string[] = JOB_TYPES.filter((type) => type !== 'Khác');

  return jobs.filter((job) => {
    const text = normalize(
      [job.title, job.type, job.area, job.ward, job.province, job.description, job.requirements].join(' '),
    );
    return (
      words.every((word) => text.includes(word)) &&
      (filter.type !== 'Khác' || !listed.includes(job.type)) &&
      (filter.province === '' || job.province === filter.province) &&
      normalize(`${job.area} ${job.ward}`).includes(area) &&
      matchesPay(job, filter)
    );
  });
}
