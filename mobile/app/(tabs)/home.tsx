import React, { useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AmbientBackground } from '@/components/common/AmbientBackground';
import { ListCard, StatusBadge } from '@/components/common/UI';
import { COLORS, GLASS_BAR, GLASS_CARD, RADIUS } from '@/constants/theme';
import { formatCompactCurrency, formatCurrency, formatDate, isOverdueDate } from '@/lib/formatters';
import { hasCapability } from '@/lib/permissions';
import { calcFinanceSummary, calcProjectProgress } from '@/lib/selectors';
import { useMobileStore } from '@/lib/store';
import type { Role } from '@/types/os';

type Period = 'month' | 'last_month' | 'quarter' | 'all';

export default function HomeScreen() {
  const router = useRouter();
  const {
    currentUser,
    activeRole,
    switchRole,
    clients,
    projects,
    milestones,
    tasks,
    income,
    expenses,
    invoices,
    payments,
    notifications,
    activityLog,
    team,
    settings,
  } = useMobileStore();

  const [period, setPeriod] = useState<Period>('month');
  const [filterVisible, setFilterVisible] = useState(false);
  const [roleVisible, setRoleVisible] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const canViewFinance = hasCapability(activeRole, 'finance.view');
  const unread = notifications.filter((n) => !n.read).length;

  const activeClients = clients.filter((c) => c.status === 'Active').length;
  const runningProjects = projects.filter(
    (p) => !p.archived && (p.status === 'In Progress' || p.status === 'Review' || p.status === 'Planning')
  );
  const myOpenTasks = tasks.filter((t) =>
    activeRole === 'Team Member' ? t.assigneeId === currentUser.id && t.status !== 'Done' : t.status !== 'Done'
  );
  const overdueCount = myOpenTasks.filter((t) => isOverdueDate(t.dueDate)).length;

  const finance = useMemo(
    () => calcFinanceSummary(income, expenses, invoices, payments, period),
    [income, expenses, invoices, payments, period]
  );

  const periodLabel =
    period === 'month' ? 'Dec 2026' : period === 'last_month' ? 'Nov 2026' : period === 'quarter' ? 'Q4 2026' : 'All Time';

  const summaryCards = [
    { label: 'Active Clients', value: String(activeClients), sub: 'CRM accounts', route: '/(tabs)/clients' },
    { label: 'Running Projects', value: String(runningProjects.length), sub: 'Active delivery', route: '/(tabs)/projects' },
    { label: 'Open Tasks', value: String(myOpenTasks.length), sub: `${overdueCount} overdue`, route: '/(tabs)/tasks' },
    ...(canViewFinance
      ? [
          { label: `Revenue (${periodLabel})`, value: formatCompactCurrency(finance.revenueReceived, settings.defaultCurrency), sub: 'Confirmed', route: '/finance' },
          { label: `Expenses (${periodLabel})`, value: formatCompactCurrency(finance.expensesPaid, settings.defaultCurrency), sub: 'Confirmed', route: '/expenses' },
          { label: 'Outstanding', value: formatCompactCurrency(finance.outstandingReceivables, settings.defaultCurrency), sub: 'Invoices due', route: '/invoices' },
        ]
      : []),
  ];

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 450);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <AmbientBackground />
      {/* Top Bar */}
      <View style={styles.topBar}>
        <View style={styles.userRow}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{currentUser.avatarInitials}</Text>
          </View>
          <View>
            <Text style={styles.greeting}>Hi, {currentUser.name.split(' ')[0]}</Text>
            <Text style={styles.dateText}>05 Dec 2026 · {activeRole}</Text>
          </View>
        </View>
        <View style={styles.topActions}>
          <Pressable onPress={() => setRoleVisible(true)} style={styles.rolePill}>
            <Text style={styles.rolePillText}>{activeRole === 'Project Manager' ? 'PM' : activeRole === 'Finance Manager' ? 'Finance' : activeRole}</Text>
            <Ionicons name="chevron-down" size={13} color={COLORS.deepPurple} />
          </Pressable>
          <Pressable onPress={() => router.push('/notifications')} style={styles.bellBtn}>
            <Ionicons name="notifications-outline" size={22} color={COLORS.textPrimary} />
            {unread > 0 && (
              <View style={styles.bellBadge}>
                <Text style={styles.bellBadgeText}>{unread}</Text>
              </View>
            )}
          </Pressable>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.magenta} />}
      >
        {/* Period Filter Row */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Overview (Sample Data)</Text>
          <Pressable onPress={() => setFilterVisible(true)} style={styles.filterBtn}>
            <Ionicons name="options-outline" size={14} color={COLORS.deepPurple} />
            <Text style={styles.filterBtnText}>{periodLabel}</Text>
          </Pressable>
        </View>

        {/* Horizontal KPI Cards */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.kpiRow}>
          {summaryCards.map((c) => (
            <Pressable key={c.label} onPress={() => router.push(c.route as never)} style={styles.kpiCard}>
              <Text style={styles.kpiLabel} numberOfLines={1}>{c.label}</Text>
              <Text style={styles.kpiValue}>{c.value}</Text>
              <Text style={styles.kpiSub}>{c.sub}</Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* Priority Tasks */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Priority Tasks</Text>
          <Pressable onPress={() => router.push('/(tabs)/tasks')}>
            <Text style={styles.seeAll}>See all</Text>
          </Pressable>
        </View>
        <View style={styles.stack}>
          {myOpenTasks.slice(0, 3).map((t) => (
            <ListCard key={t.id} onPress={() => router.push(`/tasks/${t.id}`)} showChevron>
              <View style={styles.rowBetween}>
                <Text style={styles.cardTitle} numberOfLines={1}>{t.title}</Text>
                <StatusBadge label={t.priority} />
              </View>
              <Text style={styles.cardSub}>
                {projects.find((p) => p.id === t.projectId)?.name ?? 'Internal'} · Due {formatDate(t.dueDate)}
              </Text>
            </ListCard>
          ))}
        </View>

        {/* Projects Needing Attention */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Projects Needing Attention</Text>
          <Pressable onPress={() => router.push('/(tabs)/projects')}>
            <Text style={styles.seeAll}>See all</Text>
          </Pressable>
        </View>
        <View style={styles.stack}>
          {runningProjects.slice(0, 3).map((p) => {
            const { percentage } = calcProjectProgress(p, tasks, milestones);
            return (
              <ListCard key={p.id} onPress={() => router.push(`/projects/${p.id}`)} showChevron>
                <View style={styles.rowBetween}>
                  <Text style={styles.cardTitle} numberOfLines={1}>{p.name}</Text>
                  <StatusBadge label={p.status} />
                </View>
                <View style={styles.progressRow}>
                  <View style={styles.progressTrack}>
                    <View style={[styles.progressFill, { width: `${percentage}%` }]} />
                  </View>
                  <Text style={styles.progressPct}>{percentage}%</Text>
                </View>
              </ListCard>
            );
          })}
        </View>

        {/* Recent Payments (Authorized) */}
        {canViewFinance && (
          <>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Recent Payments</Text>
              <Pressable onPress={() => router.push('/invoices')}>
                <Text style={styles.seeAll}>Invoices</Text>
              </Pressable>
            </View>
            <View style={styles.stack}>
              {payments.slice(0, 3).map((pay) => (
                <ListCard key={pay.id} onPress={() => router.push('/invoices')}>
                  <View style={styles.rowBetween}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.cardTitle} numberOfLines={1}>
                        {clients.find((c) => c.id === pay.clientId)?.name ?? 'Client'}
                      </Text>
                      <Text style={styles.cardSub}>{pay.receiptNumber} · {formatDate(pay.date)}</Text>
                    </View>
                    <Text style={styles.moneyGreen}>{formatCurrency(pay.amount, settings.defaultCurrency)}</Text>
                  </View>
                </ListCard>
              ))}
            </View>
          </>
        )}

        {/* Recent Activity */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recent Activity</Text>
        </View>
        <View style={styles.activityBox}>
          {activityLog.slice(0, 4).map((act, idx) => {
            const actor = team.find((m) => m.id === act.actorId);
            return (
              <View key={act.id} style={[styles.activityItem, idx > 0 && styles.activityBorder]}>
                <Text style={styles.activityText}>{act.summary}</Text>
                <Text style={styles.activityMeta}>{actor?.name ?? 'System'} · {act.action}</Text>
              </View>
            );
          })}
        </View>
      </ScrollView>

      {/* Date Range Modal */}
      <Modal visible={filterVisible} transparent animationType="slide" onRequestClose={() => setFilterVisible(false)}>
        <Pressable style={styles.sheetBackdrop} onPress={() => setFilterVisible(false)}>
          <View style={styles.sheet}>
            <Text style={styles.sheetTitle}>Select Date Range</Text>
            {([
              { label: 'This Month (Dec 2026)', val: 'month' },
              { label: 'Last Month (Nov 2026)', val: 'last_month' },
              { label: 'This Quarter (Q4 2026)', val: 'quarter' },
              { label: 'All Time', val: 'all' },
            ] as const).map((opt) => (
              <Pressable
                key={opt.val}
                onPress={() => {
                  setPeriod(opt.val);
                  setFilterVisible(false);
                }}
                style={[styles.sheetOption, period === opt.val && styles.sheetOptionActive]}
              >
                <Text style={[styles.sheetOptionText, period === opt.val && { color: COLORS.deepPink }]}>
                  {opt.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Modal>

      {/* Role Switcher Modal */}
      <Modal visible={roleVisible} transparent animationType="slide" onRequestClose={() => setRoleVisible(false)}>
        <Pressable style={styles.sheetBackdrop} onPress={() => setRoleVisible(false)}>
          <View style={styles.sheet}>
            <Text style={styles.sheetTitle}>Switch Prototype Role</Text>
            {(['CEO', 'Project Manager', 'Team Member', 'Finance Manager'] as Role[]).map((r) => (
              <Pressable
                key={r}
                onPress={() => {
                  switchRole(r);
                  setRoleVisible(false);
                }}
                style={[styles.sheetOption, activeRole === r && styles.sheetOptionActive]}
              >
                <Text style={[styles.sheetOptionText, activeRole === r && { color: COLORS.deepPink }]}>{r}</Text>
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.white },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    ...GLASS_BAR,
  },
  userRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.deepPurple,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: COLORS.white, fontSize: 13, fontWeight: '700' },
  greeting: { fontSize: 16, fontWeight: '700', color: COLORS.textPrimary },
  dateText: { fontSize: 11, color: COLORS.textSecondary },
  topActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  rolePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.softSurface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 99,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  rolePillText: { fontSize: 11, fontWeight: '600', color: COLORS.deepPurple },
  bellBtn: { width: 38, height: 38, alignItems: 'center', justifyContent: 'center' },
  bellBadge: {
    position: 'absolute',
    top: 3,
    right: 3,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: COLORS.magenta,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  bellBadgeText: { color: COLORS.white, fontSize: 9, fontWeight: '700' },
  scroll: { padding: 16, paddingBottom: 32 },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 14,
    marginBottom: 8,
  },
  sectionTitle: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary },
  seeAll: { fontSize: 12, fontWeight: '600', color: COLORS.deepPink },
  filterBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.softSurface,
    borderRadius: 99,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  filterBtnText: { fontSize: 11, fontWeight: '600', color: COLORS.textPrimary },
  kpiRow: { gap: 10, paddingVertical: 4 },
  kpiCard: {
    width: 146,
    borderRadius: RADIUS.lg,
    ...GLASS_CARD,
    padding: 13,
  },
  kpiLabel: { fontSize: 11, fontWeight: '500', color: COLORS.textSecondary },
  kpiValue: { marginTop: 6, fontSize: 18, fontWeight: '700', color: COLORS.textPrimary },
  kpiSub: { marginTop: 2, fontSize: 11, color: COLORS.textSecondary },
  stack: { gap: 8 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  cardTitle: { flex: 1, fontSize: 14, fontWeight: '600', color: COLORS.textPrimary },
  cardSub: { marginTop: 4, fontSize: 12, color: COLORS.textSecondary },
  progressRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 },
  progressTrack: { flex: 1, height: 6, borderRadius: 99, backgroundColor: COLORS.softSurface, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 99, backgroundColor: COLORS.magenta },
  progressPct: { fontSize: 11, fontWeight: '700', color: COLORS.textPrimary },
  moneyGreen: { fontSize: 13, fontWeight: '700', color: COLORS.success },
  activityBox: {
    borderRadius: RADIUS.lg,
    ...GLASS_CARD,
  },
  activityItem: { padding: 12 },
  activityBorder: { borderTopWidth: 1, borderTopColor: COLORS.border },
  activityText: { fontSize: 12, fontWeight: '500', color: COLORS.textPrimary },
  activityMeta: { marginTop: 2, fontSize: 11, color: COLORS.textSecondary },
  sheetBackdrop: { flex: 1, backgroundColor: 'rgba(32,32,42,0.45)', justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    gap: 8,
  },
  sheetTitle: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 6 },
  sheetOption: {
    height: 46,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    justifyContent: 'center',
    paddingHorizontal: 14,
  },
  sheetOptionActive: { borderColor: COLORS.magenta, backgroundColor: '#FCE7F3' },
  sheetOptionText: { fontSize: 14, fontWeight: '600', color: COLORS.textPrimary },
});
