'use client';

import { createContext, useContext, useState, ReactNode } from 'react';
import { User } from './api';

interface AuthState {
  user: User;
  token: string | null;
  refreshUser: (user: User) => void;
}

const AuthContext = createContext<AuthState | null>(null);

const GUEST_USER: User = {
  id: 'guest',
  email: 'guest@mju.ac.th',
  name: 'ผู้ใช้ทดลอง',
  studentId: null,
  faculty: null,
  role: 'STUDENT',
  volunteerHours: 0,
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User>(GUEST_USER);

  return (
    <AuthContext.Provider value={{ user, token: null, refreshUser: setUser }}>{children}</AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
