import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { colors } from '../utils/theme';

export default function Button({
  title,
  onPress,
  variant = 'primary', // 'primary' | 'secondary' | 'danger' | 'ghost'
  loading = false,
  disabled = false,
  style,
}) {
  const variantStyle = styles[variant] || styles.primary;
  const textStyle = styles[`${variant}Text`] || styles.primaryText;

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      style={[styles.base, variantStyle, (disabled || loading) && styles.disabled, style]}
      onPress={onPress}
      disabled={disabled || loading}
    >
      {loading ? (
        <ActivityIndicator color={variant === 'primary' ? colors.primaryText : '#fff'} />
      ) : (
        <Text style={[styles.text, textStyle]}>{title}</Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: 18,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primary: { backgroundColor: colors.primary },
  primaryText: { color: colors.primaryText },
  secondary: {
    backgroundColor: '#1e293b',
    borderWidth: 1,
    borderColor: colors.border,
  },
  secondaryText: { color: colors.textSoft },
  danger: { backgroundColor: colors.danger },
  dangerText: { color: '#fff' },
  ghost: { backgroundColor: 'transparent' },
  ghostText: { color: colors.primary },
  text: { fontWeight: '900', fontSize: 15 },
  disabled: { opacity: 0.5 },
});
