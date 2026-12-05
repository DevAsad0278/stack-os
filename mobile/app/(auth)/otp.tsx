import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppHeader, FormField, PrimaryButton } from '@/components/common/UI';
import { COLORS } from '@/constants/theme';

export default function OtpScreen() {
  const router = useRouter();
  const [code, setCode] = useState('123456');

  return (
    <SafeAreaView style={styles.safe}>
      <AppHeader title="OTP Verification" />
      <View style={styles.body}>
        <Text style={styles.desc}>Enter the 6-digit verification code (demo: 123456).</Text>
        <FormField
          label="Verification Code"
          value={code}
          onChangeText={setCode}
          keyboardType="number-pad"
          maxLength={6}
        />
        <PrimaryButton title="Verify Code" onPress={() => router.push('/(auth)/reset-password')} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.white },
  body: { padding: 20 },
  desc: { fontSize: 13, color: COLORS.textSecondary, marginBottom: 18 },
});
