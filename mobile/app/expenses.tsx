import React, { useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppHeader, EmptyState, FilterChips, FormField, ListCard, PrimaryButton, StatusBadge } from '@/components/common/UI';
import { COLORS, RADIUS } from '@/constants/theme';
import { formatCurrency, formatDate } from '@/lib/formatters';
import { hasCapability } from '@/lib/permissions';
import { useMobileStore } from '@/lib/store';
import type { ExpenseCategory } from '@/types/os';

const CATS: ExpenseCategory[] = ['Hosting & Servers', 'Office', 'Salaries', 'Marketing', 'Equipment', 'Other'];

export default function ExpensesScreen() {
  const { activeRole, expenses, settings, addExpense } = useMobileStore();
  const [catFilter, setCatFilter] = useState('ALL');
  const [payee, setPayee] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<ExpenseCategory>('Hosting & Servers');

  const filtered = useMemo(
    () => expenses.filter((e) => catFilter === 'ALL' || e.category === catFilter),
    [expenses, catFilter]
  );

  if (!hasCapability(activeRole, 'finance.view')) {
    return (
      <SafeAreaView style={styles.safe}>
        <AppHeader title="Expense Records" />
        <View style={{ padding: 16 }}><EmptyState title="Access Restricted" subtitle="Unauthorized role." /></View>
      </SafeAreaView>
    );
  }

  const handleAdd = () => {
    const val = Number(amount);
    if (!payee.trim() || !val || val <= 0) {
      Alert.alert('Validation', 'Enter payee and valid amount.');
      return;
    }
    addExpense({
      payee: payee.trim(),
      category,
      description: 'Recorded on mobile',
      date: '2026-12-05',
      amount: Math.round(val),
      paymentMethod: 'Bank Transfer',
      recurring: false,
      status: 'Confirmed',
    });
    setPayee('');
    setAmount('');
    Alert.alert('Saved', 'Expense record added.');
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <AppHeader title="Expense Records" />
      <ScrollView contentContainerStyle={styles.scroll}>
        {hasCapability(activeRole, 'finance.manage') && (
          <View style={styles.card}>
            <Text style={styles.secTitle}>Add Expense</Text>
            <FormField label="Vendor / Payee *" value={payee} onChangeText={setPayee} />
            <FormField label="Amount (PKR) *" value={amount} onChangeText={setAmount} keyboardType="numeric" />
            <FilterChips value={category} onChange={setCategory} options={CATS.map((c) => ({ label: c, value: c }))} />
            <View style={{ marginTop: 10 }}>
              <PrimaryButton title="Record Expense" onPress={handleAdd} />
            </View>
          </View>
        )}

        <FilterChips
          value={catFilter}
          onChange={setCatFilter}
          options={[{ label: 'All', value: 'ALL' }, ...CATS.map((c) => ({ label: c, value: c }))]}
        />

        {filtered.map((e) => (
          <ListCard key={e.id}>
            <View style={styles.row}>
              <View style={{ flex: 1 }}>
                <Text style={styles.title}>{e.payee}</Text>
                <Text style={styles.sub}>{e.category} · {formatDate(e.date)}</Text>
              </View>
              <View style={{ alignItems: 'flex-end', gap: 4 }}>
                <Text style={styles.amount}>{formatCurrency(e.amount, settings.defaultCurrency)}</Text>
                <StatusBadge label={e.status} />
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
  card: { borderRadius: RADIUS.lg, borderWidth: 1, borderColor: COLORS.border, padding: 14 },
  secTitle: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 10 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 14, fontWeight: '600', color: COLORS.textPrimary },
  sub: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  amount: { fontSize: 13, fontWeight: '700', color: COLORS.textPrimary },
});
