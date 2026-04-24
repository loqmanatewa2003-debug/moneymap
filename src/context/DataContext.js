import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from './AuthContext';
import { defaultPercentages } from '../utils/salaryCalculator';

// Each user gets their own data bucket keyed by email
const dataKey = (email) => `moneymap_data_${email}`;

const emptyData = {
  salary: '',
  percentages: defaultPercentages,
  savedAt: '',
  expenses: [], // [{ id, category, amount, note, date }]
  goals: [],    // [{ id, title, target, saved, createdAt, icon }]
};

const DataContext = createContext(null);

export function DataProvider({ children }) {
  const { user } = useAuth();
  const [data, setData] = useState(emptyData);
  const [ready, setReady] = useState(false);

  // Whenever the signed-in user changes, load that user's data
  useEffect(() => {
    if (!user) {
      setData(emptyData);
      setReady(false);
      return;
    }
    loadData();
  }, [user?.email]);

  async function loadData() {
    try {
      const raw = await AsyncStorage.getItem(dataKey(user.email));
      if (raw) {
        const parsed = JSON.parse(raw);
        // Merge with empty so missing fields on old data still work
        setData({ ...emptyData, ...parsed });
      } else {
        setData(emptyData);
      }
    } catch (e) {
      console.log('Data load failed:', e);
    } finally {
      setReady(true);
    }
  }

  // Persist and update state in one step
  async function persist(next) {
    setData(next);
    if (user) {
      try {
        await AsyncStorage.setItem(dataKey(user.email), JSON.stringify(next));
      } catch (e) {
        console.log('Persist failed:', e);
      }
    }
  }

  // --- Plan ---
  async function savePlan(salary, percentages) {
    const next = {
      ...data,
      salary,
      percentages,
      savedAt: new Date().toISOString(),
    };
    await persist(next);
  }

  async function clearPlan() {
    const next = { ...data, salary: '', percentages: defaultPercentages, savedAt: '' };
    await persist(next);
  }

  // --- Expenses ---
  async function addExpense({ category, amount, note }) {
    const expense = {
      id: String(Date.now()) + Math.random().toString(36).slice(2, 7),
      category,
      amount: Number(amount),
      note: note || '',
      date: new Date().toISOString(),
    };
    const next = { ...data, expenses: [expense, ...data.expenses] };
    await persist(next);
  }

  async function deleteExpense(id) {
    const next = { ...data, expenses: data.expenses.filter((e) => e.id !== id) };
    await persist(next);
  }

  // --- Goals ---
  async function addGoal({ title, target, icon }) {
    const goal = {
      id: String(Date.now()) + Math.random().toString(36).slice(2, 7),
      title,
      target: Number(target),
      saved: 0,
      icon: icon || '🎯',
      createdAt: new Date().toISOString(),
    };
    const next = { ...data, goals: [goal, ...data.goals] };
    await persist(next);
  }

  async function contributeToGoal(id, amount) {
    const next = {
      ...data,
      goals: data.goals.map((g) =>
        g.id === id ? { ...g, saved: g.saved + Number(amount) } : g
      ),
    };
    await persist(next);
  }

  async function deleteGoal(id) {
    const next = { ...data, goals: data.goals.filter((g) => g.id !== id) };
    await persist(next);
  }

  return (
    <DataContext.Provider
      value={{
        data,
        ready,
        savePlan,
        clearPlan,
        addExpense,
        deleteExpense,
        addGoal,
        contributeToGoal,
        deleteGoal,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be used inside DataProvider');
  return ctx;
}
