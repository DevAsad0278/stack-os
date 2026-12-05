import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AmbientBackground } from '@/components/common/AmbientBackground';
import { EmptyState, FilterChips, ListCard, SearchBar, StatusBadge } from '@/components/common/UI';
import { COLORS, GLASS_BAR } from '@/constants/theme';
import { formatDate, isOverdueDate } from '@/lib/formatters';
import { hasCapability } from '@/lib/permissions';
import { useMobileStore } from '@/lib/store';

export default function TasksTabScreen() {
  const router = useRouter();
  const { tasks, projects, team, currentUser, activeRole } = useMobileStore();
  const canViewAll = hasCapability(activeRole, 'tasks.viewAll');

  const [scope, setScope] = useState<'my' | 'all' | 'overdue' | 'done'>('my');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tasks.filter((t) => {
      if (!canViewAll && t.assigneeId !== currentUser.id) return false;
      if (scope === 'my' && (t.assigneeId !== currentUser.id || t.status === 'Done')) return false;
      if (scope === 'overdue' && !(t.status !== 'Done' && isOverdueDate(t.dueDate))) return false;
      if (scope === 'done' && t.status !== 'Done') return false;
      if (!q) return true;
      return t.title.toLowerCase().includes(q);
    });
  }, [tasks, canViewAll, currentUser.id, scope, search]);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <AmbientBackground />
      <View style={styles.header}>
        <Text style={styles.title}>Tasks</Text>
        <Pressable onPress={() => router.push('/tasks/new')} style={styles.addBtn}>
          <Ionicons name="add" size={18} color={COLORS.white} />
          <Text style={styles.addBtnText}>New</Text>
        </Pressable>
      </View>

      <View style={styles.controls}>
        <SearchBar value={search} onChangeText={setSearch} placeholder="Search tasks..." />
        <FilterChips
          value={scope}
          onChange={setScope}
          options={[
            { label: 'My Tasks', value: 'my' },
            ...(canViewAll ? [{ label: 'All Tasks', value: 'all' as const }] : []),
            { label: 'Overdue', value: 'overdue' },
            { label: 'Completed', value: 'done' },
          ]}
        />
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<EmptyState title="No tasks here" subtitle="Switch task filters or create a task." />}
        renderItem={({ item }) => {
          const overdue = item.status !== 'Done' && isOverdueDate(item.dueDate);
          const proj = projects.find((p) => p.id === item.projectId);
          const assignee = team.find((m) => m.id === item.assigneeId);
          return (
            <ListCard onPress={() => router.push(`/tasks/${item.id}`)} showChevron>
              <View style={styles.rowBetween}>
                <Text style={styles.name} numberOfLines={1}>{item.title}</Text>
                <StatusBadge label={item.status} />
              </View>
              <Text style={styles.sub}>{proj?.name ?? 'Internal'} · {assignee?.name ?? '—'}</Text>
              <View style={[styles.rowBetween, { marginTop: 8 }]}>
                <StatusBadge label={item.priority} />
                <Text style={[styles.due, overdue && { color: COLORS.danger, fontWeight: '700' }]}>
                  Due {formatDate(item.dueDate)}
                </Text>
              </View>
            </ListCard>
          );
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.white },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    ...GLASS_BAR,
  },
  title: { fontSize: 18, fontWeight: '700', color: COLORS.textPrimary },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.magenta,
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 36,
  },
  addBtnText: { color: COLORS.white, fontSize: 13, fontWeight: '600' },
  controls: { paddingHorizontal: 16, paddingTop: 12, gap: 8 },
  list: { padding: 16, gap: 10, paddingBottom: 28 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  name: { flex: 1, fontSize: 14, fontWeight: '700', color: COLORS.textPrimary },
  sub: { marginTop: 3, fontSize: 12, color: COLORS.textSecondary },
  due: { fontSize: 11, color: COLORS.textSecondary },
});
