import { inject, Service, signal } from '@angular/core';
import {
  Auth,
  createUserWithEmailAndPassword,
  deleteUser,
  EmailAuthProvider,
  reauthenticateWithCredential,
  updatePassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  sendEmailVerification,
} from '@angular/fire/auth';
import { doc, Firestore, getDoc, serverTimestamp, setDoc } from '@angular/fire/firestore';
import { LoginData, RegisterData } from '../../models/auth.model';
import { AppUser } from '../../models/user.model';
import { ToastService } from '../../shared/toast/toast.service';
import { isSchoolEmail } from '../../models/verification.model';
import { firebaseErrorMessage } from '../firebase-error';

/** Đăng ký, đăng nhập, đăng xuất và giữ hồ sơ của người đang đăng nhập. */
@Service()
export class AuthService {
  private readonly auth = inject(Auth);
  private readonly firestore = inject(Firestore);
  private readonly toast = inject(ToastService);

  private readonly currentUser = signal<AppUser | null>(null);
  /** Người đang đăng nhập, null nếu chưa đăng nhập. */
  readonly user = this.currentUser.asReadonly();

  /** Dùng trong guard: chờ Firebase khôi phục phiên rồi trả về hồ sơ. */
  async loadUser(): Promise<AppUser | null> {
    await this.auth.authStateReady();
    const uid = this.auth.currentUser?.uid;
    if (!uid) {
      this.currentUser.set(null);
      return null;
    }
    const cached = this.currentUser();
    if (cached?.uid === uid) {
      return cached;
    }
    try {
      const profile = await this.fetchProfile(uid);
      this.currentUser.set(profile);
      return profile;
    } catch (error) {
      this.report(error);
      return null;
    }
  }

  /** Cập nhật hồ sơ đang giữ sau khi người dùng sửa. */
  patchUser(changes: Partial<Pick<AppUser, 'fullName' | 'phone' | 'company'>>): void {
    this.currentUser.update((user) => (user ? { ...user, ...changes } : null));
  }

  async register(data: RegisterData): Promise<boolean> {
    try {
      const { user } = await createUserWithEmailAndPassword(this.auth, data.email, data.password);
      const profile: AppUser = {
        uid: user.uid,
        role: data.role,
        fullName: data.fullName.trim(),
        email: user.email ?? data.email,
        phone: data.phone,
        ...(data.company && { company: data.company }),
      };
      try {
        const { uid, ...fields } = profile;
        await setDoc(doc(this.firestore, 'users', uid), {
          ...fields,
          ...(data.employerType && { employerType: data.employerType }),
          createdAt: serverTimestamp(),
        });
      } catch (error) {
        // Không lưu được hồ sơ thì xóa tài khoản vừa tạo, để đăng ký lại được bằng email này.
        await deleteUser(user);
        throw error;
      }
      this.currentUser.set(profile);
      if (data.role === 'student' && isSchoolEmail(data.email)) {
        // Gửi lỗi thì vẫn đăng ký xong; gửi lại được ở trang tài khoản.
        await sendEmailVerification(user).catch((error) => this.report(error));
      }
      return true;
    } catch (error) {
      this.report(error);
      return false;
    }
  }

  async login({ email, password }: LoginData): Promise<boolean> {
    try {
      const { user } = await signInWithEmailAndPassword(this.auth, email, password);
      const profile = await this.fetchProfile(user.uid);
      if (!profile) {
        await signOut(this.auth);
        void this.toast.error('accountNoProfile');
        return false;
      }
      this.currentUser.set(profile);
      return true;
    } catch (error) {
      this.report(error);
      return false;
    }
  }

  /** Firebase yêu cầu xác nhận mật khẩu cũ trước khi đổi. */
  async changePassword(current: string, next: string): Promise<boolean> {
    const user = this.auth.currentUser;
    if (!user?.email) {
      return false;
    }
    try {
      await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email, current));
    } catch (error) {
      console.error(error);
      const code = (error as { code?: string }).code;
      void this.toast.error(
        code === 'auth/invalid-credential' || code === 'auth/wrong-password'
          ? 'wrongCurrentPassword'
          : firebaseErrorMessage(error),
      );
      return false;
    }
    try {
      await updatePassword(user, next);
      return true;
    } catch (error) {
      this.report(error);
      return false;
    }
  }

  /** Gửi email đặt lại mật khẩu. */
  async resetPassword(email: string): Promise<boolean> {
    try {
      await sendPasswordResetEmail(this.auth, email);
      return true;
    } catch (error) {
      this.report(error);
      return false;
    }
  }

  async logout(): Promise<boolean> {
    try {
      await signOut(this.auth);
      this.currentUser.set(null);
      return true;
    } catch (error) {
      this.report(error);
      return false;
    }
  }

  private async fetchProfile(uid: string): Promise<AppUser | null> {
    const snapshot = await getDoc(doc(this.firestore, 'users', uid));
    if (!snapshot.exists()) {
      return null;
    }
    const data = snapshot.data();
    return {
      uid,
      role: data['role'],
      fullName: data['fullName'],
      email: this.auth.currentUser?.email ?? data['email'],
      phone: data['phone'],
      company: data['company'],
    };
  }

  private report(error: unknown): void {
    console.error(error);
    void this.toast.error(firebaseErrorMessage(error));
  }
}
