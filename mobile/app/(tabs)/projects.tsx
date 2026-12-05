import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AmbientBackground } from '@/components/common/AmbientBackground';
import { EmptyState, FilterChips, ListCard, SearchBar, StatusBadge } from '@/components/common/UI';
import { COLORS, GLASS_BAR } from '@/constants/theme';
import { formatDate } from '@/lib/formatters';
import { hasCapability } from '@/lib/permissions';
import { calcProjectProgress } from '@/lib/selectors';
import { useMobileStore } from '@/lib/store';

export default function ProjectsTabScreen() {
  const router = useRouter();
  const { projects, clients, tasks, milestones, team, activeRole } = useMobileStore();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('ALL');

  const canManage = hasCapability(activeRole, 'projects.manage');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects.filter((p) => {
      if (p.archived) return false;
      if (status !== 'ALL' && p.status !== status) return false;
      if (!q) return true;
      const clientName = clients.find((c) => c.id === p.clientId)?.name ?? '';
      return p.name.toLowerCase().includes(q) || p.reference.toLowerCase().includes(q) || clientName.toLowerCase().includes(q);
    });
  }, [projects, clients, search, status]);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <AmbientBackground />
      <View style={styles.header}>
        <Text style={styles.title}>Projects</Text>
        {canManage && (
          <Pressable onPress={() => router.push('/projects/new')} style={styles.addBtn}>
            <Ionicons name="add" size={18} color={COLORS.white} />
            <Text style={styles.addBtnText}>New</Text>
          </Pressable>
        )}
      </View>

      <View style={styles.controls}>
        <SearchBar value={search} onChangeText={setSearch} placeholder="Search project, ref, client..." />
        <FilterChips
          value={status}
          onChange={setStatus}
          options={[
            { label: 'All', value: 'ALL' },
            { label: 'In Progress', value: 'In Progress' },
            { label: 'Review', value: 'Review' },
            { label: 'Planning', value: 'Planning' },
            { label: 'Completed', value: 'Completed' },
            { label: 'Delivered', value: 'Delivered' },
          ]}
        />
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<EmptyState title="No projects found" subtitle="Adjust filters or create a project." />}
        renderItem={({ item }) => {
          const client = clients.find((c) => c.id === item.clientId);
          const manager = team.find((m) => m.id === item.managerId);
          const { percentage } = calcProjectProgress(item, tasks, milestones);
          return (
            <ListCard onPress={() => router.push(`/projects/${item.id}`)} showChevron>
              <View style={styles.rowBetween}>
                <Text style={styles.ref}>{item.reference}</Text>
                <StatusBadge label={item.status} />
              </View>
              <Text style={styles.name} numberOfLines={1}>{item.name}</Text>
              <Text style={styles.sub}>{client?.name ?? '—'}</Text>

              <View style={styles.progressRow}>
                <View style={styles.track}>
                  <View style={[styles.fill, { width: `${percentage}%` }]} />
                </View>
                <Text style={styles.pct}>{percentage}%</Text>
              </View>

              <View style={[styles.rowBetween, { marginTop: 8 }]}>
                <Text style={styles.meta}>PM: {manager?.name ?? '—'}</Text>
                <Text style={styles.meta}>Due {formatDate(item.targetDeadline)}</Text>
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
  ref: { fontSize: 11, fontWeight: '600', color: COLORS.textSecondary },
  name: { marginTop: 2, fontSize: 15, fontWeight: '700', color: COLORS.textPrimary },
  sub: { marginTop: 2, fontSize: 12, color: COLORS.textSecondary },
  progressRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 10 },
  track: { flex: 1, height: 6, borderRadius: 99, backgroundColor: COLORS.softSurface, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 99, backgroundColor: COLORS.magenta },
  pct: { fontSize: 11, fontWeight: '700', color: COLORS.textPrimary },
  meta: { fontSize: 11, color: COLORS.textSecondary },
});
