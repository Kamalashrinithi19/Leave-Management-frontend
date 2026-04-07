import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { login as loginRequest } from '../services/authService';
import { DASHBOARD_PATHS } from '../utils/constants';
import { findUserByCredentials, findUserByEmail } from '../utils/storage';

const AuthContext = createContext(null);

const getStoredAuth = () => {
  try {
    const raw = localStorage.getItem('lms_auth');
    return raw ? JSON.parse(raw) : null;
  } catch (error) {
    return null;
  }
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(getStoredAuth);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      localStorage.setItem('lms_auth', JSON.stringify(user));
      localStorage.setItem('lms_token', user.token);
    } else {
      localStorage.removeItem('lms_auth');
      localStorage.removeItem('lms_token');
    }
  }, [user]);

  const login = async (credentials) => {
    setLoading(true);

    try {
      let payload;

      try {
        payload = await loginRequest({
          email: credentials.email,
          password: credentials.password
        });
      } catch (error) {
        const matchedUser = findUserByCredentials(credentials);

        if (!matchedUser) {
          throw new Error('Invalid credentials');
        }

        payload = {
          user: matchedUser,
          token: `demo-token-${matchedUser.role}-${matchedUser.id}`
        };
      }

      const localRecord = findUserByEmail(payload.user.email);
      const mergedUser = {
        ...localRecord,
        ...payload.user,
        token: payload.token
      };

      setUser(mergedUser);
      return DASHBOARD_PATHS[mergedUser.role];
    } finally {
      setLoading(false);
    }
  };

  const refreshUser = (nextUser) => {
    setUser((current) => (current && current.id === nextUser.id ? { ...current, ...nextUser } : current));
  };

  const logout = () => setUser(null);

  const value = useMemo(
    () => ({
      user,
      loading,
      login,
      logout,
      refreshUser,
      isAuthenticated: Boolean(user)
    }),
    [loading, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
