import { inject, Service } from '@angular/core';
import {
  arrayRemove,
  arrayUnion,
  doc,
  Firestore,
  getDoc,
  updateDoc,
} from '@angular/fire/firestore';
import { firebaseErrorMessage } from '../../core/firebase-error';
import { CompanyInfo, StudentProfile, toStudentProfile } from '../../models/user.model';
import { ToastService } from '../../shared/toast/toast.service';

@Service()
export class ProfileService {
  private readonly firestore = inject(Firestore);
  private readonly toast = inject(ToastService);

  /** Trả về null nếu tải lỗi hoặc không có hồ sơ. */
  async get(uid: string): Promise<StudentProfile | null> {
    try {
      const data = (await getDoc(doc(this.firestore, 'users', uid))).data();
      return data ? toStudentProfile(data) : null;
    } catch (error) {
      this.report(error);
      return null;
    }
  }

  /** Trường verified được đặt tay trong Firebase Console. Trả về null nếu tải lỗi. */
  async isVerified(uid: string): Promise<boolean | null> {
    try {
      const data = (await getDoc(doc(this.firestore, 'users', uid))).data();
      return data?.['verified'] === true;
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

  async saveContact(uid: string, fullName: string, phone: string): Promise<boolean> {
    try {
      await updateDoc(doc(this.firestore, 'users', uid), { fullName, phone });
      return true;
    } catch (error) {
      this.report(error);
      return false;
    }
  }

  async saveCompany(uid: string, company: CompanyInfo): Promise<boolean> {
    try {
      await updateDoc(doc(this.firestore, 'users', uid), { company });
      return true;
    } catch (error) {
      this.report(error);
      return false;
    }
  }

  /** Id các tin đã lưu. Trả về null nếu tải lỗi. */
  async getSavedJobIds(uid: string): Promise<string[] | null> {
    try {
      const data = (await getDoc(doc(this.firestore, 'users', uid))).data();
      return data?.['savedJobIds'] ?? [];
    } catch (error) {
      this.report(error);
      return null;
    }
  }

  async setSaved(uid: string, jobId: string, saved: boolean): Promise<boolean> {
    try {
      await updateDoc(doc(this.firestore, 'users', uid), {
        savedJobIds: saved ? arrayUnion(jobId) : arrayRemove(jobId),
      });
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
