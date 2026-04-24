import React, { useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Screen from '../components/Screen';
import { Card } from '../components/Card';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { calculateSalaryPlan, formatMoney } from '../utils/salaryCalculator';
import { compareActualVsPlan, generateInsights } from '../utils/analysis';
import { colors, CURRENCY } from '../utils/theme';

export default function HomeScreen({ navigation }) {
  const { user } = useAuth();
  const { data } = useData();

  const plan = useMemo(
    () => calculateSalaryPlan(data.salary, data.percentages),
    [data.salary, data.percentages]
  );

  const totalSpent = useMemo(
    () => data.expenses.reduce((s, e) => s + Number(e.amount), 0),
    [data.expenses]
  );

  const salaryNum = Number(data.salary) || 0;
  const remaining = salaryNum - totalSpent;
  const comparison = useMemo(() => compareActualVsPlan(plan, data.expenses), [plan, data.expenses]);
  const insights = useMemo(() => generateInsights(comparison, salaryNum), [comparison, salaryNum]);

  const firstName = user?.name?.split(' ')[0] || 'there';

  return (
    <Screen>
      {/* Greeting */}
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.greeting}>Hi, {firstName} 👋</Text>
          <Text style={styles.date}>
            {new Date().toLocaleDateString('en-US', {
              weekday: 'long',
              month: 'long',
              day: 'numeric',
            })}
          </Text>
        </View>
      </View>

      {/* Main balance card */}
      <View style={styles.balanceCard}>
        <Text style={styles.balanceLabel}>This Month's Balance</Text>
        <Text style={styles.balanceValue}>
          {formatMoney(remaining)} <Text style={styles.currency}>{CURRENCY}</Text>
        </Text>

        <View style={styles.balanceStats}>
          <View style={styles.balanceStat}>
            <Text style={styles.statTitle}>Income</Text>
            <Text style={[styles.statValue, { color: colors.primary }]}>
              {formatMoney(salaryNum)} {CURRENCY}
            </Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.balanceStat}>
            <Text style={styles.statTitle}>Spent</Text>
            <Text style={[styles.statValue, { color: '#fca5a5' }]}>
              {formatMoney(totalSpent)} {CURRENCY}
            </Text>
          </View>
        </View>
      </View>

      {/* Quick actions */}
      <View style={styles.quickActions}>
        <TouchableOpacity
          style={styles.actionCard}
          onPress={() => navigation.navigate('Expenses')}
        >
          <Text style={styles.actionIcon}>➕</Text>
          <Text style={styles.actionText}>Add Expense</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.actionCard}
          onPress={() => navigation.navigate('Goals')}
        >
          <Text style={styles.actionIcon}>🎯</Text>
          <Text style={styles.actionText}>New Goal</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.actionCard}
          onPress={() => navigation.navigate('Ideas')}
        >
          <Text style={styles.actionIcon}>💡</Text>
          <Text style={styles.actionText}>Earn More</Text>
        </TouchableOpacity>
      </View>

      {/* Setup prompt if no plan */}
      {salaryNum <= 0 && (
        <Card>
          <Text style={styles.promptTitle}>👋 Let's set up your plan</Text>
          <Text style={styles.promptText}>
            Enter your monthly salary in the Planner tab to unlock smart budgeting, spending
            analysis, and goal predictions.
          </Text>
          <TouchableOpacity
            style={styles.promptButton}
            onPress={() => navigation.navigate('Planner')}
          >
            <Text style={styles.promptButtonText}>Open Planner →</Text>
          </TouchableOpacity>
        </Card>
      )}

      {/* Insights */}
      {insights.length > 0 && (
        <>
          <Text style={styles.sectionLabel}>💬 Insights</Text>
          {insights.map((ins, i) => (
            <View
              key={i}
              style={[
                styles.insightCard,
                ins.type === 'warning' && styles.insightWarn,
                ins.type === 'success' && styles.insightOk,
              ]}
            >
              <Text style={styles.insightIcon}>{ins.icon}</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.insightTitle}>{ins.title}</Text>
                <Text style={styles.insightText}>{ins.message}</Text>
              </View>
            </View>
          ))}
        </>
      )}

      {/* Budget overview */}
      {plan.length > 0 && (
        <>
          <Text style={styles.sectionLabel}>📊 Budget vs Actual</Text>
          <Card>
            {comparison.map((c) => {
              const pct = Math.min(c.percentUsed, 100);
              const over = c.status === 'over';
              return (
                <View key={c.key} style={styles.budgetRow}>
                  <View style={styles.budgetHead}>
                    <Text style={styles.budgetTitle}>
                      {c.icon} {c.title}
                    </Text>
                    <Text
                      style={[
                        styles.budgetPct,
                        over && { color: '#fca5a5' },
                      ]}
                    >
                      {Math.round(c.percentUsed)}%
                    </Text>
                  </View>
                  <View style={styles.budgetBar}>
                    <View
                      style={[
                        styles.budgetFill,
                        { width: `${pct}%` },
                        over && { backgroundColor: colors.danger },
                      ]}
                    />
                  </View>
                  <Text style={styles.budgetAmounts}>
                    {formatMoney(c.actual)} / {formatMoney(c.planned)} {CURRENCY}
                  </Text>
                </View>
              );
            })}
          </Card>
        </>
      )}

      {/* Recent expenses preview */}
      {data.expenses.length > 0 && (
        <>
          <Text style={styles.sectionLabel}>🧾 Recent Expenses</Text>
          <Card>
            {data.expenses.slice(0, 4).map((e) => (
              <View key={e.id} style={styles.expenseRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.expenseTitle}>
                    {e.note || e.category}
                  </Text>
                  <Text style={styles.expenseSub}>
                    {new Date(e.date).toLocaleDateString()} · {e.category}
                  </Text>
                </View>
                <Text style={styles.expenseAmt}>
                  -{formatMoney(e.amount)} {CURRENCY}
                </Text>
              </View>
            ))}
            {data.expenses.length > 4 && (
              <TouchableOpacity onPress={() => navigation.navigate('Expenses')}>
                <Text style={styles.viewAll}>View all →</Text>
              </TouchableOpacity>
            )}
          </Card>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 },
  greeting: { color: colors.text, fontSize: 26, fontWeight: '900' },
  date: { color: colors.textMuted, marginTop: 4, fontWeight: '600' },
  balanceCard: {
    backgroundColor: colors.primary,
    borderRadius: 28,
    padding: 22,
    marginBottom: 16,
  },
  balanceLabel: {
    color: colors.primaryText,
    fontWeight: '800',
    opacity: 0.7,
    fontSize: 13,
  },
  balanceValue: {
    color: colors.primaryText,
    fontSize: 40,
    fontWeight: '900',
    marginTop: 4,
    letterSpacing: -1,
  },
  currency: { fontSize: 26 },
  balanceStats: {
    flexDirection: 'row',
    marginTop: 18,
    backgroundColor: 'rgba(5,46,22,0.1)',
    borderRadius: 16,
    padding: 14,
  },
  balanceStat: { flex: 1 },
  statTitle: { color: colors.primaryText, fontSize: 12, fontWeight: '700', opacity: 0.7 },
  statValue: { fontWeight: '900', fontSize: 16, marginTop: 4 },
  divider: { width: 1, backgroundColor: 'rgba(5,46,22,0.2)', marginHorizontal: 14 },
  quickActions: { flexDirection: 'row', gap: 10, marginBottom: 18 },
  actionCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 18,
    paddingVertical: 16,
    alignItems: 'center',
  },
  actionIcon: { fontSize: 24 },
  actionText: { color: colors.text, fontWeight: '800', marginTop: 6, fontSize: 12 },
  sectionLabel: {
    color: colors.text,
    fontWeight: '900',
    fontSize: 18,
    marginTop: 10,
    marginBottom: 10,
  },
  promptTitle: { color: colors.text, fontWeight: '900', fontSize: 18, marginBottom: 8 },
  promptText: { color: colors.textMuted, lineHeight: 20, marginBottom: 14 },
  promptButton: {
    backgroundColor: colors.primary,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  promptButtonText: { color: colors.primaryText, fontWeight: '900' },
  insightCard: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 18,
    padding: 14,
    marginBottom: 10,
    gap: 12,
  },
  insightWarn: { backgroundColor: colors.yellowBg, borderColor: colors.yellowBorder },
  insightOk: { backgroundColor: colors.greenBg, borderColor: colors.greenBorder },
  insightIcon: { fontSize: 22 },
  insightTitle: { color: colors.text, fontWeight: '900', marginBottom: 4 },
  insightText: { color: colors.textSoft, fontSize: 13, lineHeight: 18 },
  budgetRow: { marginBottom: 14 },
  budgetHead: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  budgetTitle: { color: colors.text, fontWeight: '800' },
  budgetPct: { color: colors.primary, fontWeight: '900' },
  budgetBar: {
    height: 8,
    borderRadius: 999,
    backgroundColor: '#1e293b',
    overflow: 'hidden',
  },
  budgetFill: { height: '100%', backgroundColor: colors.primaryDeep, borderRadius: 999 },
  budgetAmounts: { color: colors.textMuted, fontSize: 12, marginTop: 4, fontWeight: '600' },
  expenseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSoft,
  },
  expenseTitle: { color: colors.text, fontWeight: '800' },
  expenseSub: { color: colors.textMuted, fontSize: 12, marginTop: 2 },
  expenseAmt: { color: '#fca5a5', fontWeight: '900' },
  viewAll: { color: colors.primary, fontWeight: '800', textAlign: 'center', marginTop: 10 },
});
