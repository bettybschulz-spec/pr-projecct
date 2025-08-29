import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, UserRole, LoginCredentials } from '../types/User';

interface AuthContextType {
  user: User | null;
  login: (credentials: LoginCredentials) => Promise<boolean>;
  logout: () => void;
  updateUser: (updates: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Mock users for demonstration
const mockUsers: User[] = [
  {
    id: '1',
    username: 'admin',
    fullName: 'System Administrator',
    initials: 'SA',
    role: 'Administrator',
    email: 'admin@facility.com',
    licenses: ['ALL'],
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z'
  },
  {
    id: '2',
    username: 'experimenter1',
    fullName: 'Dr. Maria Anderson',
    initials: 'MA',
    role: 'Animal Experimenter',
    email: 'maria.anderson@facility.com',
    licenses: ['CANCER_RESEARCH', 'IMMUNOLOGY'],
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z'
  },
  {
    id: '3',
    username: 'caretaker1',
    fullName: 'John Thompson',
    initials: 'JT',
    role: 'TIPF/Animal Caretaker',
    email: 'john.thompson@facility.com',
    licenses: ['BASIC_CARE', 'MONITORING'],
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z'
  },
  {
    id: '4',
    username: 'student1',
    fullName: 'Emily Rodriguez',
    initials: 'ER',
    role: 'Student',
    email: 'emily.rodriguez@university.edu',
    licenses: ['BASIC_OBSERVATION'],
    isActive: true,
    createdAt: '2024-01-10T00:00:00Z'
  },
  {
    id: '5',
    username: 'manager1',
    fullName: 'Dr. Robert Chen',
    initials: 'RC',
    role: 'Manager',
    email: 'robert.chen@facility.com',
    licenses: ['MANAGEMENT', 'SCORE_SHEET_ADMIN'],
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z'
  },
  {
    id: '6',
    username: 'director1',
    fullName: 'Dr. Patricia Williams',
    initials: 'PW',
    role: 'Study Director',
    email: 'patricia.williams@facility.com',
    licenses: ['STUDY_OVERSIGHT', 'DATA_ACCESS'],
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z',
    lastLogin: '2024-01-15T07:45:00Z'
  }
];

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('etes_user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const login = async (credentials: LoginCredentials): Promise<boolean> => {
    // Mock authentication - in production, this would call your API
    const foundUser = mockUsers.find(u => 
      u.username === credentials.username && 
      credentials.password === 'password' // Mock password
    );

    if (foundUser) {
      const userWithLastLogin = {
        ...foundUser,
        lastLogin: new Date().toISOString()
      };
      setUser(userWithLastLogin);
      localStorage.setItem('etes_user', JSON.stringify(userWithLastLogin));
      return true;
    }
    return false;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('etes_user');
  };

  const updateUser = (updates: Partial<User>) => {
    if (user) {
      const updatedUser = { ...user, ...updates };
      setUser(updatedUser);
      localStorage.setItem('etes_user', JSON.stringify(updatedUser));
    }
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}