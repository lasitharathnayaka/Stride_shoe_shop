import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { apiRequest, getAuthToken, setAuthToken } from '@/services/api';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: string;
  tier: string;
  points: number;
  fitProfile: string;
}

interface AuthResponse {
  token: string;
  user: AuthUser;
}

interface AuthContextValue {
  user: AuthUser | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<AuthUser>;
  register: (name: string, email: string, password: string) => Promise<AuthUser>;
  logout: () => void;
}

const USER_STORAGE_KEY = 'stride_auth_user_v1';

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => {
    try {
      const raw = window.localStorage.getItem(USER_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as AuthUser) : null;
    } catch {
      return null;
    }
  });
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const token = getAuthToken();
    if (!token) return;
    setIsLoading(true);
    apiRequest<AuthUser>('/auth/me')
      .then((profile) => {
        setUser(profile);
        window.localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(profile));
      })
      .catch(() => {
        // Keep cached user if backend is offline; clear only on explicit logout
      })
      .finally(() => setIsLoading(false));
  }, []);

  const persistSession = (res: AuthResponse) => {
    setAuthToken(res.token);
    setUser(res.user);
    try {
      window.localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(res.user));
    } catch {
      // ignore
    }
  };

  const login = async (email: string, password: string) => {
    const res = await apiRequest<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    persistSession(res);
    return res.user;
  };

  const register = async (name: string, email: string, password: string) => {
    const res = await apiRequest<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    });
    persistSession(res);
    return res.user;
  };

  const logout = () => {
    setAuthToken(null);
    setUser(null);
    try {
      window.localStorage.removeItem(USER_STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
