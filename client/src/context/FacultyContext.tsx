import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import type { Faculty } from '../types';
import { registerFaculty } from '../api';

const STORAGE_KEY = 'faculty-portal-user';

interface FacultyContextValue {
  faculty: Faculty | null;
  isLoading: boolean;
  setFaculty: (faculty: Faculty) => void;
  register: (name: string, email: string) => Promise<void>;
  clearFaculty: () => void;
}

const FacultyContext = createContext<FacultyContextValue | null>(null);

export function FacultyProvider({ children }: { children: ReactNode }) {
  const [faculty, setFacultyState] = useState<Faculty | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        setFacultyState(JSON.parse(stored));
      } catch {
        localStorage.removeItem(STORAGE_KEY);
      }
    }
    setIsLoading(false);
  }, []);

  const setFaculty = (f: Faculty) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(f));
    setFacultyState(f);
  };

  const register = async (name: string, email: string) => {
    const result = await registerFaculty(name, email);
    setFaculty(result);
  };

  const clearFaculty = () => {
    localStorage.removeItem(STORAGE_KEY);
    setFacultyState(null);
  };

  return (
    <FacultyContext.Provider value={{ faculty, isLoading, setFaculty, register, clearFaculty }}>
      {children}
    </FacultyContext.Provider>
  );
}

export function useFaculty() {
  const ctx = useContext(FacultyContext);
  if (!ctx) throw new Error('useFaculty must be used within FacultyProvider');
  return ctx;
}
