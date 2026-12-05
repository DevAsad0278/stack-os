import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppHeader, EmptyState, FilterChips, FormField, PrimaryButton } from '@/components/common/UI';
import { COLORS } from '@/constants/theme';
import { hasCapability } from '@/lib/permissions';
import { useMobileStore } from '@/lib/store';

export default function SettingsScreen() {
  const { activeRole, settings, updateSettings } = useMobileStore();
  const [companyName, setCompanyName] = useState(settings.companyName);
  const [email, setEmail] = useState(settings.email);
  const [phone, setPhone] = useState(settings.phone);
  const [address, setAddress] = useState(settings.address);
  const [currency, setCurrency] = useState<'PKR' | 'USD'>(settings.defaultCurrency);

  if (!hasCapability(activeRole, 'settings.manage')) {
    return (
      <SafeAreaView style={styles.safe}>
        <AppHeader title="Settings" />
        <View style={{ padding: 16 }}><EmptyState title="Access Restricted" subtitle="CEO permission required." /></View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <AppHeader title="Settings" />
      <ScrollView contentContainerStyle={styles.scroll}>
        <FormField label="Company Name" value={companyName} onChangeText={setCompanyName} />
        <FormField label="Work Email" value={email} onChangeText={setEmail} keyboardType="email-address" />
        <FormField label="Phone" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
        <FormField label="Address" value={address} onChangeText={setAddress} />
        <FilterChips
          value={currency}
          onChange={setCurrency}
          options={[
            { label: 'PKR (Default)', value: 'PKR' },
            { label: 'USD', value: 'USD' },
          ]}
        />
        <View style={{ marginTop: 12 }}>
          <PrimaryButton
            title="Save Settings"
            onPress={() => {
              updateSettings({ companyName, email, phone, address, defaultCurrency: currency });
              Alert.alert('Saved', 'Company settings updated.');
            }}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.white },
  scroll: { padding: 16, paddingBottom: 36 },
});
