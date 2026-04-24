import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import Screen from '../components/Screen';
import Input from '../components/Input';
import Button from '../components/Button';
import { useData } from '../context/DataContext';
import { formatMoney } from '../utils/salaryCalculator';
import { predictGoalReachDate, formatReachDate } from '../utils/analysis';
import { colors, CURRENCY } from '../utils/theme';

// Icons users can pick for their goals
const GOAL_ICONS = ['🎯', '🚗', '🏠', '✈️', '💻', '📱', '💍', '🎓', '🎸', '🏍️', '💼', '👶'];

export default function GoalsScreen() {
  const { data, addGoal, contributeToGoal, deleteGoal } = useData();

  const [modalOpen, setModalOpen] = useState(false);
  const [contributeOpen, setContributeOpen] = useState(null); // goal id

  // New goal form
  const [title, setTitle] = useState('');
  const [target, setTarget] = useState('');
  const [icon, setIcon] = useState('🎯');
  const [error, setError] = useState('');

  // Contribute form
  const [contribAmt, setContribAmt] = useState('');

  // Monthly savings = (savings% + investment%) of salary, based on saved plan
  const monthlySavings = useMemo(() => {
    const salary = Number(data.salary) || 0;
    const savPct = Number(data.percentages?.savings) || 0;
    const invPct = Number(data.percentages?.investment) || 0;
    return (salary * (savPct + invPct)) / 100;
  }, [data.salary, data.percentages]);

  async function handleCreate() {
    const t = Number(target);
    if (!title.trim()) {
      setError('Please give your goal a title.');
      return;
    }
    if (!t || t <= 0) {
      setError('Please enter a valid target amount.');
      return;
    }
    setError('');
    await addGoal({ title: title.trim(), target: t, icon });
    setTitle('');
    setTarget('');
    setIcon('🎯');
    setModalOpen(false);
  }

  async function handleContribute() {
    const amt = Number(contribAmt);
    if (!amt || amt <= 0) return;
    await contributeToGoal(contributeOpen, amt);
    setContribAmt('');
    setContributeOpen(null);
  }

  function handleDelete(id) {
    Alert.alert('Delete Goal', 'This will permanently remove the goal.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteGoal(id) },
    ]);
  }

  return (
    <Screen>
      <Text style={styles.title}>Your Goals</Text>
      <Text style={styles.subtitle}>
        Set a target, save each month, see exactly when you'll reach it.
      </Text>

      <View style={styles.savingsCard}>
        <Text style={styles.savingsLabel}>Your estimated monthly savings</Text>
        <Text style={styles.savingsValue}>
          {formatMoney(monthlySavings)} {CURRENCY}
        </Text>
        <Text style={styles.savingsHint}>
          {monthlySavings > 0
            ? 'Based on your savings + investment % in the Planner.'
            : 'Set your salary in the Planner to see goal predictions.'}
        </Text>
      </View>

      <TouchableOpacity style={styles.addBtn} onPress={() => setModalOpen(true)}>
        <Text style={styles.addBtnText}>＋ Create a new goal</Text>
      </TouchableOpacity>

      {data.goals.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}>🎯</Text>
          <Text style={styles.emptyTitle}>No goals yet</Text>
          <Text style={styles.emptyText}>
            Maybe a new car? A house deposit? A trip to Japan? Start by creating your first goal.
          </Text>
        </View>
      ) : (
        data.goals.map((g) => {
          const prediction = predictGoalReachDate(g.target, g.saved, monthlySavings);
          const progress = g.target > 0 ? Math.min((g.saved / g.target) * 100, 100) : 0;
          const done = g.saved >= g.target;

          return (
            <View key={g.id} style={styles.goalCard}>
              <View style={styles.goalHead}>
                <View style={styles.goalIconWrap}>
                  <Text style={{ fontSize: 28 }}>{g.icon}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.goalTitle}>{g.title}</Text>
                  <Text style={styles.goalSub}>
                    {formatMoney(g.saved)} / {formatMoney(g.target)} {CURRENCY}
                  </Text>
                </View>
                <TouchableOpacity onPress={() => handleDelete(g.id)}>
                  <Text style={styles.deleteIcon}>🗑️</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.progressBar}>
                <View
                  style={[
                    styles.progressFill,
                    { width: `${progress}%` },
                    done && { backgroundColor: colors.accent },
                  ]}
                />
              </View>
              <Text style={styles.progressText}>{progress.toFixed(0)}% complete</Text>

              {/* Prediction block */}
              <View style={styles.predictionCard}>
                {done ? (
                  <>
                    <Text style={styles.predictionIcon}>🎉</Text>
                    <Text style={styles.predictionTitle}>Goal reached!</Text>
                    <Text style={styles.predictionText}>
                      You did it. Time to celebrate — or set a bigger goal.
                    </Text>
                  </>
                ) : !prediction.feasible ? (
                  <>
                    <Text style={styles.predictionIcon}>⏳</Text>
                    <Text style={styles.predictionTitle}>Set up your plan first</Text>
                    <Text style={styles.predictionText}>
                      Enter a salary with savings/investment % in the Planner to see when you'll
                      reach this goal.
                    </Text>
                  </>
                ) : (
                  <>
                    <Text style={styles.predictionIcon}>📅</Text>
                    <Text style={styles.predictionTitle}>
                      Reach by {formatReachDate(prediction.reachDate)}
                    </Text>
                    <Text style={styles.predictionText}>
                      At {formatMoney(monthlySavings)} {CURRENCY} saved per month, you need{' '}
                      <Text style={styles.predictionStrong}>
                        {prediction.monthsLeft} more month{prediction.monthsLeft !== 1 ? 's' : ''}
                      </Text>{' '}
                      to save the remaining {formatMoney(prediction.remaining)} {CURRENCY}.
                    </Text>
                  </>
                )}
              </View>

              <TouchableOpacity
                style={styles.contribBtn}
                onPress={() => setContributeOpen(g.id)}
              >
                <Text style={styles.contribBtnText}>＋ Add to this goal</Text>
              </TouchableOpacity>
            </View>
          );
        })
      )}

      {/* Create goal modal */}
      <Modal visible={modalOpen} transparent animationType="fade">
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>New Goal</Text>

            <Input
              label="Goal Title"
              value={title}
              onChangeText={setTitle}
              placeholder="Buy a car"
              autoCapitalize="sentences"
            />
            <Input
              label="Target Amount"
              value={target}
              onChangeText={(v) => setTarget(v.replace(/[^0-9]/g, ''))}
              placeholder="500000"
              keyboardType="numeric"
            />

            <Text style={styles.label}>Choose an icon</Text>
            <View style={styles.iconRow}>
              {GOAL_ICONS.map((em) => (
                <TouchableOpacity
                  key={em}
                  style={[styles.iconOption, icon === em && styles.iconOptionActive]}
                  onPress={() => setIcon(em)}
                >
                  <Text style={{ fontSize: 22 }}>{em}</Text>
                </TouchableOpacity>
              ))}
            </View>

            {!!error && (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>{error}</Text>
              </View>
            )}

            <Button title="Create Goal" onPress={handleCreate} />
            <TouchableOpacity style={{ marginTop: 10, padding: 8 }} onPress={() => setModalOpen(false)}>
              <Text style={{ color: colors.textMuted, textAlign: 'center', fontWeight: '700' }}>
                Cancel
              </Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Contribute modal */}
      <Modal visible={!!contributeOpen} transparent animationType="fade">
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Add to goal</Text>
            <Input
              label="Amount"
              value={contribAmt}
              onChangeText={(v) => setContribAmt(v.replace(/[^0-9.]/g, ''))}
              placeholder="1000"
              keyboardType="numeric"
            />
            <Button title="Add" onPress={handleContribute} />
            <TouchableOpacity
              style={{ marginTop: 10, padding: 8 }}
              onPress={() => setContributeOpen(null)}
            >
              <Text style={{ color: colors.textMuted, textAlign: 'center', fontWeight: '700' }}>
                Cancel
              </Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { color: colors.text, fontSize: 28, fontWeight: '900' },
  subtitle: { color: colors.textMuted, marginTop: 6, marginBottom: 16, lineHeight: 20 },
  savingsCard: {
    backgroundColor: colors.blueBg,
    borderWidth: 1,
    borderColor: colors.blueBorder,
    borderRadius: 20,
    padding: 16,
    marginBottom: 14,
  },
  savingsLabel: { color: colors.blueText, fontSize: 12, fontWeight: '800' },
  savingsValue: { color: '#fff', fontSize: 24, fontWeight: '900', marginTop: 6 },
  savingsHint: { color: colors.textMuted, fontSize: 12, marginTop: 6, lineHeight: 17 },
  addBtn: {
    backgroundColor: colors.primary,
    borderRadius: 18,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 20,
  },
  addBtnText: { color: colors.primaryText, fontWeight: '900', fontSize: 15 },
  empty: { alignItems: 'center', paddingVertical: 30 },
  emptyIcon: { fontSize: 48, marginBottom: 10 },
  emptyTitle: { color: colors.text, fontSize: 18, fontWeight: '900', marginBottom: 6 },
  emptyText: {
    color: colors.textMuted,
    textAlign: 'center',
    paddingHorizontal: 30,
    lineHeight: 20,
  },
  goalCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 22,
    padding: 18,
    marginBottom: 14,
  },
  goalHead: { flexDirection: 'row', alignItems: 'center', marginBottom: 14, gap: 12 },
  goalIconWrap: {
    width: 54,
    height: 54,
    borderRadius: 16,
    backgroundColor: colors.greenBg,
    borderWidth: 1,
    borderColor: colors.greenBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  goalTitle: { color: colors.text, fontSize: 18, fontWeight: '900' },
  goalSub: { color: colors.textMuted, marginTop: 2, fontSize: 13 },
  deleteIcon: { fontSize: 20, opacity: 0.6 },
  progressBar: {
    height: 10,
    borderRadius: 999,
    backgroundColor: '#1e293b',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: 999,
  },
  progressText: {
    color: colors.textSoft,
    fontSize: 12,
    fontWeight: '700',
    marginTop: 6,
    marginBottom: 12,
  },
  predictionCard: {
    backgroundColor: 'rgba(2,6,23,0.5)',
    borderWidth: 1,
    borderColor: colors.borderSoft,
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
  },
  predictionIcon: { fontSize: 22, marginBottom: 4 },
  predictionTitle: { color: colors.text, fontSize: 16, fontWeight: '900', marginBottom: 4 },
  predictionText: { color: colors.textSoft, lineHeight: 19, fontSize: 13 },
  predictionStrong: { color: colors.primary, fontWeight: '900' },
  contribBtn: {
    backgroundColor: '#1e293b',
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
  },
  contribBtnText: { color: colors.primary, fontWeight: '900' },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    padding: 20,
  },
  modalBox: {
    backgroundColor: colors.surfaceSolid,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 24,
    padding: 20,
  },
  modalTitle: {
    color: colors.text,
    fontSize: 22,
    fontWeight: '900',
    marginBottom: 16,
  },
  label: { color: colors.textSoft, fontWeight: '800', marginBottom: 10, fontSize: 13 },
  iconRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
  iconOption: {
    width: 46,
    height: 46,
    borderRadius: 12,
    backgroundColor: colors.surfaceDeep,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconOptionActive: { borderColor: colors.primary, backgroundColor: colors.greenBg },
  errorBox: {
    backgroundColor: colors.redBg,
    borderWidth: 1,
    borderColor: colors.redBorder,
    borderRadius: 14,
    padding: 12,
    marginBottom: 12,
  },
  errorText: { color: colors.redText, fontWeight: '700' },
});
