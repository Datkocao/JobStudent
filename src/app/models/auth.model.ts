import { CompanyInfo, UserRole } from './user.model';

export interface LoginData {
  email: string;
  password: string;
}

export interface RegisterData extends LoginData {
  role: UserRole;
  fullName: string;
  phone: string;
  company?: CompanyInfo;
  employerType?: 'individual' | 'business';
}
