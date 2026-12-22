import { inject, Service, signal } from '@angular/core';
import {
  Auth,
  createUserWithEmailAndPassword,
  deleteUser,
  signInWithEmailAndPassword,
  signOut,
} from '@angular/fire/auth';
import { doc, Firestore, getDoc, serverTimestamp, setDoc } from '@angular/fire/firestore';
import { FirebaseError } from 'firebase/app';
import { LoginData, RegisterData } from '../../models/auth.model';
import { AppUser } from '../../models/user.model';
import { ToastService } from '../../shared/toast/toast.service';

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

  async register(data: RegisterData): Promise<boolean> {
    try {
      const { user } = await createUserWithEmailAndPassword(this.auth, data.email, data.password);
      const profile: AppUser = {
        uid: user.uid,
        role: data.role,
        fullName: data.fullName.trim(),
        email: user.email ?? data.email,
        phone: data.phone,
      };
      try {
        const { uid, ...fields } = profile;
        await setDoc(doc(this.firestore, 'users', uid), {
          ...fields,
          createdAt: serverTimestamp(),
        });
      } catch (error) {
        // Không lưu được hồ sơ thì xóa tài khoản vừa tạo, để đăng ký lại được bằng email này.
        await deleteUser(user);
        throw error;
      }
      this.currentUser.set(profile);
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
        void this.toast.error('Tài khoản này chưa có hồ sơ. Vui lòng liên hệ quản trị viên.');
        return false;
      }
      this.currentUser.set(profile);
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
      email: data['email'],
      phone: data['phone'],
    };
  }

  private report(error: unknown): void {
    console.error(error);
    void this.toast.error(messageFor(error));
  }
}

function messageFor(error: unknown): string {
  switch (error instanceof FirebaseError ? error.code : '') {
    case 'auth/email-already-in-use':
      return 'Email này đã được đăng ký.';
    case 'auth/invalid-email':
      return 'Email không hợp lệ.';
    case 'auth/weak-password':
      return 'Mật khẩu quá yếu.';
    case 'auth/invalid-credential':
    case 'auth/user-not-found':
    case 'auth/wrong-password':
      return 'Email hoặc mật khẩu không đúng.';
    case 'auth/too-many-requests':
      return 'Bạn thử quá nhiều lần. Vui lòng đợi một lát.';
    case 'auth/network-request-failed':
    case 'unavailable':
      return 'Không có kết nối mạng. Vui lòng kiểm tra lại.';
    case 'auth/operation-not-allowed':
      return 'Chưa bật đăng nhập bằng email trong Firebase Console.';
    case 'permission-denied':
      return 'Không có quyền truy cập dữ liệu. Hãy kiểm tra Security Rules.';
    default:
      return 'Đã có lỗi xảy ra. Vui lòng thử lại.';
  }
}
