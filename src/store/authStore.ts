import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { User, UserRole } from '../types/domain';

const AUTH_TOKEN_KEY = '@hqos/auth_token';
const AUTH_USER_KEY = '@hqos/auth_user';

interface AuthStore {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;

  /** Hydrate auth state from AsyncStorage on app start */
  hydrate: () => Promise<void>;

  /** Log in with user and token */
  login: (user: User, token: string) => Promise<void>;

  /** Log out and clear persisted state */
  logout: () => Promise<void>;

  /** Quick role-based demo login (for dev/hackathon) */
  demoLogin: (role: UserRole) => Promise<void>;

  /** Update user profile */
  updateUser: (updates: Partial<User>) => void;
}

const demoUsers: Record<UserRole, User> = {
  patient: {
    id: 'demo-patient-001',
    name: 'Ravi Kumar',
    email: 'ravi@demo.com',
    phone: '+91 98765 43210',
    role: 'patient',
    createdAt: new Date().toISOString(),
  },
  nurse: {
    id: 'demo-nurse-001',
    name: 'Priya Sharma',
    email: 'priya@hospital.com',
    phone: '+91 98765 43211',
    role: 'nurse',
    department: 'Emergency',
    createdAt: new Date().toISOString(),
  },
  doctor: {
    id: 'demo-doctor-001',
    name: 'Dr. Anand Mehta',
    email: 'anand@hospital.com',
    phone: '+91 98765 43212',
    role: 'doctor',
    department: 'Emergency Medicine',
    createdAt: new Date().toISOString(),
  },
  admin: {
    id: 'demo-admin-001',
    name: 'Suresh Patel',
    email: 'admin@hospital.com',
    phone: '+91 98765 43213',
    role: 'admin',
    department: 'Administration',
    createdAt: new Date().toISOString(),
  },
};

export const useAuthStore = create<AuthStore>((set) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: true,

  hydrate: async () => {
    try {
      const [tokenValue, userValue] = await Promise.all([
        AsyncStorage.getItem(AUTH_TOKEN_KEY),
        AsyncStorage.getItem(AUTH_USER_KEY),
      ]);
      if (tokenValue && userValue) {
        const user = JSON.parse(userValue) as User;
        set({ user, token: tokenValue, isAuthenticated: true, isLoading: false });
      } else {
        set({ isLoading: false });
      }
    } catch {
      set({ isLoading: false });
    }
  },

  login: async (user, token) => {
    await Promise.all([
      AsyncStorage.setItem(AUTH_TOKEN_KEY, token),
      AsyncStorage.setItem(AUTH_USER_KEY, JSON.stringify(user)),
    ]);
    set({ user, token, isAuthenticated: true });
  },

  logout: async () => {
    await Promise.all([
      AsyncStorage.removeItem(AUTH_TOKEN_KEY),
      AsyncStorage.removeItem(AUTH_USER_KEY),
    ]);
    set({ user: null, token: null, isAuthenticated: false });
  },

  demoLogin: async (role) => {
    const user = demoUsers[role];
    const token = `demo-token-${role}-${Date.now()}`;
    await Promise.all([
      AsyncStorage.setItem(AUTH_TOKEN_KEY, token),
      AsyncStorage.setItem(AUTH_USER_KEY, JSON.stringify(user)),
    ]);
    set({ user, token, isAuthenticated: true });
  },

  updateUser: (updates) =>
    set((state) => ({
      user: state.user ? { ...state.user, ...updates } : null,
    })),
}));
