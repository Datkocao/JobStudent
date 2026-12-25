export type EmployerType = 'individual' | 'business';
export type DocKind = 'studentCard' | 'citizenId';
export const DOC_KINDS: readonly DocKind[] = ['studentCard', 'citizenId'];

/** Phải khớp với isSchoolVerified() trong firestore.rules. */
export function isSchoolEmail(email: string): boolean {
  return /^[^@]+@[^@]+\.edu(\.vn)?$/i.test(email.trim());
}

export interface VerificationRequest {
  uid: string;
  companyName: string;
  taxCode: string;
  image: string;
  status: 'pending' | 'approved' | 'rejected';
}
