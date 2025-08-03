import React, { createContext, useState, useContext, useEffect, useCallback, ReactNode } from 'react';
import { User } from '../types';
import * as api from '../services/api';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  updateBalance: (newBalance: number) => void;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchUser = useCallback(async () => {
    try {
      // The backend will return 401 if no valid cookie is sent
      const currentUser = await api.getCurrentUser();
      setUser(currentUser);
    } catch (error) {
      // This means no session is active
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Check for an active session when the app loads
    fetchUser();
  }, [fetchUser]);

  const login = async (email: string, password: string) => {
    const loggedInUser = await api.login(email, password);
    setUser(loggedInUser);
  };

  const register = async (email: string, password: string) => {
    const newUser = await api.register(email, password);
    setUser(newUser);
  };

  const logout = async () => {
    await api.logout();
    setUser(null);
  };
  
  const updateBalance = (newBalance: number) => {
    if(user){
      setUser({...user, coins: newBalance});
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateBalance }}>
      {children}
    </AuthContext.Provider>
  );
};
