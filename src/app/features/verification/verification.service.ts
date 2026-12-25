import { inject, Service } from '@angular/core';
import { Auth, EmailAuthProvider, reauthenticateWithCredential, sendEmailVerification, verifyBeforeUpdateEmail } from '@angular/fire/auth';
import { collection, deleteDoc, doc, Firestore, getDoc, getDocs, query, serverTimestamp, setDoc, updateDoc, where, writeBatch } from '@angular/fire/firestore';
import { firebaseErrorMessage } from '../../core/firebase-error';
import { DocKind, EmployerType, isSchoolEmail, VerificationRequest } from '../../models/verification.model';
import { ToastService } from '../../shared/toast/toast.service';

@Service()
export class VerificationService {
  private readonly auth = inject(Auth);
  private readonly firestore = inject(Firestore);
  private readonly toast = inject(ToastService);

  studentVerified(): boolean {
    const user = this.auth.currentUser;
    return Boolean(user?.emailVerified && user.email && isSchoolEmail(user.email));
  }

  /** Gửi link xác nhận. Email khác email đăng nhập thì Firebase sẽ đổi email đăng nhập sau khi bấm link. */
  sendLink(email: string, password: string): Promise<boolean> {
    return this.run(async () => {
      const user = this.auth.currentUser!;
      if (email.toLowerCase() === user.email?.toLowerCase()) {
        await sendEmailVerification(user);
      } else {
        await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email!, password));
        await verifyBeforeUpdateEmail(user, email);
      }
    });
  }

  /** false: phiên đã hết hạn (vừa đổi email), cần đăng nhập lại. */
  async refresh(): Promise<boolean> {
    try {
      await this.auth.currentUser?.reload();
      await this.auth.currentUser?.getIdToken(true);
      return true;
    } catch (error) {
      console.error(error);
      return false;
    }
  }

  async getImage(path: string): Promise<string> {
    try {
      return (await getDoc(doc(this.firestore, path))).data()?.['image'] ?? '';
    } catch (error) {
      console.error(error);
      return '';
    }
  }

  saveDocument(uid: string, kind: DocKind, image: string): Promise<boolean> {
    return this.run(() => setDoc(doc(this.firestore, 'users', uid, 'documents', kind), { image }));
  }

  removeDocument(uid: string, kind: DocKind): Promise<boolean> {
    return this.run(() => deleteDoc(doc(this.firestore, 'users', uid, 'documents', kind)));
  }

  async getEmployer(uid: string) {
    const data = (await getDoc(doc(this.firestore, 'users', uid))).data() ?? {};
    return {
      type: (data['employerType'] ?? 'business') as EmployerType,
      verified: data['verified'] === true,
      taxCode: (data['taxCode'] ?? '') as string,
      companyName: (data['company']?.['companyName'] ?? '') as string,
    };
  }

  async getRequest(uid: string): Promise<VerificationRequest | null> {
    const data = (await getDoc(doc(this.firestore, 'verificationRequests', uid))).data();
    return data ? ({ ...data, uid } as VerificationRequest) : null;
  }

  saveType(uid: string, employerType: EmployerType): Promise<boolean> {
    return this.run(() => updateDoc(doc(this.firestore, 'users', uid), { employerType }));
  }

  submitRequest(uid: string, companyName: string, taxCode: string, image: string): Promise<boolean> {
    return this.run(async () => {
      await updateDoc(doc(this.firestore, 'users', uid), { employerType: 'business', taxCode });
      await setDoc(doc(this.firestore, 'verificationRequests', uid), {
        companyName, taxCode, image, status: 'pending', createdAt: serverTimestamp(),
      });
    });
  }

  async isAdmin(): Promise<boolean> {
    await this.auth.authStateReady();
    const uid = this.auth.currentUser?.uid;
    if (!uid) return false;
    try {
      return (await getDoc(doc(this.firestore, 'admins', uid))).exists();
    } catch (error) {
      console.error(error);
      return false;
    }
  }

  async pending(): Promise<VerificationRequest[]> {
    const snapshot = await getDocs(query(collection(this.firestore, 'verificationRequests'), where('status', '==', 'pending')));
    return snapshot.docs.map((item) => ({ ...item.data(), uid: item.id }) as VerificationRequest);
  }

  /** Duyệt hoặc từ chối; ảnh giấy tờ được xóa ngay sau đó. */
  decide(request: VerificationRequest, approve: boolean): Promise<boolean> {
    return this.run(async () => {
      const batch = writeBatch(this.firestore);
      batch.update(doc(this.firestore, 'verificationRequests', request.uid), {
        status: approve ? 'approved' : 'rejected', image: '',
      });
      if (approve) {
        batch.update(doc(this.firestore, 'users', request.uid), { verified: true });
        const jobs = await getDocs(query(collection(this.firestore, 'jobs'), where('employerId', '==', request.uid)));
        jobs.docs
          .filter((job) => job.data()['companyName'] === request.companyName)
          .forEach((job) => batch.update(job.ref, { verified: true, employerType: 'business' }));
      }
      await batch.commit();
    });
  }

  private async run(action: () => Promise<unknown>): Promise<boolean> {
    try {
      await action();
      return true;
    } catch (error) {
      console.error(error);
      void this.toast.error(firebaseErrorMessage(error));
      return false;
    }
  }
}
