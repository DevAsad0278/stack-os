import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppHeader, FilterChips, ListCard, StatusBadge } from '@/components/common/UI';
import { COLORS } from '@/constants/theme';
import { formatDate } from '@/lib/formatters';
import { useMobileStore } from '@/lib/store';

export default function CalendarScreen() {
  const router = useRouter();
  const { milestones, tasks, meetings, leaveRequests, team } = useMobileStore();
  const [typeFilter, setTypeFilter] = useState('ALL');

  const events = useMemo(() => {
    const items: { id: string; date: string; title: string; type: string; route?: string }[] = [
      ...milestones.map((m) => ({ id: `ms-${m.id}`, date: m.dueDate, title: m.title, type: 'Milestone', route: `/projects/${m.projectId}` })),
      ...tasks.filter((t) => t.status !== 'Done').map((t) => ({ id: `t-${t.id}`, date: t.dueDate, title: t.title, type: 'Task', route: `/tasks/${t.id}` })),
      ...meetings.map((mt) => ({ id: `m-${mt.id}`, date: mt.date, title: `${mt.time} — ${mt.title}`, type: 'Meeting' })),
      ...leaveRequests.filter((l) => l.status === 'Approved').map((l) => ({
        id: `l-${l.id}`,
        date: l.startDate,
        title: `${team.find((u) => u.id === l.userId)?.name ?? 'Team'} (${l.type} Leave)`,
        type: 'Leave',
      })),
    ];
    return items.filter((i) => typeFilter === 'ALL' || i.type === typeFilter).sort((a, b) => a.date.localeCompare(b.date));
  }, [milestones, tasks, meetings, leaveRequests, team, typeFilter]);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <AppHeader title="Calendar & Agenda" />
      <ScrollView contentContainerStyle={styles.scroll}>
        <FilterChips
          value={typeFilter}
          onChange={setTypeFilter}
          options={[
            { label: 'All', value: 'ALL' },
            { label: 'Milestones', value: 'Milestone' },
            { label: 'Tasks', value: 'Task' },
            { label: 'Meetings', value: 'Meeting' },
            { label: 'Leave', value: 'Leave' },
          ]}
        />
        {events.map((ev) => (
          <ListCard key={ev.id} onPress={ev.route ? () => router.push(ev.route as never) : undefined} showChevron={Boolean(ev.route)}>
            <View style={styles.row}>
              <Text style={styles.date}>{formatDate(ev.date)}</Text>
              <StatusBadge label={ev.type} />
            </View>
            <Text style={styles.title}>{ev.title}</Text>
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
  date: { fontSize: 12, fontWeight: '700', color: COLORS.deepPurple },
  title: { marginTop: 4, fontSize: 14, fontWeight: '600', color: COLORS.textPrimary },
});
