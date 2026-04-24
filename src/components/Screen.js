import React from 'react';
import { SafeAreaView, ScrollView, StyleSheet, View, StatusBar } from 'react-native';
import { StatusBar as ExpoStatusBar } from 'expo-status-bar';
import { colors } from '../utils/theme';

export default function Screen({ children, scroll = true, padded = true }) {
  const content = padded ? (
    <View style={styles.padded}>{children}</View>
  ) : (
    children
  );

  return (
    <SafeAreaView style={styles.safe}>
      <ExpoStatusBar style="light" />
      <StatusBar barStyle="light-content" />
      {scroll ? (
        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {content}
        </ScrollView>
      ) : (
        <View style={styles.flex}>{content}</View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  flex: { flex: 1 },
  scroll: { paddingBottom: 40 },
  padded: { paddingHorizontal: 20, paddingTop: 16 },
});
