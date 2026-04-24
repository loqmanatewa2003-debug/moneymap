import React, { useState, useEffect, useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import Screen from '../components/Screen';
import Input from '../components/Input';
import Button from '../components/Button';
import CategoryCard from '../components/CategoryCard';
import { useData } from '../context/DataContext';
import {
  calculateSalaryPlan,
  defaultPercentages,
  getTotalPercentage,
  formatMoney,
  CATEGORY_KEYS,
  getCategoryMeta,
} from '../utils/salaryCalculator';
import { colors, CURRENCY } from '../utils/theme';

export default function PlannerScreen() {
  const { data, savePlan, clearPlan } = useData();

  const [salary, setSalary] = useState(data.salary || '');
  const [customMode, setCustomMode] = useState(false);
  const [percentages, setPercentages] = useState(data.percentages || defaultPercentages);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  // Keep local state in sync if context data changes (e.g. after login)
  useEffect(() => {
    setSalary(data.salary || '');
    setPercentages(data.percentages || defaultPercentages);
  }, [data.salary, data.percentages]);

  const totalPercentage = useMemo(() => getTotalPercentage(percentages), [percentages]);

  const plan = useMemo(
    () => calculateSalaryPlan(salary, percentages),
    [salary, percentages]
  );

  const totalPlanned = useMemo(
    () => plan.reduce((sum, i) => sum + i.amount, 0),
    [plan]
  );

  function handlePercentageChange(key, value) {
    const cleaned = value.replace(/[^0-9]/g, '');
    setPercentages((prev) => ({ ...prev, [key]: cleaned }));
  }

  async function handleSave() {
    const salaryValue = Number(salary);
    if (!salaryValue || salaryValue <= 0) {
      setError('Please enter a valid monthly salary.');
      return;
    }
    if (customMode && totalPercentage !== 100) {
      setError(`Total percentage must be 100%. Current total is ${totalPercentage}%.`);
      return;
    }
    setError('');
    await savePlan(salaryValue, percentages);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  async function handleClear() {
    await clearPlan();
    setSalary('');
    setPercentages(defaultPercentages);
    setSaved(false);
  }

  function resetDefaults() {
    setPercentages(defaultPercentages);
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.bg }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <Screen>
        <View style={styles.header}>
          <Text style={styles.title}>Plan Your Money</Text>
          <Text style={styles.subtitle}>
            Enter your monthly income and see where every lira should go.
          </Text>
        </View>

        <View style={styles.card}>
          <Input
            label="Monthly Income"
            value={String(salary)}
            onChangeText={(v) => setSalary(v.replace(/[^0-9]/g, ''))}
            placeholder="Example: 30000"
            keyboardType="numeric"
          />

          <View style={styles.toggleRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.toggleTitle}>Customize percentages</Text>
              <Text style={styles.toggleSub}>Default plan uses the 30/15/15/10/10/10/5/5 rule</Text>
            </View>
            <TouchableOpacity
              style={[styles.toggleBtn, customMode && styles.toggleBtnOn]}
              onPress={() => setCustomMode((p) => !p)}
            >
              <Text style={[styles.toggleBtnText, customMode && styles.toggleBtnTextOn]}>
                {customMode ? 'ON' : 'OFF'}
              </Text>
            </TouchableOpacity>
          </View>

          {customMode && (
            <View style={styles.customBox}>
              {CATEGORY_KEYS.map((key) => {
                const meta = getCategoryMeta(key);
                return (
                  <View key={key} style={styles.pctRow}>
                    <Text style={styles.pctLabel}>
                      {meta.icon} {meta.title}
                    </Text>
                    <View style={styles.pctInputWrap}>
                      <Input
                        value={String(percentages[key] ?? '')}
                        onChangeText={(v) => handlePercentageChange(key, v)}
                        keyboardType="numeric"
                      />
                    </View>
                  </View>
                );
              })}

              <View
                style={[
                  styles.totalBox,
                  totalPercentage === 100 ? styles.totalGood : styles.totalBad,
                ]}
              >
                <Text style={styles.totalText}>Total: {totalPercentage}%</Text>
              </View>

              <TouchableOpacity style={styles.resetBtn} onPress={resetDefaults}>
                <Text style={styles.resetText}>Reset to Recommended</Text>
              </TouchableOpacity>
            </View>
          )}

          {!!error && (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          {saved && (
            <View style={styles.savedBox}>
              <Text style={styles.savedText}>✓ Plan saved successfully</Text>
            </View>
          )}

          <Button title="Save My Plan" onPress={handleSave} />
          {!!data.salary && (
            <TouchableOpacity style={styles.clearBtn} onPress={handleClear}>
              <Text style={styles.clearText}>Clear saved plan</Text>
            </TouchableOpacity>
          )}
        </View>

        {plan.length > 0 && (
          <>
            <View style={styles.summaryRow}>
              <View style={styles.summaryCard}>
                <Text style={styles.summaryLabel}>Monthly Income</Text>
                <Text style={styles.summaryVal}>
                  {formatMoney(salary)} {CURRENCY}
                </Text>
              </View>
              <View style={styles.summaryCard}>
                <Text style={styles.summaryLabel}>Total Planned</Text>
                <Text style={styles.summaryVal}>
                  {formatMoney(totalPlanned)} {CURRENCY}
                </Text>
              </View>
            </View>

            <Text style={styles.listTitle}>Your Money Distribution</Text>
            {plan.map((item) => (
              <CategoryCard key={item.key} item={item} />
            ))}
          </>
        )}
      </Screen>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  header: { marginBottom: 16 },
  title: { color: colors.text, fontSize: 28, fontWeight: '900' },
  subtitle: { color: colors.textMuted, marginTop: 6, lineHeight: 20 },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 24,
    padding: 18,
    marginBottom: 16,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(2,6,23,0.55)',
    borderWidth: 1,
    borderColor: colors.borderSoft,
    borderRadius: 16,
    padding: 12,
    marginBottom: 14,
  },
  toggleTitle: { color: colors.text, fontWeight: '800', fontSize: 14 },
  toggleSub: { color: colors.textMuted, fontSize: 12, marginTop: 2 },
  toggleBtn: {
    minWidth: 60,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 999,
    backgroundColor: '#334155',
    alignItems: 'center',
  },
  toggleBtnOn: { backgroundColor: colors.primary },
  toggleBtnText: { color: '#fff', fontWeight: '900' },
  toggleBtnTextOn: { color: colors.primaryText },
  customBox: {
    backgroundColor: 'rgba(2,6,23,0.4)',
    borderWidth: 1,
    borderColor: colors.borderSoft,
    borderRadius: 18,
    padding: 12,
    marginBottom: 14,
  },
  pctRow: { marginBottom: 2 },
  pctLabel: { color: colors.textSoft, fontWeight: '700', marginBottom: 4, fontSize: 13 },
  pctInputWrap: {},
  totalBox: { padding: 12, borderRadius: 14, alignItems: 'center', marginTop: 4 },
  totalGood: { backgroundColor: colors.greenBg, borderWidth: 1, borderColor: colors.greenBorder },
  totalBad: { backgroundColor: colors.redBg, borderWidth: 1, borderColor: colors.redBorder },
  totalText: { color: '#fff', fontWeight: '800' },
  resetBtn: {
    marginTop: 10,
    backgroundColor: '#1e293b',
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
  },
  resetText: { color: colors.textSoft, fontWeight: '800' },
  errorBox: {
    backgroundColor: colors.redBg,
    borderWidth: 1,
    borderColor: colors.redBorder,
    borderRadius: 14,
    padding: 12,
    marginBottom: 12,
  },
  errorText: { color: colors.redText, fontWeight: '700' },
  savedBox: {
    backgroundColor: colors.greenBg,
    borderWidth: 1,
    borderColor: colors.greenBorder,
    borderRadius: 14,
    padding: 12,
    marginBottom: 12,
  },
  savedText: { color: colors.greenText, fontWeight: '800', textAlign: 'center' },
  clearBtn: { marginTop: 10, alignItems: 'center', paddingVertical: 8 },
  clearText: { color: '#fca5a5', fontWeight: '700' },
  summaryRow: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  summaryCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 18,
    padding: 14,
  },
  summaryLabel: { color: colors.textMuted, fontSize: 12, fontWeight: '700' },
  summaryVal: { color: colors.text, fontWeight: '900', fontSize: 17, marginTop: 6 },
  listTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '900',
    marginBottom: 12,
    marginTop: 4,
  },
});
