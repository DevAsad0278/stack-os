import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppHeader, EmptyState, FormField, ListCard, PrimaryButton, StatusBadge } from '@/components/common/UI';
import { COLORS, RADIUS } from '@/constants/theme';
import { formatCurrency, formatDate } from '@/lib/formatters';
import { hasCapability } from '@/lib/permissions';
import { useMobileStore } from '@/lib/store';

export default function IncomeScreen() {
  const { activeRole, income, clients, settings, addIncome } = useMobileStore();
  const [amount, setAmount] = useState('');
  const [notes, setNotes] = useState('');

  if (!hasCapability(activeRole, 'finance.view')) {
    return (
      <SafeAreaView style={styles.safe}>
        <AppHeader title="Income Records" />
        <View style={{ padding: 16 }}><EmptyState title="Access Restricted" subtitle="Unauthorized role." /></View>
      </SafeAreaView>
    );
  }

  const handleAdd = () => {
    const val = Number(amount);
    if (!val || val <= 0) {
      Alert.alert('Validation', 'Enter a valid amount.');
      return;
    }
    addIncome({
      clientId: clients[0]?.id ?? 'cli-1',
      dateReceived: '2026-12-05',
      amount: Math.round(val),
      paymentMethod: 'Bank Transfer',
      category: 'Project Milestone',
      notes: notes.trim() || 'Recorded on mobile',
      status: 'Confirmed',
    });
    setAmount('');
    setNotes('');
    Alert.alert('Saved', 'Income record added.');
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <AppHeader title="Income Records" />
      <ScrollView contentContainerStyle={styles.scroll}>
        {hasCapability(activeRole, 'finance.manage') && (
          <View style={styles.card}>
            <Text style={styles.secTitle}>Add Income</Text>
            <FormField label="Amount (PKR) *" value={amount} onChangeText={setAmount} keyboardType="numeric" />
            <FormField label="Notes" value={notes} onChangeText={setNotes} placeholder="Milestone or client note" />
            <PrimaryButton title="Record Income" onPress={handleAdd} />
          </View>
        )}

        {income.map((r) => (
          <ListCard key={r.id}>
            <View style={styles.row}>
              <View style={{ flex: 1 }}>
                <Text style={styles.title}>{clients.find((c) => c.id === r.clientId)?.name ?? 'Client'}</Text>
                <Text style={styles.sub}>{r.reference} · {formatDate(r.dateReceived)}</Text>
              </View>
              <View style={{ alignItems: 'flex-end', gap: 4 }}>
                <Text style={styles.amount}>{formatCurrency(r.amount, settings.defaultCurrency)}</Text>
                <StatusBadge label={r.status} />
              </View>
            </View>
          </ListCard>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.white },
  scroll: { padding: 16, gap: 10, paddingBottom: 32 },
  card: { borderRadius: RADIUS.lg, borderWidth: 1, borderColor: COLORS.border, padding: 14, marginBottom: 6 },
  secTitle: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 10 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 14, fontWeight: '600', color: COLORS.textPrimary },
  sub: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  amount: { fontSize: 13, fontWeight: '700', color: COLORS.success },
});
