import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

// --- Storage keys ---
const USERS_KEY = 'moneymap_users';       // list of all registered users
const SESSION_KEY = 'moneymap_session';   // currently signed-in user email

const AuthContext = createContext(null);

// Simple (non-cryptographic) hash. This is a student project with local-only
// storage, so we aren't aiming for real security — just a way to avoid storing
// plain-text passwords in AsyncStorage.
function simpleHash(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (h << 5) - h + str.charCodeAt(i);
    h |= 0;
  }
  return String(h);
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);     // { email, name } or null
  const [loading, setLoading] = useState(true);

  // On app start, restore the session if one exists
  useEffect(() => {
    restoreSession();
  }, []);

  async function restoreSession() {
    try {
      const email = await AsyncStorage.getItem(SESSION_KEY);
      if (!email) {
        setLoading(false);
        return;
      }
      const users = await getAllUsers();
      const found = users.find((u) => u.email === email);
      if (found) setUser({ email: found.email, name: found.name });
    } catch (e) {
      console.log('Session restore failed:', e);
    } finally {
      setLoading(false);
    }
  }

  async function getAllUsers() {
    const raw = await AsyncStorage.getItem(USERS_KEY);
    return raw ? JSON.parse(raw) : [];
  }

  async function signUp({ name, email, password }) {
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanName = String(name || '').trim();

    if (!cleanName) return { ok: false, error: 'Please enter your name.' };
    if (!cleanEmail.includes('@') || !cleanEmail.includes('.')) {
      return { ok: false, error: 'Please enter a valid email.' };
    }
    if (!password || password.length < 4) {
      return { ok: false, error: 'Password must be at least 4 characters.' };
    }

    const users = await getAllUsers();
    if (users.some((u) => u.email === cleanEmail)) {
      return { ok: false, error: 'This email is already registered.' };
    }

    const newUser = {
      email: cleanEmail,
      name: cleanName,
      passwordHash: simpleHash(password),
      createdAt: new Date().toISOString(),
    };
    users.push(newUser);
    await AsyncStorage.setItem(USERS_KEY, JSON.stringify(users));
    await AsyncStorage.setItem(SESSION_KEY, cleanEmail);
    setUser({ email: cleanEmail, name: cleanName });
    return { ok: true };
  }

  async function signIn({ email, password }) {
    const cleanEmail = String(email || '').trim().toLowerCase();
    if (!cleanEmail || !password) {
      return { ok: false, error: 'Please fill in both fields.' };
    }
    const users = await getAllUsers();
    const found = users.find((u) => u.email === cleanEmail);
    if (!found) return { ok: false, error: 'No account with this email.' };
    if (found.passwordHash !== simpleHash(password)) {
      return { ok: false, error: 'Incorrect password.' };
    }
    await AsyncStorage.setItem(SESSION_KEY, cleanEmail);
    setUser({ email: found.email, name: found.name });
    return { ok: true };
  }

  async function signOut() {
    await AsyncStorage.removeItem(SESSION_KEY);
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, signUp, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
