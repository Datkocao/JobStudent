export type UserRole = 'student' | 'employer';

export interface AppUser {
  uid: string;
  role: UserRole;
  fullName: string;
  email: string;
  phone: string;
}
