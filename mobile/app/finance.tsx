import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppHeader, EmptyState, FilterChips, ListCard, OutlineButton } from '@/components/common/UI';
import { COLORS, RADIUS } from '@/constants/theme';
import { formatCompactCurrency } from '@/lib/formatters';
import { hasCapability } from '@/lib/permissions';
import { calcFinanceSummary } from '@/lib/selectors';
import { useMobileStore } from '@/lib/store';

export default function FinanceScreen() {
  const router = useRouter();
  const { activeRole, income, expenses, invoices, payments, settings } = useMobileStore();
  const [period, setPeriod] = useState<'all' | 'month' | 'last_month' | 'quarter'>('all');

  const canView = hasCapability(activeRole, 'finance.view');
  const summary = useMemo(
    () => calcFinanceSummary(income, expenses, invoices, payments, period),
    [income, expenses, invoices, payments, period]
  );

  if (!canView) {
    return (
      <SafeAreaView style={styles.safe}>
        <AppHeader title="Finance" />
        <View style={{ padding: 16 }}>
          <EmptyState title="Access Restricted" subtitle={`Role "${activeRole}" cannot view finance records.`} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <AppHeader title="Finance Dashboard" />
      <ScrollView contentContainerStyle={styles.scroll}>
        <FilterChips
          value={period}
          onChange={setPeriod}
          options={[
            { label: 'All Time', value: 'all' },
            { label: 'Dec 2026', value: 'month' },
            { label: 'Nov 2026', value: 'last_month' },
            { label: 'Q4 2026', value: 'quarter' },
          ]}
        />

        <View style={styles.grid}>
          <View style={styles.kpi}><Text style={styles.kLabel}>Income Received</Text><Text style={[styles.kVal, { color: COLORS.success }]}>{formatCompactCurrency(summary.revenueReceived, settings.defaultCurrency)}</Text></View>
          <View style={styles.kpi}><Text style={styles.kLabel}>Expenses Paid</Text><Text style={styles.kVal}>{formatCompactCurrency(summary.expensesPaid, settings.defaultCurrency)}</Text></View>
          <View style={styles.kpi}><Text style={styles.kLabel}>Net Cash Movement</Text><Text style={[styles.kVal, { color: COLORS.deepPurple }]}>{formatCompactCurrency(summary.netCashMovement, settings.defaultCurrency)}</Text></View>
          <View style={styles.kpi}><Text style={styles.kLabel}>Outstanding</Text><Text style={[styles.kVal, { color: COLORS.warning }]}>{formatCompactCurrency(summary.outstandingReceivables, settings.defaultCurrency)}</Text></View>
        </View>

        <View style={styles.btnRow}>
          <OutlineButton title="Income Records" icon="trending-up-outline" onPress={() => router.push('/income')} />
          <OutlineButton title="Expense Records" icon="receipt-outline" onPress={() => router.push('/expenses')} />
        </View>

        <ListCard onPress={() => router.push('/invoices')} showChevron>
          <Text style={styles.linkTitle}>Invoices & Partial Payments</Text>
          <Text style={styles.linkSub}>{invoices.length} invoices in workspace</Text>
        </ListCard>
        <ListCard onPress={() => router.push('/quotations')} showChevron>
          <Text style={styles.linkTitle}>Quotations</Text>
          <Text style={styles.linkSub}>Client commercial proposals</Text>
        </ListCard>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.white },
  scroll: { padding: 16, gap: 12, paddingBottom: 32 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  kpi: {
    width: '48%',
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
  },
  kLabel: { fontSize: 11, color: COLORS.textSecondary },
  kVal: { marginTop: 4, fontSize: 17, fontWeight: '700', color: COLORS.textPrimary },
  btnRow: { flexDirection: 'row', gap: 10 },
  linkTitle: { fontSize: 14, fontWeight: '600', color: COLORS.textPrimary },
  linkSub: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
});
