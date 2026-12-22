import { inject, Service, signal } from '@angular/core';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  DocumentData,
  Firestore,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from '@angular/fire/firestore';
import { firebaseErrorMessage } from '../../core/firebase-error';
import { EMPTY_JOB_FILTER, Job, JobFilter, JobInput } from '../../models/job.model';
import { ToastService } from '../../shared/toast/toast.service';

@Service()
export class JobService {
  private readonly firestore = inject(Firestore);
  private readonly toast = inject(ToastService);

  /** Bộ lọc đang chọn, giữ lại khi quay về từ trang chi tiết. */
  readonly filter = signal<JobFilter>(EMPTY_JOB_FILTER);

  /**
   * Tin mới nhất trước. Trả về null nếu tải lỗi.
   * Loại và ca làm lọc trên Firestore (cần index trong firestore.indexes.json).
   */
  async getLatest(max = 100, filter = EMPTY_JOB_FILTER): Promise<Job[] | null> {
    const conditions = [];
    if (filter.type && filter.type !== 'Khác') {
      conditions.push(where('type', '==', filter.type));
    }
    if (filter.shifts.length) {
      conditions.push(where('shifts', 'array-contains-any', filter.shifts));
    }
    try {
      const snapshot = await getDocs(
        query(
          collection(this.firestore, 'jobs'),
          ...conditions,
          orderBy('createdAt', 'desc'),
          limit(max),
        ),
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

  /** Trả về id tin mới, null nếu lỗi. */
  async create(employerId: string, input: JobInput): Promise<string | null> {
    try {
      const created = await addDoc(collection(this.firestore, 'jobs'), {
        ...input,
        employerId,
        createdAt: serverTimestamp(),
      });
      return created.id;
    } catch (error) {
      this.report(error);
      return null;
    }
  }

  async update(id: string, input: JobInput): Promise<boolean> {
    try {
      await updateDoc(doc(this.firestore, 'jobs', id), { ...input });
      return true;
    } catch (error) {
      this.report(error);
      return false;
    }
  }

  async remove(id: string): Promise<boolean> {
    try {
      await deleteDoc(doc(this.firestore, 'jobs', id));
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
