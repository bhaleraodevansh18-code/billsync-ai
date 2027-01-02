import { createContext, useContext, useEffect, useState } from 'react';

const BASE = import.meta.env.VITE_API_URL || '/api';
const AuthContext = createContext(null);

const getStoredToken = () => {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('bs_token') || sessionStorage.getItem('bs_token');
};
const clearStoredToken = () => {
  localStorage.removeItem('bs_token');
  sessionStorage.removeItem('bs_token');
};
const saveToken = (token, remember = true) => {
  clearStoredToken();
  if (remember) localStorage.setItem('bs_token', token);
  else sessionStorage.setItem('bs_token', token);
};

async function parseJson(res, fallback) {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || fallback);
  return data;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() => Boolean(getStoredToken()));

  // Restore session from localStorage or sessionStorage on mount
  useEffect(() => {
    const token = getStoredToken();
    if (!token) {
      setLoading(false);
      return;
    }
    fetch(`${BASE}/auth/me`, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => {
        if (d.user) setUser(d.user);
        else clearStoredToken();
      })
      .catch(() => clearStoredToken())
      .finally(() => setLoading(false));
  }, []);

  const signup = async (name, email, password) => {
    const res = await fetch(`${BASE}/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password }),
    });
    const data = await parseJson(res, 'Signup failed. Please try again.');
    return data.user;
  };

  const login = async (email, password, remember = true) => {
    const res = await fetch(`${BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, remember }),
    });
    const data = await parseJson(res, 'Login failed. Please check your credentials.');
    saveToken(data.token, remember);
    setUser(data.user);
    return data.user;
  };

  const loginWithGoogle = async (credential, remember = true) => {
    const res = await fetch(`${BASE}/auth/google`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ credential, remember }),
    });
    const data = await parseJson(res, 'Google sign-in failed.');
    saveToken(data.token, remember);
    setUser(data.user);
    return data.user;
  };

  const loginDemo = async () => {
    const res = await fetch(`${BASE}/auth/demo`, { method: 'POST' });
    const data = await parseJson(res, 'Could not start demo session.');
    saveToken(data.token, false);
    setUser(data.user);
    return data.user;
  };

  const forgotPassword = async (email) => {
    const res = await fetch(`${BASE}/auth/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });
    return parseJson(res, 'Could not send reset link.');
  };

  const logout = () => {
    clearStoredToken();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, signup, login, loginWithGoogle, loginDemo, forgotPassword, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
