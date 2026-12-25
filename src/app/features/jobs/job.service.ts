import { inject, Service, signal } from '@angular/core';
import {
  addDoc,
  collection,
  doc,
  DocumentData,
  Firestore,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  Timestamp,
  updateDoc,
  where,
} from '@angular/fire/firestore';
import { firebaseErrorMessage } from '../../core/firebase-error';
import { EMPTY_JOB_FILTER, isListed, Job, JobFilter, JobInput } from '../../models/job.model';
import { ToastService } from '../../shared/toast/toast.service';

@Service()
export class JobService {
  private readonly firestore = inject(Firestore);
  private readonly toast = inject(ToastService);

  /** Bộ lọc đang chọn, giữ lại khi quay về từ trang chi tiết. */
  readonly filter = signal<JobFilter>(EMPTY_JOB_FILTER);

  /**
   * Tin còn mở, mới nhất trước. Trả về null nếu tải lỗi.
   * Tải mọi tin còn hạn để từ khóa, khu vực, lương được lọc trên toàn bộ tin.
   * Loại và ca làm lọc trên Firestore (cần index trong firestore.indexes.json).
   */
  async getLatest(max = Infinity, filter = EMPTY_JOB_FILTER): Promise<Job[] | null> {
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
          where('deadline', '>=', Timestamp.now()),
        ),
      );
      return snapshot.docs
        .map((item) => toJob(item.id, item.data()))
        .filter((job) => isListed(job))
        .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
        .slice(0, max);
    } catch (error) {
      this.report(error);
      return null;
    }
  }

  /** Mọi tin của một nhà tuyển dụng, kể cả đã đóng hoặc hết hạn. */
  async getByEmployer(employerId: string): Promise<Job[] | null> {
    try {
      const snapshot = await getDocs(
        query(collection(this.firestore, 'jobs'), where('employerId', '==', employerId)),
      );
      return snapshot.docs
        .map((item) => toJob(item.id, item.data()))
        .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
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
        acceptedCount: 0,
        closed: false,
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

  /** Đóng tin thay vì xóa, để sinh viên không mất lịch sử đơn. */
  async close(id: string): Promise<boolean> {
    try {
      await updateDoc(doc(this.firestore, 'jobs', id), { closed: true });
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
    employment: data['employment'] ?? 'part',
    salary: data['salary'],
    province: data['province'] ?? '',
    ward: data['ward'] ?? '',
    area: data['area'],
    type: data['type'],
    shifts: data['shifts'] ?? [],
    quantity: data['quantity'],
    deadline: data['deadline'].toDate(),
    createdAt: data['createdAt']?.toDate() ?? new Date(),
    acceptedCount: data['acceptedCount'] ?? 0,
    closed: data['closed'] ?? false,
    verified: data['verified'] === true,
    employerType: data['employerType'] ?? 'business',
    companyName: data['companyName'] ?? '',
    companyAddress: data['companyAddress'] ?? '',
    contactPhone: data['contactPhone'] ?? '',
    contactEmail: data['contactEmail'] ?? '',
  };
}
