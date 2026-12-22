import { inject, Service } from '@angular/core';
import { doc, Firestore, getDoc, updateDoc } from '@angular/fire/firestore';
import { firebaseErrorMessage } from '../../core/firebase-error';
import { StudentProfile } from '../../models/user.model';
import { ToastService } from '../../shared/toast/toast.service';

@Service()
export class ProfileService {
  private readonly firestore = inject(Firestore);
  private readonly toast = inject(ToastService);

  /** Trả về null nếu tải lỗi hoặc không có hồ sơ. */
  async get(uid: string): Promise<StudentProfile | null> {
    try {
      const data = (await getDoc(doc(this.firestore, 'users', uid))).data();
      return data
        ? {
            fullName: data['fullName'] ?? '',
            phone: data['phone'] ?? '',
            skills: data['skills'] ?? [],
            experience: data['experience'] ?? '',
            availability: data['availability'] ?? [],
            cvUrl: data['cvUrl'] ?? '',
          }
        : null;
    } catch (error) {
      this.report(error);
      return null;
    }
  }

  async save(uid: string, profile: StudentProfile): Promise<boolean> {
    try {
      await updateDoc(doc(this.firestore, 'users', uid), { ...profile });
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
