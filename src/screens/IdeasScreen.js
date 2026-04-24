import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Screen from '../components/Screen';
import { INCOME_IDEAS, CATEGORIES } from '../data/incomeIdeas';
import { colors } from '../utils/theme';

export default function IdeasScreen() {
  const [filter, setFilter] = useState('All');
  const [expanded, setExpanded] = useState(null);

  const filtered = useMemo(() => {
    if (filter === 'All') return INCOME_IDEAS;
    return INCOME_IDEAS.filter((i) => i.category === filter);
  }, [filter]);

  function difficultyColor(d) {
    if (d === 'Easy') return colors.primary;
    if (d === 'Medium') return colors.accent;
    return '#fca5a5';
  }

  return (
    <Screen>
      <Text style={styles.title}>Increase Your Income</Text>
      <Text style={styles.subtitle}>
        Curated ideas to earn more money — from quick cash to long-term wealth.
      </Text>

      {/* Category filter */}
      <View style={styles.filtersRow}>
        {CATEGORIES.map((c) => {
          const active = filter === c;
          return (
            <TouchableOpacity
              key={c}
              style={[styles.filterChip, active && styles.filterChipActive]}
              onPress={() => setFilter(c)}
            >
              <Text style={[styles.filterText, active && styles.filterTextActive]}>{c}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {filtered.map((idea) => {
        const open = expanded === idea.id;
        return (
          <TouchableOpacity
            key={idea.id}
            activeOpacity={0.85}
            style={styles.ideaCard}
            onPress={() => setExpanded(open ? null : idea.id)}
          >
            <View style={styles.ideaHead}>
              <View style={styles.iconWrap}>
                <Text style={{ fontSize: 26 }}>{idea.icon}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.ideaTitle}>{idea.title}</Text>
                <View style={styles.ideaMeta}>
                  <View
                    style={[
                      styles.diffChip,
                      {
                        backgroundColor: `${difficultyColor(idea.difficulty)}22`,
                        borderColor: `${difficultyColor(idea.difficulty)}55`,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.diffChipText,
                        { color: difficultyColor(idea.difficulty) },
                      ]}
                    >
                      {idea.difficulty}
                    </Text>
                  </View>
                  <Text style={styles.gainText}>{idea.gain}</Text>
                </View>
              </View>
              <Text style={styles.chevron}>{open ? '▲' : '▼'}</Text>
            </View>

            <Text style={styles.ideaDesc}>{idea.description}</Text>

            {open && (
              <View style={styles.howBox}>
                <Text style={styles.howLabel}>How to start</Text>
                <Text style={styles.howText}>{idea.how}</Text>
              </View>
            )}
          </TouchableOpacity>
        );
      })}

      <View style={styles.noteCard}>
        <Text style={styles.noteTitle}>💭 Remember</Text>
        <Text style={styles.noteText}>
          The best income idea is one you actually start. Pick one this week and commit to 30 days
          before judging if it works.
        </Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { color: colors.text, fontSize: 28, fontWeight: '900' },
  subtitle: { color: colors.textMuted, marginTop: 6, marginBottom: 16, lineHeight: 20 },
  filtersRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 18 },
  filterChip: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  filterChipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  filterText: { color: colors.textSoft, fontWeight: '800', fontSize: 13 },
  filterTextActive: { color: colors.primaryText },
  ideaCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 22,
    padding: 16,
    marginBottom: 12,
  },
  ideaHead: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 10 },
  iconWrap: {
    width: 50,
    height: 50,
    borderRadius: 14,
    backgroundColor: colors.greenBg,
    borderWidth: 1,
    borderColor: colors.greenBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ideaTitle: { color: colors.text, fontSize: 16, fontWeight: '900' },
  ideaMeta: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 },
  diffChip: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999, borderWidth: 1 },
  diffChipText: { fontSize: 11, fontWeight: '900' },
  gainText: { color: colors.textMuted, fontSize: 11, fontWeight: '700' },
  chevron: { color: colors.textMuted, fontSize: 12 },
  ideaDesc: { color: colors.textSoft, lineHeight: 19, fontSize: 13 },
  howBox: {
    marginTop: 12,
    backgroundColor: 'rgba(2,6,23,0.5)',
    borderWidth: 1,
    borderColor: colors.borderSoft,
    borderRadius: 14,
    padding: 12,
  },
  howLabel: {
    color: colors.primary,
    fontWeight: '900',
    fontSize: 12,
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  howText: { color: colors.textSoft, lineHeight: 19, fontSize: 13 },
  noteCard: {
    backgroundColor: colors.yellowBg,
    borderWidth: 1,
    borderColor: colors.yellowBorder,
    borderRadius: 18,
    padding: 14,
    marginTop: 8,
  },
  noteTitle: { color: colors.yellowText, fontWeight: '900', marginBottom: 4 },
  noteText: { color: colors.textSoft, lineHeight: 19, fontSize: 13 },
});
