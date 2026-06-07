import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { User, UserRole } from '../types/domain';
import { USE_LIVE_API } from '../config';
import { checkApiHealth, fetchCurrentUser, loginUser, refreshToken } from '../services/api';

const AUTH_TOKEN_KEY = '@hqos/auth_token';
const AUTH_USER_KEY = '@hqos/auth_user';

interface AuthStore {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  apiAvailable: boolean;

  hydrate: () => Promise<void>;
  login: (user: User, token: string) => Promise<void>;
  loginWithCredentials: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  demoLogin: (role: UserRole) => Promise<void>;
  updateUser: (updates: Partial<User>) => void;
}

const demoCredentials: Record<UserRole, { email: string; password: string }> = {
  patient: { email: 'ravi@demo.com', password: 'demo123' },
  nurse: { email: 'priya@hospital.com', password: 'demo123' },
  doctor: { email: 'anand@hospital.com', password: 'demo123' },
  admin: { email: 'admin@hospital.com', password: 'demo123' },
};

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

export const useAuthStore = create<AuthStore>((set, get) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: true,
  apiAvailable: false,

  hydrate: async () => {
    try {
      const apiOk = USE_LIVE_API && (await checkApiHealth());
      set({ apiAvailable: apiOk });

      const [tokenValue, userValue] = await Promise.all([
        AsyncStorage.getItem(AUTH_TOKEN_KEY),
        AsyncStorage.getItem(AUTH_USER_KEY),
      ]);

      if (tokenValue && userValue) {
        let user = JSON.parse(userValue) as User;
        if (apiOk && !tokenValue.startsWith('demo-token-')) {
          try {
            const refreshed = await refreshToken(tokenValue);
            await AsyncStorage.setItem(AUTH_TOKEN_KEY, refreshed.token);
            user = await fetchCurrentUser();
            await AsyncStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
            set({
              user,
              token: refreshed.token,
              isAuthenticated: true,
              isLoading: false,
            });
            return;
          } catch {
            await AsyncStorage.multiRemove([AUTH_TOKEN_KEY, AUTH_USER_KEY]);
            set({ isLoading: false });
            return;
          }
        }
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

  loginWithCredentials: async (email, password) => {
    const { apiAvailable } = get();
    if (apiAvailable) {
      const { user, token } = await loginUser(email, password);
      await get().login(user, token);
      return;
    }
    throw new Error('Backend unavailable. Start the API server or use quick demo login.');
  },

  logout: async () => {
    await Promise.all([
      AsyncStorage.removeItem(AUTH_TOKEN_KEY),
      AsyncStorage.removeItem(AUTH_USER_KEY),
    ]);
    set({ user: null, token: null, isAuthenticated: false });
  },

  demoLogin: async (role) => {
    const { apiAvailable } = get();
    if (apiAvailable) {
      try {
        const creds = demoCredentials[role];
        const { user, token } = await loginUser(creds.email, creds.password);
        await get().login(user, token);
        return;
      } catch {
        // fall through to offline demo
      }
    }
    const user = demoUsers[role];
    const token = `demo-token-${role}-${Date.now()}`;
    await get().login(user, token);
  },

  updateUser: (updates) =>
    set((state) => ({
      user: state.user ? { ...state.user, ...updates } : null,
    })),
}));
