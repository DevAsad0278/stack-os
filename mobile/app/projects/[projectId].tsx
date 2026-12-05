import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppHeader, EmptyState, FilterChips, ListCard, StatusBadge } from '@/components/common/UI';
import { COLORS, RADIUS } from '@/constants/theme';
import { formatCurrency, formatDate } from '@/lib/formatters';
import { hasCapability } from '@/lib/permissions';
import { calcInvoiceAmounts, calcProjectProgress } from '@/lib/selectors';
import { useMobileStore } from '@/lib/store';
import type { ProjectStatus } from '@/types/os';

const STATUSES: ProjectStatus[] = ['Planning', 'In Progress', 'Review', 'Completed', 'Delivered'];

export default function ProjectDetailScreen() {
  const { projectId } = useLocalSearchParams<{ projectId: string }>();
  const router = useRouter();
  const {
    projects,
    clients,
    tasks,
    milestones,
    team,
    invoices,
    payments,
    expenses,
    activeRole,
    settings,
    changeProjectStatus,
  } = useMobileStore();

  const [tab, setTab] = useState<'Overview' | 'Tasks' | 'Milestones' | 'Team' | 'Finance'>('Overview');

  const project = projects.find((p) => p.id === projectId);
  if (!project) {
    return (
      <SafeAreaView style={styles.safe}>
        <AppHeader title="Project Details" />
        <View style={{ padding: 16 }}>
          <EmptyState title="Project not found" subtitle="Record does not exist." />
        </View>
      </SafeAreaView>
    );
  }

  const canManage = hasCapability(activeRole, 'projects.manage');
  const canFinance = hasCapability(activeRole, 'finance.view') || canManage;
  const client = clients.find((c) => c.id === project.clientId);
  const manager = team.find((m) => m.id === project.managerId);
  const { percentage, basis } = calcProjectProgress(project, tasks, milestones);

  const projectTasks = tasks.filter((t) => t.projectId === project.id);
  const projectMilestones = milestones.filter((m) => m.projectId === project.id);
  const projectMembers = team.filter((m) => project.memberIds.includes(m.id));
  const projectInvoices = invoices.filter((i) => i.projectId === project.id && i.status !== 'Void' && i.status !== 'Draft');
  const received = projectInvoices.reduce((s, i) => s + calcInvoiceAmounts(i, payments).amountPaid, 0);
  const projExpenses = expenses.filter((e) => e.projectId === project.id && e.status === 'Confirmed').reduce((s, e) => s + e.amount, 0);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <AppHeader title={project.reference} />
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.heroCard}>
          <View style={styles.rowBetween}>
            <Text style={styles.title}>{project.name}</Text>
            <StatusBadge label={project.status} />
          </View>
          <Text style={styles.sub}>{client?.name} · {project.projectType}</Text>

          <View style={styles.progressRow}>
            <View style={styles.track}>
              <View style={[styles.fill, { width: `${percentage}%` }]} />
            </View>
            <Text style={styles.pct}>{percentage}% ({basis})</Text>
          </View>

          {canManage && (
            <FilterChips
              value={project.status}
              onChange={(st) => changeProjectStatus(project.id, st)}
              options={STATUSES.map((s) => ({ label: s, value: s }))}
            />
          )}
        </View>

        <FilterChips
          value={tab}
          onChange={setTab}
          options={[
            { label: 'Overview', value: 'Overview' },
            { label: 'Tasks', value: 'Tasks' },
            { label: 'Milestones', value: 'Milestones' },
            { label: 'Team', value: 'Team' },
            ...(canFinance ? [{ label: 'Finance', value: 'Finance' as const }] : []),
          ]}
        />

        {tab === 'Overview' && (
          <View style={styles.card}>
            <Text style={styles.desc}>{project.description}</Text>
            <View style={styles.kv}><Text style={styles.k}>Manager</Text><Text style={styles.v}>{manager?.name}</Text></View>
            <View style={styles.kv}><Text style={styles.k}>Start Date</Text><Text style={styles.v}>{formatDate(project.startDate)}</Text></View>
            <View style={styles.kv}><Text style={styles.k}>Deadline</Text><Text style={styles.v}>{formatDate(project.targetDeadline)}</Text></View>
            <View style={styles.kv}><Text style={styles.k}>Priority</Text><StatusBadge label={project.priority} /></View>
          </View>
        )}

        {tab === 'Tasks' && (
          <View style={{ gap: 8 }}>
            {projectTasks.map((t) => (
              <ListCard key={t.id} onPress={() => router.push(`/tasks/${t.id}`)} showChevron>
                <View style={styles.rowBetween}>
                  <Text style={styles.cardTitle}>{t.title}</Text>
                  <StatusBadge label={t.status} />
                </View>
                <Text style={styles.sub}>Due {formatDate(t.dueDate)}</Text>
              </ListCard>
            ))}
          </View>
        )}

        {tab === 'Milestones' && (
          <View style={{ gap: 8 }}>
            {projectMilestones.map((m) => (
              <ListCard key={m.id}>
                <View style={styles.rowBetween}>
                  <Text style={styles.cardTitle}>{m.title}</Text>
                  <StatusBadge label={m.status} />
                </View>
                <Text style={styles.sub}>{m.description} · Due {formatDate(m.dueDate)}</Text>
              </ListCard>
            ))}
          </View>
        )}

        {tab === 'Team' && (
          <View style={{ gap: 8 }}>
            {projectMembers.map((m) => (
              <ListCard key={m.id} onPress={() => router.push(`/team/${m.id}`)} showChevron>
                <Text style={styles.cardTitle}>{m.name}</Text>
                <Text style={styles.sub}>{m.jobTitle}</Text>
              </ListCard>
            ))}
          </View>
        )}

        {tab === 'Finance' && canFinance && (
          <View style={styles.card}>
            <View style={styles.kv}><Text style={styles.k}>Agreed Budget</Text><Text style={styles.v}>{formatCurrency(project.budget, settings.defaultCurrency)}</Text></View>
            <View style={styles.kv}><Text style={styles.k}>Cash Received</Text><Text style={[styles.v, { color: COLORS.success }]}>{formatCurrency(received, settings.defaultCurrency)}</Text></View>
            <View style={styles.kv}><Text style={styles.k}>Linked Expenses</Text><Text style={styles.v}>{formatCurrency(projExpenses, settings.defaultCurrency)}</Text></View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.white },
  scroll: { padding: 16, gap: 14, paddingBottom: 36 },
  heroCard: { borderRadius: RADIUS.lg, borderWidth: 1, borderColor: COLORS.border, padding: 14, gap: 10 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  title: { flex: 1, fontSize: 16, fontWeight: '700', color: COLORS.textPrimary },
  sub: { fontSize: 12, color: COLORS.textSecondary },
  progressRow: { gap: 4 },
  track: { height: 7, borderRadius: 99, backgroundColor: COLORS.softSurface, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 99, backgroundColor: COLORS.magenta },
  pct: { fontSize: 11, fontWeight: '600', color: COLORS.textSecondary },
  card: { borderRadius: RADIUS.lg, borderWidth: 1, borderColor: COLORS.border, padding: 14, gap: 10 },
  desc: { fontSize: 13, color: COLORS.textPrimary, lineHeight: 19 },
  kv: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  k: { fontSize: 12, color: COLORS.textSecondary },
  v: { fontSize: 13, fontWeight: '600', color: COLORS.textPrimary },
  cardTitle: { flex: 1, fontSize: 14, fontWeight: '600', color: COLORS.textPrimary },
});
