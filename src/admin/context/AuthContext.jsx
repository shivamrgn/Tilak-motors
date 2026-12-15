import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  adminAxios,
  setAdminAccessToken,
  setOnUnauthorized,
} from '../services/adminApi';
import { mockAdminState } from '../mocks/adminMockData';
import { isBackendConfigured, isNetworkOrUnavailableError } from '../../services/api';

const AuthContext = createContext(null);
const SESSION_USER_KEY = 'tm_admin_demo_user';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const logout = useCallback(async () => {
    setAdminAccessToken(null);
    setUser(null);
    sessionStorage.removeItem(SESSION_USER_KEY);
    try {
      if (isBackendConfigured()) {
        await adminAxios.post('/admin/auth/logout');
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    setOnUnauthorized(() => {
      setAdminAccessToken(null);
      setUser(null);
    });

    async function bootstrap() {
      if (isBackendConfigured()) {
        try {
          const res = await adminAxios.post('/admin/auth/refresh');
          if (res.data?.success) {
            setAdminAccessToken(res.data.data.accessToken);
            setUser(res.data.data.user);
            setLoading(false);
            return;
          }
        } catch (err) {
          if (!isNetworkOrUnavailableError(err)) {
            setLoading(false);
            return;
          }
        }
      }

      const savedDemo = sessionStorage.getItem(SESSION_USER_KEY);
      if (savedDemo) {
        try {
          setUser(JSON.parse(savedDemo));
        } catch {
          sessionStorage.removeItem(SESSION_USER_KEY);
        }
      }
      setLoading(false);
    }

    bootstrap();
  }, []);

  const login = async (email, password) => {
    if (isBackendConfigured()) {
      try {
        const res = await adminAxios.post('/admin/auth/login', {
          email,
          password,
        });
        if (res.data?.success) {
          setAdminAccessToken(res.data.data.accessToken);
          setUser(res.data.data.user);
          return res.data.data.user;
        }
      } catch (err) {
        if (!isNetworkOrUnavailableError(err)) {
          throw new Error(
            err.response?.data?.message || 'Invalid email or password'
          );
        }
      }
    }

    // Standalone mock fallback
    const lower = email.trim().toLowerCase();
    const matched = mockAdminState.users.find((u) => u.email === lower);
    const validPass =
      (lower === 'admin@tilakmotors.example' && password === 'ChangeMe@123') ||
      (lower === 'staff@tilakmotors.example' && password === 'Staff@1234');

    if (!matched || !validPass) {
      throw new Error('Invalid email or password');
    }

    setAdminAccessToken('demo-token');
    setUser(matched);
    sessionStorage.setItem(SESSION_USER_KEY, JSON.stringify(matched));
    return matched;
  };

  const changePassword = async (currentPassword, newPassword) => {
    if (isBackendConfigured()) {
      try {
        const res = await adminAxios.post('/admin/auth/change-password', {
          currentPassword,
          newPassword,
        });
        if (res.data?.success) {
          setUser(res.data.data);
          return res.data.data;
        }
      } catch (err) {
        if (!isNetworkOrUnavailableError(err)) {
          throw new Error(
            err.response?.data?.message || 'Failed to change password'
          );
        }
      }
    }

    const updated = { ...user, mustChangePassword: false };
    setUser(updated);
    sessionStorage.setItem(SESSION_USER_KEY, JSON.stringify(updated));
    return updated;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        isOwner: user?.role === 'admin',
        login,
        logout,
        changePassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
