export type UserRole = 'Animal Experimenter' | 'TIPF/Animal Caretaker' | 'Administrator' | 'Student' | 'Manager' | 'Study Director';

export interface User {
  id: string;
  username: string;
  fullName: string;
  initials: string;
  role: UserRole;
  email: string;
  licenses: string[];
  isActive: boolean;
  createdAt: string;
  lastLogin?: string;
}

export interface LoginCredentials {
  username: string;
  password: string;
}