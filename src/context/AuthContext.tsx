import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User } from '../types';

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string, name: string) => Promise<void>;
  logout: () => void;
  updateUsage: (minutes: number) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem('localAuthUser');
    if (!stored) return;
    try {
      const parsed = JSON.parse(stored);
      setUser({
        ...parsed,
        createdAt: new Date(parsed.createdAt),
      });
    } catch {
      localStorage.removeItem('localAuthUser');
    }
  }, []);

  const persistUser = (nextUser: User | null) => {
    if (!nextUser) {
      localStorage.removeItem('localAuthUser');
      return;
    }
    localStorage.setItem('localAuthUser', JSON.stringify(nextUser));
  };

  const login = async (email: string, password: string) => {
    if (!password) throw new Error('Password is required');
    const existing = localStorage.getItem('localAuthUser');
    if (existing) {
      const parsed = JSON.parse(existing);
      const nextUser: User = { ...parsed, createdAt: new Date(parsed.createdAt) };
      setUser(nextUser);
      persistUser(nextUser);
      return;
    }

    const nextUser: User = {
      id: crypto.randomUUID(),
      email,
      name: email.split('@')[0] || 'Local User',
      tier: 'free',
      minutesUsed: 0,
      minutesAllowed: 1000,
      createdAt: new Date(),
    };
    setUser(nextUser);
    persistUser(nextUser);
  };

  const signup = async (email: string, password: string, name: string) => {
    if (!email || !password) throw new Error('Email and password are required');
    const nextUser: User = {
      id: crypto.randomUUID(),
      email,
      name: name || email.split('@')[0] || 'Local User',
      tier: 'free',
      minutesUsed: 0,
      minutesAllowed: 1000,
      createdAt: new Date(),
    };
    setUser(nextUser);
    persistUser(nextUser);
  };

  const logout = async () => {
    setUser(null);
    persistUser(null);
  };

  const updateUsage = async (minutes: number) => {
    if (user) {
      const newMinutes = user.minutesUsed + minutes;
      const nextUser = { ...user, minutesUsed: newMinutes };
      setUser(nextUser);
      persistUser(nextUser);
    }
  };

  return (
    <AuthContext.Provider value={{ user, login, signup, logout, updateUsage }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
