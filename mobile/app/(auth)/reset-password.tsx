import React, { useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppHeader, FormField, PrimaryButton } from '@/components/common/UI';
import { COLORS } from '@/constants/theme';

export default function ResetPasswordScreen() {
  const router = useRouter();
  const [pw, setPw] = useState('');
  const [confirm, setConfirm] = useState('');

  const handleSave = () => {
    if (pw.length < 6 || pw !== confirm) {
      Alert.alert('Validation', 'Passwords must match and be at least 6 characters.');
      return;
    }
    Alert.alert('Demo Preview', 'Password updated locally.', [
      { text: 'Back to Login', onPress: () => router.replace('/(auth)/login') },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <AppHeader title="Reset Password" />
      <View style={styles.body}>
        <FormField label="New Password" value={pw} onChangeText={setPw} secureTextEntry />
        <FormField label="Confirm Password" value={confirm} onChangeText={setConfirm} secureTextEntry />
        <PrimaryButton title="Update Password" onPress={handleSave} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.white },
  body: { padding: 20 },
});
