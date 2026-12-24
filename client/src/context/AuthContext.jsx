import { createContext, useContext, useEffect, useState } from 'react';
import { authApi } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('pitchline_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('pitchline_token');
    if (!token) {
      setLoading(false);
      return;
    }

    authApi
      .me()
      .then((res) => {
        setUser(res.user);
        localStorage.setItem('pitchline_user', JSON.stringify(res.user));
      })
      .catch(() => {
        localStorage.removeItem('pitchline_token');
        localStorage.removeItem('pitchline_user');
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  async function login(email, password) {
    const res = await authApi.login({ email, password });
    localStorage.setItem('pitchline_token', res.token);
    localStorage.setItem('pitchline_user', JSON.stringify(res.user));
    setUser(res.user);
    return res.user;
  }

  async function register(name, email, password) {
    const res = await authApi.register({ name, email, password });
    localStorage.setItem('pitchline_token', res.token);
    localStorage.setItem('pitchline_user', JSON.stringify(res.user));
    setUser(res.user);
    return res.user;
  }

  function logout() {
    localStorage.removeItem('pitchline_token');
    localStorage.removeItem('pitchline_user');
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
