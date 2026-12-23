import { FirebaseError } from 'firebase/app';

/** Đổi mã lỗi Firebase sang thông báo tiếng Việt. */
export function firebaseErrorMessage(error: unknown): string {
  switch (error instanceof FirebaseError ? error.code : '') {
    case 'auth/email-already-in-use':
      return 'errorEmailInUse';
    case 'auth/invalid-email':
      return 'errorInvalidEmail';
    case 'auth/weak-password':
      return 'errorWeakPassword';
    case 'auth/invalid-credential':
    case 'auth/user-not-found':
    case 'auth/wrong-password':
      return 'errorWrongCredential';
    case 'auth/too-many-requests':
      return 'errorTooManyRequests';
    case 'auth/network-request-failed':
    case 'unavailable':
      return 'errorNetwork';
    case 'auth/operation-not-allowed':
      return 'errorEmailLoginDisabled';
    case 'permission-denied':
      return 'errorPermissionDenied';
    default:
      return 'errorUnknown';
  }
}
