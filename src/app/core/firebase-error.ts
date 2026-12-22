import { FirebaseError } from 'firebase/app';

/** Đổi mã lỗi Firebase sang thông báo tiếng Việt. */
export function firebaseErrorMessage(error: unknown): string {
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
