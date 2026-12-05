import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppHeader, ListCard, StatusBadge } from '@/components/common/UI';
import { COLORS, RADIUS } from '@/constants/theme';
import { formatCompactCurrency } from '@/lib/formatters';
import { hasCapability } from '@/lib/permissions';
import { calcFinanceSummary, calcProjectProgress } from '@/lib/selectors';
import { useMobileStore } from '@/lib/store';

export default function ReportsScreen() {
  const router = useRouter();
  const { activeRole, clients, projects, tasks, milestones, income, expenses, invoices, payments, settings } = useMobileStore();
  const canFinance = hasCapability(activeRole, 'reports.finance') || hasCapability(activeRole, 'finance.view');
  const fin = calcFinanceSummary(income, expenses, invoices, payments, 'all');
  const won = clients.filter((c) => c.leadStage === 'Won').length;
  const conv = clients.length > 0 ? Math.round((won / clients.length) * 100) : 0;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <AppHeader title="Reports" />
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.grid}>
          <View style={styles.kpi}><Text style={styles.kLabel}>Lead Conversion</Text><Text style={styles.kVal}>{conv}%</Text></View>
          <View style={styles.kpi}><Text style={styles.kLabel}>Tasks Completed</Text><Text style={styles.kVal}>{tasks.filter((t) => t.status === 'Done').length}/{tasks.length}</Text></View>
          {canFinance && (
            <View style={[styles.kpi, { width: '100%' }]}>
              <Text style={styles.kLabel}>Net Cash Movement (All Time)</Text>
              <Text style={[styles.kVal, { color: COLORS.deepPurple }]}>{formatCompactCurrency(fin.netCashMovement, settings.defaultCurrency)}</Text>
            </View>
          )}
        </View>

        <Text style={styles.secTitle}>Project Delivery</Text>
        {projects.map((p) => {
          const { percentage, basis } = calcProjectProgress(p, tasks, milestones);
          return (
            <ListCard key={p.id} onPress={() => router.push(`/projects/${p.id}`)} showChevron>
              <View style={styles.row}>
                <Text style={styles.title} numberOfLines={1}>{p.name}</Text>
                <StatusBadge label={p.status} />
              </View>
              <Text style={styles.sub}>{percentage}% · {basis}</Text>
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
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  kpi: { width: '48%', borderRadius: RADIUS.lg, borderWidth: 1, borderColor: COLORS.border, padding: 12 },
  kLabel: { fontSize: 11, color: COLORS.textSecondary },
  kVal: { marginTop: 4, fontSize: 17, fontWeight: '700', color: COLORS.textPrimary },
  secTitle: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary, marginTop: 8 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  title: { flex: 1, fontSize: 14, fontWeight: '600', color: COLORS.textPrimary },
  sub: { marginTop: 3, fontSize: 12, color: COLORS.textSecondary },
});
