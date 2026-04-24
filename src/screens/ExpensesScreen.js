import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import Screen from '../components/Screen';
import Input from '../components/Input';
import Button from '../components/Button';
import { useData } from '../context/DataContext';
import { CATEGORY_KEYS, getCategoryMeta, formatMoney } from '../utils/salaryCalculator';
import { colors, CURRENCY } from '../utils/theme';

export default function ExpensesScreen() {
  const { data, addExpense, deleteExpense } = useData();

  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [category, setCategory] = useState('food');
  const [error, setError] = useState('');

  const totalSpent = useMemo(
    () => data.expenses.reduce((s, e) => s + Number(e.amount), 0),
    [data.expenses]
  );

  async function handleAdd() {
    const amt = Number(amount);
    if (!amt || amt <= 0) {
      setError('Please enter a valid amount.');
      return;
    }
    setError('');
    await addExpense({ category, amount: amt, note });
    setAmount('');
    setNote('');
  }

  function handleDelete(id) {
    Alert.alert('Delete Expense', 'Are you sure you want to delete this expense?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteExpense(id) },
    ]);
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.bg }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <Screen>
        <Text style={styles.title}>Expenses</Text>
        <Text style={styles.subtitle}>Track what you actually spend this month.</Text>

        <View style={styles.totalCard}>
          <Text style={styles.totalLabel}>Total Spent This Month</Text>
          <Text style={styles.totalValue}>
            {formatMoney(totalSpent)} {CURRENCY}
          </Text>
          <Text style={styles.totalSub}>
            {data.expenses.length} transaction{data.expenses.length !== 1 ? 's' : ''} recorded
          </Text>
        </View>

        <View style={styles.formCard}>
          <Text style={styles.formTitle}>Add a new expense</Text>

          <Input
            label="Amount"
            value={amount}
            onChangeText={(v) => setAmount(v.replace(/[^0-9.]/g, ''))}
            placeholder="0"
            keyboardType="numeric"
          />

          <Text style={styles.label}>Category</Text>
          <View style={styles.chipsWrap}>
            {CATEGORY_KEYS.map((key) => {
              const meta = getCategoryMeta(key);
              const active = category === key;
              return (
                <TouchableOpacity
                  key={key}
                  style={[styles.chip, active && styles.chipActive]}
                  onPress={() => setCategory(key)}
                >
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>
                    {meta.icon} {meta.title}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Input
            label="Note (optional)"
            value={note}
            onChangeText={setNote}
            placeholder="Lunch with friends"
            autoCapitalize="sentences"
          />

          {!!error && (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          <Button title="Add Expense" onPress={handleAdd} />
        </View>

        <Text style={styles.sectionLabel}>History</Text>
        {data.expenses.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>🧾</Text>
            <Text style={styles.emptyTitle}>No expenses yet</Text>
            <Text style={styles.emptyText}>
              Add your first expense above to start tracking your spending.
            </Text>
          </View>
        ) : (
          data.expenses.map((e) => {
            const meta = getCategoryMeta(e.category);
            return (
              <TouchableOpacity
                key={e.id}
                style={styles.expenseCard}
                onLongPress={() => handleDelete(e.id)}
              >
                <View style={styles.expenseIcon}>
                  <Text style={{ fontSize: 22 }}>{meta.icon}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.expenseTitle}>{e.note || meta.title}</Text>
                  <Text style={styles.expenseSub}>
                    {meta.title} · {new Date(e.date).toLocaleDateString()}
                  </Text>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={styles.expenseAmt}>
                    -{formatMoney(e.amount)} {CURRENCY}
                  </Text>
                  <Text style={styles.deleteHint}>Long press to delete</Text>
                </View>
              </TouchableOpacity>
            );
          })
        )}
      </Screen>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  title: { color: colors.text, fontSize: 28, fontWeight: '900' },
  subtitle: { color: colors.textMuted, marginTop: 6, marginBottom: 16, lineHeight: 20 },
  totalCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 22,
    padding: 18,
    marginBottom: 16,
  },
  totalLabel: { color: colors.textMuted, fontSize: 12, fontWeight: '700' },
  totalValue: {
    color: colors.text,
    fontSize: 32,
    fontWeight: '900',
    marginTop: 6,
    letterSpacing: -0.5,
  },
  totalSub: { color: colors.textMuted, marginTop: 4, fontSize: 13 },
  formCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 24,
    padding: 18,
    marginBottom: 20,
  },
  formTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '900',
    marginBottom: 14,
  },
  label: { color: colors.textSoft, fontWeight: '800', marginBottom: 8, fontSize: 13 },
  chipsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
  chip: {
    backgroundColor: colors.surfaceDeep,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { color: colors.textSoft, fontWeight: '800', fontSize: 12 },
  chipTextActive: { color: colors.primaryText },
  errorBox: {
    backgroundColor: colors.redBg,
    borderWidth: 1,
    borderColor: colors.redBorder,
    borderRadius: 14,
    padding: 12,
    marginBottom: 12,
  },
  errorText: { color: colors.redText, fontWeight: '700' },
  sectionLabel: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '900',
    marginBottom: 12,
  },
  empty: { alignItems: 'center', paddingVertical: 30 },
  emptyIcon: { fontSize: 48, marginBottom: 10 },
  emptyTitle: { color: colors.text, fontSize: 18, fontWeight: '900', marginBottom: 6 },
  emptyText: { color: colors.textMuted, textAlign: 'center', paddingHorizontal: 30 },
  expenseCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 18,
    padding: 14,
    marginBottom: 10,
    gap: 12,
  },
  expenseIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: colors.greenBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  expenseTitle: { color: colors.text, fontWeight: '800' },
  expenseSub: { color: colors.textMuted, fontSize: 12, marginTop: 2 },
  expenseAmt: { color: '#fca5a5', fontWeight: '900', fontSize: 15 },
  deleteHint: { color: colors.textDim, fontSize: 10, marginTop: 2 },
});
