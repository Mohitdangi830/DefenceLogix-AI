import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserRole } from '../types';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (email: string, password?: string) => Promise<boolean>;
  logout: () => void;
  switchRole: (role: UserRole) => Promise<void>;
  hasPermission: (allowedRoles: UserRole[]) => boolean;
}

const DEMO_USERS: Record<UserRole, { email: string; name: string; serviceNumber: string; clearanceLevel: string; department: string }> = {
  admin: {
    email: 'admin@demologix.local',
    name: 'Brig. Rajesh Varma (Retd.)',
    serviceNumber: 'IC-48291X',
    clearanceLevel: 'LEVEL 5 - TOP SECRET (DEMO)',
    department: 'Directorate General of Operational Logistics'
  },
  logistics_officer: {
    email: 'officer@demologix.local',
    name: 'Col. Amitav Sengupta',
    serviceNumber: 'IC-51203M',
    clearanceLevel: 'LEVEL 4 - SECRET (DEMO)',
    department: 'Forward Supply Corps Command'
  },
  inventory_manager: {
    email: 'inventory@demologix.local',
    name: 'Lt. Col. Priya Menon',
    serviceNumber: 'IC-54910K',
    clearanceLevel: 'LEVEL 3 - CONFIDENTIAL (DEMO)',
    department: 'Central Ordnance Depot Management'
  },
  transport_manager: {
    email: 'transport@demologix.local',
    name: 'Maj. Vikramaditya Rathore',
    serviceNumber: 'IC-59821P',
    clearanceLevel: 'LEVEL 3 - CONFIDENTIAL (DEMO)',
    department: 'Army Service Corps (Mechanical Transport)'
  },
  analyst: {
    email: 'analyst@demologix.local',
    name: 'Dr. Sunita Kulkarni',
    serviceNumber: 'CIV-DS-8842',
    clearanceLevel: 'LEVEL 3 - CONFIDENTIAL (DEMO)',
    department: 'Defence Data Science & Operational Research Lab'
  },
  viewer: {
    email: 'viewer@demologix.local',
    name: 'Capt. Rohan Deshmukh',
    serviceNumber: 'IC-64112A',
    clearanceLevel: 'LEVEL 2 - RESTRICTED (DEMO)',
    department: 'Staff College Logistics Observer Division'
  }
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    // Default to Logistics Officer for best demonstration workflow
    return {
      id: 'USR-002',
      email: DEMO_USERS.logistics_officer.email,
      name: DEMO_USERS.logistics_officer.name,
      role: 'logistics_officer',
      serviceNumber: DEMO_USERS.logistics_officer.serviceNumber,
      clearanceLevel: DEMO_USERS.logistics_officer.clearanceLevel,
      department: DEMO_USERS.logistics_officer.department,
      createdAt: '2026-01-12T09:30:00.000Z'
    };
  });

  const [token, setToken] = useState<string | null>('demo-jwt-token-mod-26251');

  const login = async (email: string, _password?: string): Promise<boolean> => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password: 'demo' })
      });
      if (!res.ok) return false;
      const data = await res.json();
      setUser(data.user);
      setToken(data.token);
      return true;
    } catch (err) {
      console.error('Login error:', err);
      // Fallback to local demo user
      const matchedRole = Object.entries(DEMO_USERS).find(([_, u]) => u.email.toLowerCase() === email.toLowerCase());
      if (matchedRole) {
        const [roleKey, demoU] = matchedRole;
        setUser({
          id: `USR-${roleKey}`,
          email: demoU.email,
          name: demoU.name,
          role: roleKey as UserRole,
          serviceNumber: demoU.serviceNumber,
          clearanceLevel: demoU.clearanceLevel,
          department: demoU.department,
          createdAt: new Date().toISOString()
        });
        setToken('local-fallback-token');
        return true;
      }
      return false;
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
  };

  const switchRole = async (newRole: UserRole) => {
    const demo = DEMO_USERS[newRole];
    await login(demo.email, 'demo1234');
  };

  const hasPermission = (allowedRoles: UserRole[]): boolean => {
    if (!user) return false;
    if (user.role === 'admin') return true;
    return allowedRoles.includes(user.role);
  };

  return (
    <AuthContext.Provider value={{ user, token, isAuthenticated: !!user, login, logout, switchRole, hasPermission }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
