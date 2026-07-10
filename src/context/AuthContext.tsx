'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

export interface User {
  username: string;
  email: string;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (usernameOrEmail: string, password: string) => Promise<boolean>;
  signup: (username: string, email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  resetPassword: (email: string, password: string) => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | null>(null);

const SESSION_KEY = 'edsphere:auth:session';
const ACCOUNTS_KEY = 'edsphere:auth:accounts';

// Prepopulate localStorage with a default guest account for easy access
const DEFAULT_ACCOUNT = {
  username: 'guest',
  email: 'guest@edsphere.com',
  password: 'password123',
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Initialize and load session
  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        // Ensure accounts array exists and has the guest account
        const storedAccounts = localStorage.getItem(ACCOUNTS_KEY);
        if (!storedAccounts) {
          localStorage.setItem(ACCOUNTS_KEY, JSON.stringify([DEFAULT_ACCOUNT]));
        } else {
          const parsed = JSON.parse(storedAccounts);
          const hasGuest = parsed.some((acc: any) => acc.email === DEFAULT_ACCOUNT.email);
          if (!hasGuest) {
            localStorage.setItem(ACCOUNTS_KEY, JSON.stringify([DEFAULT_ACCOUNT, ...parsed]));
          }
        }

        // Restore user session
        const storedSession = localStorage.getItem(SESSION_KEY);
        if (storedSession) {
          setUser(JSON.parse(storedSession));
        }
      } catch (e) {
        console.error('Error initializing AuthContext', e);
      } finally {
        setIsLoading(false);
      }
    }
  }, []);

  const login = useCallback(async (usernameOrEmail: string, password: string): Promise<boolean> => {
    try {
      const stored = localStorage.getItem(ACCOUNTS_KEY);
      const accounts = stored ? JSON.parse(stored) : [DEFAULT_ACCOUNT];
      const match = accounts.find(
        (acc: any) =>
          (acc.email.toLowerCase() === usernameOrEmail.toLowerCase() ||
            acc.username.toLowerCase() === usernameOrEmail.toLowerCase()) &&
          acc.password === password
      );

      if (match) {
        const sessionUser: User = { username: match.username, email: match.email };
        localStorage.setItem(SESSION_KEY, JSON.stringify(sessionUser));
        setUser(sessionUser);
        return true;
      }
      return false;
    } catch {
      return false;
    }
  }, []);

  const signup = useCallback(async (username: string, email: string, password: string): Promise<boolean> => {
    try {
      const stored = localStorage.getItem(ACCOUNTS_KEY);
      const accounts = stored ? JSON.parse(stored) : [DEFAULT_ACCOUNT];

      // Check duplicate
      const duplicate = accounts.some(
        (acc: any) => acc.email.toLowerCase() === email.toLowerCase() || acc.username.toLowerCase() === username.toLowerCase()
      );

      if (duplicate) {
        return false;
      }

      const newAccount = { username, email, password };
      localStorage.setItem(ACCOUNTS_KEY, JSON.stringify([...accounts, newAccount]));

      // Log in automatically after signup
      const sessionUser: User = { username, email };
      localStorage.setItem(SESSION_KEY, JSON.stringify(sessionUser));
      setUser(sessionUser);
      return true;
    } catch {
      return false;
    }
  }, []);

  const logout = useCallback(async (): Promise<void> => {
    localStorage.removeItem(SESSION_KEY);
    setUser(null);
  }, []);

  const resetPassword = useCallback(async (email: string, password: string): Promise<boolean> => {
    try {
      const stored = localStorage.getItem(ACCOUNTS_KEY);
      const accounts = stored ? JSON.parse(stored) : [DEFAULT_ACCOUNT];

      const userIndex = accounts.findIndex((acc: any) => acc.email.toLowerCase() === email.toLowerCase());
      if (userIndex > -1) {
        accounts[userIndex].password = password;
        localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
        return true;
      }
      return false;
    } catch {
      return false;
    }
  }, []);

  return (
    <AuthContext.Provider value={{ user, isLoading, login, signup, logout, resetPassword }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
