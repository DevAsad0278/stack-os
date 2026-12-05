import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AmbientBackground } from '@/components/common/AmbientBackground';
import { BrandLogo } from '@/components/common/BrandLogo';
import { BottomWave, TopRightWave } from '@/components/common/BrandWaves';
import { PrimaryButton } from '@/components/common/UI';
import { COLORS, GLASS_CARD, RADIUS } from '@/constants/theme';

export default function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('hamza.tariq@stackfellows.example');
  const [password, setPassword] = useState('demo-password');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleSignIn = () => {
    if (!email.trim() || !password.trim()) {
      setError('Please enter your email and password.');
      return;
    }
    setError('');
    router.replace('/(tabs)/home');
  };

  return (
    <SafeAreaView style={styles.safe}>
      <AmbientBackground />
      <TopRightWave />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
        >
          {/* Centered Brand Header */}
          <View style={styles.logoBlock}>
            <BrandLogo size={68} />
            <Text style={styles.brand}>STACK FELLOWS</Text>
            <Text style={styles.sub}>C O M P A N Y   O S</Text>
          </View>

          {/* Frosted Glass Login Card */}
          <View style={styles.glassCard}>
            <Text style={styles.heading}>Welcome Back</Text>
            <Text style={styles.caption}>Sign in to manage your workspace</Text>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Email or Username</Text>
              <View style={styles.inputRow}>
                <Ionicons name="mail-outline" size={18} color={COLORS.textSecondary} />
                <TextInput
                  value={email}
                  onChangeText={setEmail}
                  placeholder="name@stackfellows.example"
                  placeholderTextColor={COLORS.textSecondary}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  style={styles.input}
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <View style={styles.labelRow}>
                <Text style={styles.inputLabel}>Password</Text>
                <Pressable onPress={() => router.push('/(auth)/forgot-password')} hitSlop={8}>
                  <Text style={styles.forgotText}>Forgot Password?</Text>
                </Pressable>
              </View>
              <View style={styles.inputRow}>
                <Ionicons name="lock-closed-outline" size={18} color={COLORS.textSecondary} />
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  placeholder="Password"
                  placeholderTextColor={COLORS.textSecondary}
                  secureTextEntry={!showPassword}
                  style={styles.input}
                />
                <Pressable
                  onPress={() => setShowPassword((s) => !s)}
                  hitSlop={10}
                  accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
                >
                  <Ionicons
                    name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                    size={18}
                    color={COLORS.textSecondary}
                  />
                </Pressable>
              </View>
            </View>

            {error ? <Text style={styles.error}>{error}</Text> : null}

            <View style={{ marginTop: 8 }}>
              <PrimaryButton title="Sign In" onPress={handleSignIn} />
            </View>

            <View style={styles.orRow}>
              <View style={styles.orLine} />
              <Text style={styles.orText}>or</Text>
              <View style={styles.orLine} />
            </View>

            <Pressable
              onPress={() => {
                Alert.alert(
                  'Biometric Sign-In (Demo)',
                  'Simulated fingerprint check. Connect expo-local-authentication with backend tokens for production.',
                  [{ text: 'Continue', onPress: () => router.replace('/(tabs)/home') }]
                );
              }}
              style={({ pressed }) => [styles.bioBtn, pressed && { opacity: 0.85 }]}
            >
              <Ionicons name="finger-print-outline" size={20} color={COLORS.deepPink} />
              <Text style={styles.bioText}>Sign in with Fingerprint</Text>
            </Pressable>
          </View>

          <Text style={styles.footerNote}>
            Stack Fellows Internal Workspace · Demo Prototype
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
      <BottomWave />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  scroll: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingTop: 32,
    paddingBottom: 140,
  },
  logoBlock: {
    alignItems: 'center',
    marginBottom: 24,
  },
  brand: {
    marginTop: 10,
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: 0.7,
    color: COLORS.textPrimary,
  },
  sub: {
    marginTop: 3,
    fontSize: 10,
    fontWeight: '500',
    letterSpacing: 2.6,
    color: COLORS.textSecondary,
  },
  glassCard: {
    borderRadius: RADIUS.xl,
    ...GLASS_CARD,
    padding: 22,
  },
  heading: {
    fontSize: 22,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  caption: {
    marginTop: 4,
    marginBottom: 20,
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  inputGroup: {
    marginBottom: 14,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 6,
  },
  inputRow: {
    height: 48,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    gap: 10,
  },
  input: {
    flex: 1,
    fontSize: 14,
    color: COLORS.textPrimary,
  },
  error: {
    fontSize: 12,
    color: COLORS.danger,
    marginBottom: 8,
  },
  forgotText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.deepPink,
    marginBottom: 6,
  },
  orRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 14,
  },
  orLine: {
    flex: 1,
    height: 1,
    backgroundColor: COLORS.border,
  },
  orText: {
    paddingHorizontal: 10,
    fontSize: 11,
    color: COLORS.textSecondary,
  },
  bioBtn: {
    height: 48,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  bioText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  footerNote: {
    marginTop: 18,
    textAlign: 'center',
    fontSize: 11,
    color: COLORS.textSecondary,
  },
});
