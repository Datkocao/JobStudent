import { inject, Service } from '@angular/core';
import {
  collection,
  doc,
  DocumentData,
  Firestore,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  writeBatch,
} from '@angular/fire/firestore';
import { firebaseErrorMessage } from '../../core/firebase-error';
import { Job } from '../../models/job.model';
import { ToastService } from '../../shared/toast/toast.service';
import { SAMPLE_JOBS } from './sample-jobs';

@Service()
export class JobService {
  private readonly firestore = inject(Firestore);
  private readonly toast = inject(ToastService);

  /** Tin mới nhất trước. Trả về null nếu tải lỗi. */
  async getLatest(max = 100): Promise<Job[] | null> {
    try {
      const snapshot = await getDocs(
        query(collection(this.firestore, 'jobs'), orderBy('createdAt', 'desc'), limit(max)),
      );
      return snapshot.docs.map((item) => toJob(item.id, item.data()));
    } catch (error) {
      this.report(error);
      return null;
    }
  }

  /** Trả về null nếu không tìm thấy hoặc tải lỗi. */
  async getById(id: string): Promise<Job | null> {
    try {
      const snapshot = await getDoc(doc(this.firestore, 'jobs', id));
      return snapshot.exists() ? toJob(snapshot.id, snapshot.data()) : null;
    } catch (error) {
      this.report(error);
      return null;
    }
  }

  /** Tạm thời, để có dữ liệu xem thử. Bỏ khi làm chức năng đăng tin. */
  async addSamples(employerId: string): Promise<boolean> {
    try {
      const batch = writeBatch(this.firestore);
      for (const job of SAMPLE_JOBS) {
        batch.set(doc(collection(this.firestore, 'jobs')), {
          ...job,
          employerId,
          createdAt: serverTimestamp(),
        });
      }
      await batch.commit();
      return true;
    } catch (error) {
      this.report(error);
      return false;
    }
  }

  private report(error: unknown): void {
    console.error(error);
    void this.toast.error(firebaseErrorMessage(error));
  }
}

function toJob(id: string, data: DocumentData): Job {
  return {
    id,
    employerId: data['employerId'],
    title: data['title'],
    description: data['description'],
    requirements: data['requirements'],
    salary: data['salary'],
    area: data['area'],
    type: data['type'],
    shifts: data['shifts'] ?? [],
    quantity: data['quantity'],
    deadline: data['deadline'].toDate(),
    createdAt: data['createdAt'].toDate(),
  };
}
