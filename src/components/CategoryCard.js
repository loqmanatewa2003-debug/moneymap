import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { formatMoney } from '../utils/salaryCalculator';
import { colors, CURRENCY } from '../utils/theme';

export default function CategoryCard({ item }) {
  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <View style={styles.iconWrap}>
          <Text style={styles.icon}>{item.icon}</Text>
        </View>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{item.percentage}%</Text>
        </View>
      </View>
      <Text style={styles.title}>{item.title}</Text>
      <Text style={styles.description}>{item.description}</Text>
      <Text style={styles.amount}>{formatMoney(item.amount)} {CURRENCY}</Text>
      <View style={styles.progressBar}>
        <View style={[styles.progressFill, { width: `${item.percentage}%` }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surfaceSolid,
    borderWidth: 1, borderColor: colors.borderSoft,
    borderRadius: 24, padding: 18, marginBottom: 14,
  },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  iconWrap: {
    width: 48, height: 48, borderRadius: 16,
    backgroundColor: colors.greenBg,
    borderWidth: 1, borderColor: colors.greenBorder,
    alignItems: 'center', justifyContent: 'center',
  },
  icon: { fontSize: 24 },
  badge: {
    backgroundColor: colors.greenBg, borderWidth: 1, borderColor: colors.greenBorder,
    borderRadius: 999, paddingHorizontal: 10, paddingVertical: 6,
  },
  badgeText: { color: colors.greenText, fontWeight: '900', fontSize: 12 },
  title: { color: colors.text, fontWeight: '900', fontSize: 20, marginTop: 16, marginBottom: 8 },
  description: { color: colors.textMuted, lineHeight: 20, minHeight: 42 },
  amount: { color: colors.primary, fontWeight: '900', fontSize: 26, marginTop: 14, marginBottom: 12 },
  progressBar: { height: 10, borderRadius: 999, backgroundColor: '#1e293b', overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 999, backgroundColor: colors.primaryDeep },
});
