import { Job, JOB_TYPES, JobFilter } from '../../models/job.model';

/** Bỏ dấu và chữ hoa để "phuc vu" khớp "Phục vụ". */
function normalize(text: string): string {
  return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replaceAll('đ', 'd').trim();
}

/** Lọc trên danh sách đã tải. Ca làm và loại có sẵn đã được lọc trên Firestore. */
export function filterJobs(jobs: readonly Job[], filter: JobFilter): Job[] {
  const words = normalize(filter.keyword).split(/\s+/).filter(Boolean);
  const area = normalize(filter.area);
  const listed: readonly string[] = JOB_TYPES.filter((type) => type !== 'Khác');

  return jobs.filter((job) => {
    const text = normalize(
      [job.title, job.type, job.area, job.province, job.description, job.requirements].join(' '),
    );
    return (
      words.every((word) => text.includes(word)) &&
      (filter.type !== 'Khác' || !listed.includes(job.type)) &&
      (filter.province === '' || job.province === filter.province) &&
      normalize(job.area).includes(area) &&
      (filter.minSalary === null || job.salary >= filter.minSalary)
    );
  });
}
