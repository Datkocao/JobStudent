import { inject, Service } from '@angular/core';
import {
  collection,
  deleteDoc,
  doc,
  DocumentData,
  Firestore,
  getDoc,
  getDocs,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from '@angular/fire/firestore';
import { firebaseErrorMessage } from '../../core/firebase-error';
import { Application, CvSnapshot } from '../../models/application.model';
import { Job } from '../../models/job.model';
import { toStudentProfile } from '../../models/user.model';
import { ToastService } from '../../shared/toast/toast.service';
import { DOC_KINDS, DocKind } from '../../models/verification.model';
import { VerificationService } from '../verification/verification.service';

@Service()
export class ApplicationService {
  private readonly verification = inject(VerificationService);
  private readonly firestore = inject(Firestore);
  private readonly toast = inject(ToastService);

  /** undefined: tải lỗi. null: chưa nộp. */
  async find(jobId: string, studentId: string): Promise<Application | null | undefined> {
    try {
      const snapshot = await getDoc(this.ref(`${jobId}_${studentId}`));
      return snapshot.exists() ? toApplication(snapshot.id, snapshot.data()) : null;
    } catch (error) {
      this.report(error);
      return undefined;
    }
  }

  /** Đơn của một sinh viên, mới nhất trước. Trả về null nếu tải lỗi. */
  listForStudent(studentId: string): Promise<Application[] | null> {
    return this.list(where('studentId', '==', studentId));
  }

  /** Đơn vào một tin của nhà tuyển dụng. Trả về null nếu tải lỗi. */
  listForJob(employerId: string, jobId: string): Promise<Application[] | null> {
    return this.list(where('employerId', '==', employerId), where('jobId', '==', jobId));
  }

  /** Nộp mới, hoặc nộp lại đơn đã bị từ chối (ghi đè đơn cũ). */
  submit(job: Job, studentId: string, cv: CvSnapshot, attachments: DocKind[] = []): Promise<boolean> {
    const id = `${job.id}_${studentId}`;
    return this.run(async () => {
      // Xóa file kèm của lần nộp trước, tránh gửi lại ngoài ý muốn.
      await this.removeAttachments(id);
      await setDoc(this.ref(id), {
        studentVerified: this.verification.studentVerified(),
        jobId: job.id,
        studentId,
        employerId: job.employerId,
        jobTitle: job.title,
        companyName: job.companyName,
        contactPhone: job.contactPhone,
        cv,
        status: 'pending',
        message: '',
        createdAt: serverTimestamp(),
      });
      for (const kind of attachments) {
        const image = await this.verification.getImage(`users/${studentId}/documents/${kind}`);
        if (image) await setDoc(this.attachment(id, kind), { image });
      }
    });
  }

  private removeAttachments(id: string) {
    return Promise.all(DOC_KINDS.map((kind) => deleteDoc(this.attachment(id, kind))));
  }

  private attachment(id: string, kind: DocKind) {
    return doc(this.firestore, 'applications', id, 'attachments', kind);
  }

  /** Thay CV trong đơn đang chờ. */
  updateCv(id: string, cv: CvSnapshot): Promise<boolean> {
    return this.run(() => updateDoc(this.ref(id), { cv }));
  }

  withdraw(id: string): Promise<boolean> {
    return this.run(async () => {
      await this.removeAttachments(id);
      await deleteDoc(this.ref(id));
    });
  }

  reject(id: string): Promise<boolean> {
    return this.run(() => updateDoc(this.ref(id), { status: 'rejected', message: '' }));
  }

  /** Nhận ứng viên và tăng số người đã nhận của tin trong cùng một giao dịch. */
  accept(application: Application, message: string): Promise<boolean> {
    return this.changeAccepted(application, 'accepted', message);
  }

  /** Hủy nhận: đơn về "đang chờ", trả lại chỗ cho tin. */
  cancelAccept(application: Application): Promise<boolean> {
    return this.changeAccepted(application, 'pending', '');
  }

  private async changeAccepted(
    application: Application,
    status: 'accepted' | 'pending',
    message: string,
  ): Promise<boolean> {
    const jobRef = doc(this.firestore, 'jobs', application.jobId);
    const step = status === 'accepted' ? 1 : -1;
    const expected = status === 'accepted' ? 'pending' : 'accepted';
    try {
      const problem = await runTransaction(this.firestore, async (transaction) => {
        const job = (await transaction.get(jobRef)).data();
        const current = (await transaction.get(this.ref(application.id))).data();
        if (!job || current?.['status'] !== expected) {
          return 'applicationChanged';
        }
        const count = (job['acceptedCount'] ?? 0) + step;
        if (count > job['quantity']) {
          return 'jobFullError';
        }
        transaction.update(jobRef, { acceptedCount: count });
        transaction.update(this.ref(application.id), { status, message });
        return '';
      });
      if (problem) {
        void this.toast.error(problem);
      }
      return !problem;
    } catch (error) {
      this.report(error);
      return false;
    }
  }

  private async list(...conditions: ReturnType<typeof where>[]): Promise<Application[] | null> {
    try {
      const snapshot = await getDocs(
        query(collection(this.firestore, 'applications'), ...conditions),
      );
      return snapshot.docs
        .map((item) => toApplication(item.id, item.data()))
        .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    } catch (error) {
      this.report(error);
      return null;
    }
  }

  private async run(action: () => Promise<unknown>): Promise<boolean> {
    try {
      await action();
      return true;
    } catch (error) {
      this.report(error);
      return false;
    }
  }

  private ref(id: string) {
    return doc(this.firestore, 'applications', id);
  }

  private report(error: unknown): void {
    console.error(error);
    void this.toast.error(firebaseErrorMessage(error));
  }
}

export function toApplication(id: string, data: DocumentData): Application {
  return {
    id,
    jobId: data['jobId'],
    studentId: data['studentId'],
    employerId: data['employerId'],
    jobTitle: data['jobTitle'],
    companyName: data['companyName'] ?? '',
    contactPhone: data['contactPhone'] ?? '',
    cv: { ...toStudentProfile(data['cv'] ?? {}), email: data['cv']?.['email'] ?? '' },
    status: data['status'],
    message: data['message'] ?? '',
    studentVerified: data['studentVerified'] === true,
    createdAt: data['createdAt']?.toDate() ?? new Date(),
  };
}
