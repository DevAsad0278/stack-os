import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppHeader, EmptyState, ListCard, StatusBadge } from '@/components/common/UI';
import { COLORS, RADIUS } from '@/constants/theme';
import { formatCurrency, formatDate } from '@/lib/formatters';
import { hasCapability } from '@/lib/permissions';
import { useMobileStore } from '@/lib/store';

export default function EmployeeProfileScreen() {
  const { userId } = useLocalSearchParams<{ userId: string }>();
  const router = useRouter();
  const { team, projects, tasks, activeRole, currentUser, settings } = useMobileStore();

  const member = team.find((m) => m.id === userId);
  if (!member) {
    return (
      <SafeAreaView style={styles.safe}>
        <AppHeader title="Employee Profile" />
        <View style={{ padding: 16 }}><EmptyState title="Not found" subtitle="Employee record missing." /></View>
      </SafeAreaView>
    );
  }

  const canSalaries = hasCapability(activeRole, 'team.viewSalaries');
  const canPersonal = hasCapability(activeRole, 'team.manageHR') || member.id === currentUser.id;
  const memberProjects = projects.filter((p) => p.managerId === member.id || p.memberIds.includes(member.id));
  const memberTasks = tasks.filter((t) => t.assigneeId === member.id);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <AppHeader title={member.name} />
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.card}>
          <View style={styles.topRow}>
            <View style={styles.avatar}><Text style={styles.avatarText}>{member.avatarInitials}</Text></View>
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{member.name}</Text>
              <Text style={styles.sub}>{member.jobTitle} · {member.department}</Text>
            </View>
            <StatusBadge label={member.employmentStatus} />
          </View>

          <View style={styles.kv}><Text style={styles.k}>Work Email</Text><Text style={styles.v}>{member.email}</Text></View>
          <View style={styles.kv}><Text style={styles.k}>Phone</Text><Text style={styles.v}>{canPersonal ? member.phone ?? '—' : 'Restricted'}</Text></View>
          <View style={styles.kv}><Text style={styles.k}>Joined</Text><Text style={styles.v}>{formatDate(member.joinDate)}</Text></View>
          <View style={styles.kv}><Text style={styles.k}>Attendance</Text><Text style={styles.v}>{member.attendanceRate}%</Text></View>
          <View style={styles.kv}><Text style={styles.k}>Leave Balance</Text><Text style={styles.v}>{member.leaveBalanceDays} days</Text></View>
          <View style={styles.kv}>
            <Text style={styles.k}>Monthly Salary</Text>
            <Text style={styles.v}>{canSalaries ? formatCurrency(member.monthlySalaryPkr, settings.defaultCurrency) : 'Restricted'}</Text>
          </View>
        </View>

        <Text style={styles.secTitle}>Assigned Projects ({memberProjects.length})</Text>
        {memberProjects.map((p) => (
          <ListCard key={p.id} onPress={() => router.push(`/projects/${p.id}`)} showChevron>
            <View style={styles.kv}>
              <Text style={styles.itemTitle}>{p.name}</Text>
              <StatusBadge label={p.status} />
            </View>
          </ListCard>
        ))}

        <Text style={styles.secTitle}>Assigned Tasks ({memberTasks.length})</Text>
        {memberTasks.map((t) => (
          <ListCard key={t.id} onPress={() => router.push(`/tasks/${t.id}`)} showChevron>
            <View style={styles.kv}>
              <Text style={styles.itemTitle}>{t.title}</Text>
              <StatusBadge label={t.status} />
            </View>
          </ListCard>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.white },
  scroll: { padding: 16, gap: 12, paddingBottom: 36 },
  card: { borderRadius: RADIUS.lg, borderWidth: 1, borderColor: COLORS.border, padding: 14, gap: 10 },
  topRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 4 },
  avatar: { width: 46, height: 46, borderRadius: 23, backgroundColor: COLORS.deepPurple, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: COLORS.white, fontWeight: '700', fontSize: 15 },
  name: { fontSize: 16, fontWeight: '700', color: COLORS.textPrimary },
  sub: { fontSize: 12, color: COLORS.textSecondary },
  kv: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  k: { fontSize: 12, color: COLORS.textSecondary },
  v: { fontSize: 13, fontWeight: '600', color: COLORS.textPrimary },
  secTitle: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary, marginTop: 6 },
  itemTitle: { flex: 1, fontSize: 13, fontWeight: '600', color: COLORS.textPrimary },
});
