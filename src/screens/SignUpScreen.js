import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import Screen from '../components/Screen';
import Input from '../components/Input';
import Button from '../components/Button';
import { useAuth } from '../context/AuthContext';
import { colors } from '../utils/theme';

export default function SignUpScreen({ navigation }) {
  const { signUp } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSignUp() {
    setError('');
    setLoading(true);
    const res = await signUp({ name, email, password });
    setLoading(false);
    if (!res.ok) setError(res.error);
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.bg }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <Screen>
        <View style={styles.logoWrap}>
          <Text style={styles.logo}>MoneyMap</Text>
          <Text style={styles.tag}>Start your journey to financial clarity.</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.title}>Create your account</Text>
          <Text style={styles.subtitle}>
            Your data stays on your device. No tracking, no ads.
          </Text>

          <Input
            label="Full Name"
            value={name}
            onChangeText={setName}
            placeholder="Ahmet Yilmaz"
            autoCapitalize="words"
          />
          <Input
            label="Email"
            value={email}
            onChangeText={setEmail}
            placeholder="you@example.com"
            keyboardType="email-address"
          />
          <Input
            label="Password"
            value={password}
            onChangeText={setPassword}
            placeholder="At least 4 characters"
            secureTextEntry
          />

          {!!error && (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          <Button title="Create Account" onPress={handleSignUp} loading={loading} />

          <TouchableOpacity onPress={() => navigation.navigate('Login')} style={{ marginTop: 16 }}>
            <Text style={styles.linkText}>
              Already have an account? <Text style={styles.linkHi}>Sign in</Text>
            </Text>
          </TouchableOpacity>
        </View>
      </Screen>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  logoWrap: { alignItems: 'center', marginTop: 30, marginBottom: 20 },
  logo: {
    color: colors.primary,
    fontSize: 40,
    fontWeight: '900',
    letterSpacing: -1,
  },
  tag: {
    color: colors.textMuted,
    marginTop: 8,
    fontWeight: '600',
  },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 28,
    padding: 22,
  },
  title: {
    color: colors.text,
    fontSize: 24,
    fontWeight: '900',
    marginBottom: 6,
  },
  subtitle: {
    color: colors.textMuted,
    marginBottom: 20,
    lineHeight: 20,
  },
  errorBox: {
    backgroundColor: colors.redBg,
    borderWidth: 1,
    borderColor: colors.redBorder,
    borderRadius: 14,
    padding: 12,
    marginBottom: 12,
  },
  errorText: { color: colors.redText, fontWeight: '700' },
  linkText: {
    color: colors.textMuted,
    textAlign: 'center',
    fontWeight: '600',
  },
  linkHi: {
    color: colors.primary,
    fontWeight: '900',
  },
});
