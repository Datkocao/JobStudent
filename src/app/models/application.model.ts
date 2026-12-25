import { StudentProfile } from './user.model';

export type ApplicationStatus = 'pending' | 'accepted' | 'rejected';

export const STATUS_LABELS: Record<ApplicationStatus, string> = {
  pending: 'statusPending',
  accepted: 'statusAccepted',
  rejected: 'statusRejected',
};

/** Bản chụp CV tại lúc nộp. */
export interface CvSnapshot extends StudentProfile {
  email: string;
}

export interface Application {
  id: string;
  jobId: string;
  studentId: string;
  employerId: string;
  jobTitle: string;
  companyName: string;
  contactPhone: string;
  cv: CvSnapshot;
  status: ApplicationStatus;
  /** Lời nhắn của nhà tuyển dụng khi nhận. */
  message: string;
  studentVerified: boolean;
  createdAt: Date;
}

/** Đủ để nộp: có họ tên, sđt và ít nhất một trong kỹ năng, kinh nghiệm, học vấn, dự án, link CV. */
export function isProfileReady(profile: StudentProfile): boolean {
  return Boolean(
    profile.fullName.trim() &&
      profile.phone.trim() &&
      (profile.skills.length ||
        profile.experience.trim() ||
        profile.education.length ||
        profile.projects.length ||
        profile.cvUrl),
  );
}
