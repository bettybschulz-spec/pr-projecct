import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { SystemLogEntry } from '../types/SystemLog';
import { useAuth } from './AuthContext';

interface SystemLogContextType {
  logEntries: SystemLogEntry[];
  addLogEntry: (entry: Omit<SystemLogEntry, 'id' | 'timestamp' | 'userId' | 'userInitials' | 'userFullName'>) => void;
  clearLog: () => void;
}

const SystemLogContext = createContext<SystemLogContextType | undefined>(undefined);

export function SystemLogProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [logEntries, setLogEntries] = useState<SystemLogEntry[]>([]);

  useEffect(() => {
    // Load log entries from localStorage
    const storedLog = localStorage.getItem('etes_system_log');
    if (storedLog) {
      setLogEntries(JSON.parse(storedLog));
    }
  }, []);

  const addLogEntry = (entry: Omit<SystemLogEntry, 'id' | 'timestamp' | 'userId' | 'userInitials' | 'userFullName'>) => {
    if (!user) return;

    const newEntry: SystemLogEntry = {
      id: `LOG${Date.now()}`,
      timestamp: new Date().toISOString(),
      userId: user.id,
      userInitials: user.initials,
      userFullName: user.fullName,
      ...entry
    };

    const updatedEntries = [newEntry, ...logEntries].slice(0, 1000); // Keep last 1000 entries
    setLogEntries(updatedEntries);
    localStorage.setItem('etes_system_log', JSON.stringify(updatedEntries));
  };

  const clearLog = () => {
    setLogEntries([]);
    localStorage.removeItem('etes_system_log');
  };

  return (
    <SystemLogContext.Provider value={{ logEntries, addLogEntry, clearLog }}>
      {children}
    </SystemLogContext.Provider>
  );
}

export function useSystemLog() {
  const context = useContext(SystemLogContext);
  if (context === undefined) {
    throw new Error('useSystemLog must be used within a SystemLogProvider');
  }
  return context;
}