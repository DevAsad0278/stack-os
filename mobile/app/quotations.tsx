import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppHeader, EmptyState, FilterChips, ListCard, SearchBar, StatusBadge } from '@/components/common/UI';
import { COLORS } from '@/constants/theme';
import { formatCurrency, formatDate } from '@/lib/formatters';
import { hasCapability } from '@/lib/permissions';
import { calcQuoteTotal } from '@/lib/selectors';
import { useMobileStore } from '@/lib/store';

export default function QuotationsScreen() {
  const { activeRole, quotations, clients, settings } = useMobileStore();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('ALL');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return quotations.filter((qt) => {
      if (status !== 'ALL' && qt.status !== status) return false;
      if (!q) return true;
      const clientName = clients.find((c) => c.id === qt.clientId)?.name ?? '';
      return qt.number.toLowerCase().includes(q) || clientName.toLowerCase().includes(q);
    });
  }, [quotations, clients, search, status]);

  if (!hasCapability(activeRole, 'invoices.manage')) {
    return (
      <SafeAreaView style={styles.safe}>
        <AppHeader title="Quotations" />
        <View style={{ padding: 16 }}><EmptyState title="Access Restricted" subtitle="Unauthorized role." /></View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <AppHeader title="Quotations" />
      <ScrollView contentContainerStyle={styles.scroll}>
        <SearchBar value={search} onChangeText={setSearch} placeholder="Search quote # or client..." />
        <FilterChips
          value={status}
          onChange={setStatus}
          options={[
            { label: 'All', value: 'ALL' },
            { label: 'Sent', value: 'Sent' },
            { label: 'Accepted', value: 'Accepted' },
            { label: 'Draft', value: 'Draft' },
          ]}
        />

        {filtered.map((q) => (
          <ListCard key={q.id}>
            <View style={styles.row}>
              <View>
                <Text style={styles.title}>{q.number}</Text>
                <Text style={styles.sub}>
                  {clients.find((c) => c.id === q.clientId)?.name} · Valid {formatDate(q.validUntil)}
                </Text>
              </View>
              <StatusBadge label={q.status} />
            </View>
            <Text style={styles.total}>{formatCurrency(calcQuoteTotal(q), settings.defaultCurrency)}</Text>
          </ListCard>
        ))}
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
  total: { marginTop: 8, fontSize: 14, fontWeight: '700', color: COLORS.deepPurple },
});
