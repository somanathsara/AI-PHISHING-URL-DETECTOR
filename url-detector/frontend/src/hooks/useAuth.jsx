import { createContext, useContext, useEffect, useState } from 'react';
import * as api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('ud_token');
    if (!token) {
      setLoading(false);
      return;
    }
    api
      .getMe()
      .then((res) => setUser(res.data.user))
      .catch(() => localStorage.removeItem('ud_token'))
      .finally(() => setLoading(false));
  }, []);

  const signIn = async (email, password) => {
    const res = await api.login(email, password);
    localStorage.setItem('ud_token', res.data.token);
    setUser(res.data.user);
    return res.data.user;
  };

  const signUp = async (name, email, password) => {
    const res = await api.register(name, email, password);
    localStorage.setItem('ud_token', res.data.token);
    setUser(res.data.user);
    return res.data.user;
  };

  const signOut = () => {
    localStorage.removeItem('ud_token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, signIn, signUp, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
