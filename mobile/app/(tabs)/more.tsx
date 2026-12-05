import React from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AmbientBackground } from '@/components/common/AmbientBackground';
import { ListCard, StatusBadge } from '@/components/common/UI';
import { COLORS, GLASS_BAR, GLASS_CARD, RADIUS } from '@/constants/theme';
import { hasCapability } from '@/lib/permissions';
import { useMobileStore } from '@/lib/store';

export default function MoreTabScreen() {
  const router = useRouter();
  const { currentUser, activeRole, notifications, resetDemoData } = useMobileStore();
  const unread = notifications.filter((n) => !n.read).length;

  const canFinance = hasCapability(activeRole, 'finance.view');
  const canInvoices = hasCapability(activeRole, 'invoices.manage');
  const canSettings = hasCapability(activeRole, 'settings.manage');

  const sections = [
    {
      title: 'People & Schedule',
      items: [
        { label: 'Team Directory', sub: 'Employees & profiles', route: '/team', icon: 'people-outline' as const },
        { label: 'Attendance', sub: 'Daily check-in & status', route: '/attendance', icon: 'time-outline' as const },
        { label: 'Leave Management', sub: 'Requests & approvals', route: '/leave', icon: 'calendar-clear-outline' as const },
        { label: 'Calendar', sub: 'Milestones, tasks & meetings', route: '/calendar', icon: 'calendar-outline' as const },
      ],
    },
    ...(canFinance || canInvoices
      ? [
          {
            title: 'Finance & Billing',
            items: [
              ...(canFinance
                ? [
                    { label: 'Finance Dashboard', sub: 'Cashflow & receivables', route: '/finance', icon: 'wallet-outline' as const },
                    { label: 'Income Records', sub: 'Confirmed payments received', route: '/income', icon: 'trending-up-outline' as const },
                    { label: 'Expense Records', sub: 'Overhead & project costs', route: '/expenses', icon: 'receipt-outline' as const },
                  ]
                : []),
              ...(canInvoices
                ? [
                    { label: 'Invoices', sub: 'Billing & partial payments', route: '/invoices', icon: 'document-text-outline' as const },
                    { label: 'Quotations', sub: 'Client proposals', route: '/quotations', icon: 'reader-outline' as const },
                  ]
                : []),
            ],
          },
        ]
      : []),
    {
      title: 'Operations & Account',
      items: [
        { label: 'Notifications', sub: `${unread} unread alerts`, route: '/notifications', icon: 'notifications-outline' as const },
        { label: 'Documents', sub: 'Client, project & company files', route: '/documents', icon: 'folder-outline' as const },
        { label: 'Reports', sub: 'Role-scoped analytics', route: '/reports', icon: 'bar-chart-outline' as const },
        { label: 'User Profile', sub: 'Account & role details', route: '/profile', icon: 'person-circle-outline' as const },
        ...(canSettings
          ? [{ label: 'Settings', sub: 'Company profile & defaults', route: '/settings', icon: 'settings-outline' as const }]
          : []),
      ],
    },
  ];

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <AmbientBackground />
      <View style={styles.header}>
        <Text style={styles.title}>More</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <Pressable onPress={() => router.push('/profile')} style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{currentUser.avatarInitials}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.name}>{currentUser.name}</Text>
            <Text style={styles.roleSub}>{currentUser.jobTitle}</Text>
          </View>
          <StatusBadge label={activeRole} />
        </Pressable>

        {sections.map((sec) => (
          <View key={sec.title} style={styles.secBlock}>
            <Text style={styles.secTitle}>{sec.title}</Text>
            <View style={{ gap: 8 }}>
              {sec.items.map((it) => (
                <ListCard key={it.route} onPress={() => router.push(it.route as never)} showChevron>
                  <View style={styles.itemRow}>
                    <View style={styles.iconBox}>
                      <Ionicons name={it.icon} size={18} color={COLORS.deepPurple} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.itemLabel}>{it.label}</Text>
                      <Text style={styles.itemSub}>{it.sub}</Text>
                    </View>
                  </View>
                </ListCard>
              ))}
            </View>
          </View>
        ))}

        <View style={styles.secBlock}>
          <Pressable
            onPress={() => {
              resetDemoData();
              Alert.alert('Demo Data Reset', 'Sample workspace data restored.');
            }}
            style={styles.resetBtn}
          >
            <Ionicons name="refresh-outline" size={16} color={COLORS.textPrimary} />
            <Text style={styles.resetText}>Reset Sample Data</Text>
          </Pressable>

          <Pressable onPress={() => router.replace('/(auth)/login')} style={styles.logoutBtn}>
            <Ionicons name="log-out-outline" size={16} color={COLORS.danger} />
            <Text style={styles.logoutText}>Sign Out</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.white },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    ...GLASS_BAR,
  },
  title: { fontSize: 18, fontWeight: '700', color: COLORS.textPrimary },
  scroll: { padding: 16, paddingBottom: 36, gap: 18 },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: RADIUS.lg,
    ...GLASS_CARD,
    padding: 15,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.deepPurple,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: COLORS.white, fontWeight: '700', fontSize: 14 },
  name: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary },
  roleSub: { fontSize: 12, color: COLORS.textSecondary },
  secBlock: { gap: 8 },
  secTitle: { fontSize: 11, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.7, color: COLORS.textSecondary },
  itemRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: COLORS.softSurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemLabel: { fontSize: 14, fontWeight: '600', color: COLORS.textPrimary },
  itemSub: { fontSize: 12, color: COLORS.textSecondary },
  resetBtn: {
    height: 46,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  resetText: { fontSize: 14, fontWeight: '600', color: COLORS.textPrimary },
  logoutBtn: {
    height: 46,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  logoutText: { fontSize: 14, fontWeight: '600', color: COLORS.danger },
});
