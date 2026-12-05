import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppHeader, FormField, PrimaryButton } from '@/components/common/UI';
import { COLORS } from '@/constants/theme';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');

  const handleSend = () => {
    if (!email.includes('@')) {
      setError('Enter a valid work email address.');
      return;
    }
    setError('');
    router.push('/(auth)/otp');
  };

  return (
    <SafeAreaView style={styles.safe}>
      <AppHeader title="Forgot Password" />
      <View style={styles.body}>
        <Text style={styles.desc}>
          Enter your work email to receive a verification code (demo preview).
        </Text>
        <FormField
          label="Work Email"
          value={email}
          onChangeText={setEmail}
          placeholder="name@stackfellows.example"
          keyboardType="email-address"
          autoCapitalize="none"
          error={error}
        />
        <PrimaryButton title="Send Verification Code" onPress={handleSend} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.white },
  body: { padding: 20 },
  desc: { fontSize: 13, color: COLORS.textSecondary, marginBottom: 18 },
});
