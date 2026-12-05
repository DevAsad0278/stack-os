import React, { useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppHeader, EmptyState, FilterChips, ListCard, OutlineButton, SearchBar, StatusBadge } from '@/components/common/UI';
import { COLORS } from '@/constants/theme';
import { formatCurrency, formatDate } from '@/lib/formatters';
import { hasCapability } from '@/lib/permissions';
import { calcInvoiceAmounts } from '@/lib/selectors';
import { useMobileStore } from '@/lib/store';

export default function InvoicesScreen() {
  const { activeRole, invoices, payments, clients, settings, recordInvoicePayment } = useMobileStore();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('ALL');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return invoices.filter((inv) => {
      if (status !== 'ALL' && inv.status !== status) return false;
      if (!q) return true;
      const clientName = clients.find((c) => c.id === inv.clientId)?.name ?? '';
      return inv.number.toLowerCase().includes(q) || clientName.toLowerCase().includes(q);
    });
  }, [invoices, clients, search, status]);

  if (!hasCapability(activeRole, 'invoices.manage')) {
    return (
      <SafeAreaView style={styles.safe}>
        <AppHeader title="Invoices" />
        <View style={{ padding: 16 }}><EmptyState title="Access Restricted" subtitle="Unauthorized role." /></View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <AppHeader title="Invoices" />
      <ScrollView contentContainerStyle={styles.scroll}>
        <SearchBar value={search} onChangeText={setSearch} placeholder="Search invoice # or client..." />
        <FilterChips
          value={status}
          onChange={setStatus}
          options={[
            { label: 'All', value: 'ALL' },
            { label: 'Issued', value: 'Issued' },
            { label: 'Partially Paid', value: 'Partially Paid' },
            { label: 'Overdue', value: 'Overdue' },
            { label: 'Paid', value: 'Paid' },
          ]}
        />

        {filtered.map((inv) => {
          const client = clients.find((c) => c.id === inv.clientId);
          const { total, balanceDue } = calcInvoiceAmounts(inv, payments);
          return (
            <ListCard key={inv.id}>
              <View style={styles.row}>
                <View>
                  <Text style={styles.title}>{inv.number}</Text>
                  <Text style={styles.sub}>{client?.name} · Due {formatDate(inv.dueDate)}</Text>
                </View>
                <StatusBadge label={inv.status} />
              </View>
              <View style={[styles.row, { marginTop: 10 }]}>
                <Text style={styles.sub}>Total: {formatCurrency(total, settings.defaultCurrency)}</Text>
                <Text style={[styles.due, balanceDue === 0 && { color: COLORS.success }]}>
                  Due: {formatCurrency(balanceDue, settings.defaultCurrency)}
                </Text>
              </View>
              {balanceDue > 0 && (
                <View style={{ marginTop: 10 }}>
                  <OutlineButton
                    title={`Record Payment (${formatCurrency(balanceDue, settings.defaultCurrency)})`}
                    icon="card-outline"
                    onPress={() => {
                      const receipt = recordInvoicePayment(inv.id, {
                        amount: balanceDue,
                        date: '2026-12-05',
                        method: 'Bank Transfer',
                        reference: 'MOB-TXN',
                      });
                      if (receipt) Alert.alert('Payment Recorded', `Receipt ${receipt.receiptNumber} generated.`);
                    }}
                  />
                </View>
              )}
            </ListCard>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.white },
  scroll: { padding: 16, gap: 10, paddingBottom: 32 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary },
  sub: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  due: { fontSize: 13, fontWeight: '700', color: COLORS.warning },
});
