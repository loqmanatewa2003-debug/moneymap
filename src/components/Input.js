import React from 'react';
import { View, Text, TextInput, StyleSheet } from 'react-native';
import { colors } from '../utils/theme';

export default function Input({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType,
  secureTextEntry,
  autoCapitalize = 'none',
  multiline,
}) {
  return (
    <View style={styles.wrap}>
      {!!label && <Text style={styles.label}>{label}</Text>}
      <TextInput
        style={[styles.input, multiline && styles.multi]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textDim}
        keyboardType={keyboardType}
        secureTextEntry={secureTextEntry}
        autoCapitalize={autoCapitalize}
        multiline={multiline}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: 14 },
  label: {
    color: colors.textSoft,
    fontWeight: '800',
    marginBottom: 8,
    fontSize: 13,
  },
  input: {
    backgroundColor: colors.surfaceDeep,
    borderWidth: 1,
    borderColor: 'rgba(148,163,184,0.22)',
    color: colors.text,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    fontWeight: '600',
  },
  multi: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
});
