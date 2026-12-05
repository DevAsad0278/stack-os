import React from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppHeader, FormField, PrimaryButton } from '@/components/common/UI';
import { COLORS, RADIUS } from '@/constants/theme';
import { useMobileStore } from '@/lib/store';

const schema = z.object({
  name: z.string().min(2, 'Client name is required'),
  company: z.string().min(2, 'Company name is required'),
  contactPerson: z.string().min(2, 'Contact person is required'),
  email: z.string().email('Enter a valid email'),
  phone: z.string().min(7, 'Enter a valid phone number'),
  country: z.string().min(2, 'Country is required'),
  address: z.string().min(3, 'Address is required'),
  notes: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

export default function NewClientScreen() {
  const router = useRouter();
  const { clients, currentUser, addClient } = useMobileStore();

  const { control, handleSubmit, watch, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { country: 'Pakistan' },
  });

  const watchedEmail = watch('email') ?? '';
  const watchedPhone = watch('phone') ?? '';
  const duplicate = clients.find(
    (c) =>
      (watchedEmail && c.email.toLowerCase() === watchedEmail.trim().toLowerCase()) ||
      (watchedPhone && c.phone === watchedPhone.trim())
  );

  const onSubmit = (vals: FormValues) => {
    const created = addClient({
      name: vals.name,
      company: vals.company,
      contactPerson: vals.contactPerson,
      email: vals.email,
      phone: vals.phone,
      whatsapp: vals.phone,
      country: vals.country,
      address: vals.address,
      leadSource: 'Referral',
      clientType: 'Project-Based',
      ownerId: currentUser.id,
      status: 'Lead',
      leadStage: 'New Lead',
      notes: vals.notes ?? '',
    });
    Alert.alert('Client Created', `${created.name} added.`);
    router.replace(`/clients/${created.id}`);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <AppHeader title="Add Client" />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          {duplicate && (
            <View style={styles.warnBox}>
              <Text style={styles.warnText}>
                Possible duplicate: {duplicate.name} already uses this email or phone.
              </Text>
            </View>
          )}

          <Controller
            control={control}
            name="name"
            render={({ field: { onChange, value } }) => (
              <FormField label="Client / Display Name *" value={value} onChangeText={onChange} error={errors.name?.message} />
            )}
          />
          <Controller
            control={control}
            name="company"
            render={({ field: { onChange, value } }) => (
              <FormField label="Company Name *" value={value} onChangeText={onChange} error={errors.company?.message} />
            )}
          />
          <Controller
            control={control}
            name="contactPerson"
            render={({ field: { onChange, value } }) => (
              <FormField label="Contact Person *" value={value} onChangeText={onChange} error={errors.contactPerson?.message} />
            )}
          />
          <Controller
            control={control}
            name="email"
            render={({ field: { onChange, value } }) => (
              <FormField
                label="Email *"
                value={value}
                onChangeText={onChange}
                keyboardType="email-address"
                autoCapitalize="none"
                error={errors.email?.message}
              />
            )}
          />
          <Controller
            control={control}
            name="phone"
            render={({ field: { onChange, value } }) => (
              <FormField
                label="Phone / WhatsApp *"
                value={value}
                onChangeText={onChange}
                keyboardType="phone-pad"
                error={errors.phone?.message}
              />
            )}
          />
          <Controller
            control={control}
            name="country"
            render={({ field: { onChange, value } }) => (
              <FormField label="Country *" value={value} onChangeText={onChange} error={errors.country?.message} />
            )}
          />
          <Controller
            control={control}
            name="address"
            render={({ field: { onChange, value } }) => (
              <FormField label="Address *" value={value} onChangeText={onChange} error={errors.address?.message} />
            )}
          />
          <Controller
            control={control}
            name="notes"
            render={({ field: { onChange, value } }) => (
              <FormField label="Internal Notes" value={value} onChangeText={onChange} multiline />
            )}
          />

          <PrimaryButton title="Save Client" onPress={handleSubmit(onSubmit)} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.white },
  scroll: { padding: 16, paddingBottom: 40 },
  warnBox: {
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: '#FDE68A',
    backgroundColor: COLORS.warningBg,
    padding: 12,
    marginBottom: 14,
  },
  warnText: { fontSize: 12, fontWeight: '600', color: COLORS.warning },
});
