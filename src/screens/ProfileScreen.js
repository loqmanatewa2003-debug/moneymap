import React from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import Screen from '../components/Screen';
import Button from '../components/Button';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { formatMoney } from '../utils/salaryCalculator';
import { colors, CURRENCY } from '../utils/theme';

export default function ProfileScreen() {
  const { user, signOut } = useAuth();
  const { data } = useData();

  const totalSpent = data.expenses.reduce((s, e) => s + Number(e.amount), 0);
  const totalSavedToGoals = data.goals.reduce((s, g) => s + Number(g.saved), 0);
  const initials = (user?.name || 'U')
    .split(' ')
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');

  function handleLogout() {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: () => signOut() },
    ]);
  }

  return (
    <Screen>
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initials}</Text>
        </View>
        <Text style={styles.name}>{user?.name}</Text>
        <Text style={styles.email}>{user?.email}</Text>
      </View>

      <View style={styles.statsGrid}>
        <View style={styles.statCard}>
          <Text style={styles.statIcon}>💰</Text>
          <Text style={styles.statLabel}>Monthly Income</Text>
          <Text style={styles.statValue}>
            {formatMoney(data.salary || 0)} {CURRENCY}
          </Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statIcon}>🧾</Text>
          <Text style={styles.statLabel}>Expenses Logged</Text>
          <Text style={styles.statValue}>{data.expenses.length}</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statIcon}>🎯</Text>
          <Text style={styles.statLabel}>Active Goals</Text>
          <Text style={styles.statValue}>{data.goals.length}</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statIcon}>💵</Text>
          <Text style={styles.statLabel}>Total Spent</Text>
          <Text style={styles.statValue}>
            {formatMoney(totalSpent)} {CURRENCY}
          </Text>
        </View>
      </View>

      <View style={styles.infoCard}>
        <Text style={styles.infoTitle}>About MoneyMap Pro</Text>
        <Text style={styles.infoText}>
          MoneyMap helps you divide your income, track your spending, reach financial goals, and
          discover new ways to increase your earnings — all in one simple app.
        </Text>
        <Text style={styles.infoLine}>• Plan your salary into smart categories</Text>
        <Text style={styles.infoLine}>• Track real expenses vs your plan</Text>
        <Text style={styles.infoLine}>• Predict when you'll reach your goals</Text>
        <Text style={styles.infoLine}>• Discover 12+ income ideas</Text>
        <Text style={styles.infoLine}>• All your data stays on your device</Text>
      </View>

      <View style={styles.versionCard}>
        <Text style={styles.versionLabel}>Version</Text>
        <Text style={styles.versionValue}>2.0.0 · Made for Altinbas University</Text>
      </View>

      <Button title="Sign Out" onPress={handleLogout} variant="danger" />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { alignItems: 'center', marginTop: 10, marginBottom: 24 },
  avatar: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  avatarText: { color: colors.primaryText, fontSize: 30, fontWeight: '900' },
  name: { color: colors.text, fontSize: 22, fontWeight: '900' },
  email: { color: colors.textMuted, marginTop: 4, fontWeight: '600' },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 16 },
  statCard: {
    width: '48%',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 18,
    padding: 14,
  },
  statIcon: { fontSize: 22, marginBottom: 6 },
  statLabel: { color: colors.textMuted, fontSize: 12, fontWeight: '700' },
  statValue: { color: colors.text, fontSize: 17, fontWeight: '900', marginTop: 4 },
  infoCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 22,
    padding: 18,
    marginBottom: 14,
  },
  infoTitle: { color: colors.text, fontSize: 18, fontWeight: '900', marginBottom: 8 },
  infoText: { color: colors.textMuted, lineHeight: 21, marginBottom: 12 },
  infoLine: { color: colors.textSoft, lineHeight: 22, fontSize: 13 },
  versionCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    padding: 14,
    marginBottom: 16,
  },
  versionLabel: { color: colors.textMuted, fontSize: 12, fontWeight: '700' },
  versionValue: { color: colors.text, fontWeight: '800', marginTop: 4 },
});
