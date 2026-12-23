import { computed, effect, inject, Service, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  arrayUnion,
  collection,
  doc,
  Firestore,
  onSnapshot,
  query,
  updateDoc,
  where,
} from '@angular/fire/firestore';
import { NavigationEnd, Router } from '@angular/router';
import { filter, map } from 'rxjs';
import { toApplication } from '../../features/applications/application.service';
import { Application } from '../../models/application.model';
import { AuthService } from '../auth/auth.service';
import { notices, unseen } from './badge-keys';

/** Số đỏ trên menu: theo dõi đơn ứng tuyển theo thời gian thực, không cần gói Blaze. */
@Service()
export class BadgeService {
  private readonly firestore = inject(Firestore);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  private readonly uid = computed(() => this.auth.user()?.uid);
  private readonly role = computed(() => this.auth.user()?.role);
  /** null: chưa tải xong. */
  private readonly applications = signal<Application[] | null>(null);
  /** null: chưa tải xong, chưa hiện số để khỏi nháy. */
  private readonly seen = signal<ReadonlySet<string> | null>(null);

  private readonly url = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map((event) => event.urlAfterRedirects),
    ),
    { initialValue: this.router.url },
  );

  private readonly unseenItems = computed(() => {
    const role = this.role();
    const seen = this.seen();
    return role && seen ? unseen(role, this.applications() ?? [], seen) : [];
  });

  /** Đường dẫn của mục menu mang số đỏ, tùy vai trò. */
  private readonly badgePath = computed(() =>
    this.role() === 'student' ? '/applications' : '/my-jobs',
  );

  constructor() {
    // Theo dõi lại mỗi khi đổi người đăng nhập.
    effect((onCleanup) => {
      const uid = this.uid();
      const role = this.role();
      this.applications.set(null);
      this.seen.set(null);
      if (!uid || !role) {
        return;
      }
      const field = role === 'student' ? 'studentId' : 'employerId';
      const stopApplications = onSnapshot(
        query(collection(this.firestore, 'applications'), where(field, '==', uid)),
        (snapshot) =>
          this.applications.set(
            snapshot.docs.map((item) => toApplication(item.id, item.data())),
          ),
        (error) => console.error(error),
      );
      const stopUser = onSnapshot(
        doc(this.firestore, 'users', uid),
        (snapshot) => this.seen.set(new Set(snapshot.data()?.['seen'] ?? [])),
        (error) => console.error(error),
      );
      onCleanup(() => {
        stopApplications();
        stopUser();
      });
    });

    // Đang mở trang tương ứng thì đánh dấu đã xem.
    effect(() => {
      const url = this.url().split(/[?#]/)[0];
      const uid = this.uid();
      const isStudent = this.role() === 'student';
      const keys = this.unseenItems()
        .filter(({ application }) =>
          isStudent
            ? url === '/applications'
            : url === `/jobs/${application.jobId}/applicants`,
        )
        .map((item) => item.key);
      if (uid && keys.length) {
        void updateDoc(doc(this.firestore, 'users', uid), { seen: arrayUnion(...keys) }).catch(
          (error) => console.error(error),
        );
      }
    });
  }

  /** Thông báo của người đang đăng nhập, null khi chưa tải xong. */
  readonly notices = computed(() => {
    const role = this.role();
    const seen = this.seen();
    const applications = this.applications();
    return role && seen && applications ? notices(role, applications, seen) : null;
  });

  countFor(path: string): number {
    return path === this.badgePath() ? this.unseenItems().length : 0;
  }

  /** Số đơn mới của một tin (dùng cho nhà tuyển dụng). */
  countForJob(jobId: string): number {
    return this.unseenItems().filter((item) => item.application.jobId === jobId).length;
  }
}
