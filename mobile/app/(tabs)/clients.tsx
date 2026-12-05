import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AmbientBackground } from '@/components/common/AmbientBackground';
import { EmptyState, FilterChips, ListCard, SearchBar, StatusBadge } from '@/components/common/UI';
import { COLORS, GLASS_BAR } from '@/constants/theme';
import { hasCapability } from '@/lib/permissions';
import { useMobileStore } from '@/lib/store';

export default function ClientsTabScreen() {
  const router = useRouter();
  const { clients, projects, team, activeRole } = useMobileStore();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('ALL');

  const canManage = hasCapability(activeRole, 'clients.manage');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return clients.filter((c) => {
      if (status !== 'ALL' && c.status !== status) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.company.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q)
      );
    });
  }, [clients, search, status]);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <AmbientBackground />
      <View style={styles.header}>
        <Text style={styles.title}>Clients</Text>
        {canManage && (
          <Pressable onPress={() => router.push('/clients/new')} style={styles.addBtn}>
            <Ionicons name="add" size={18} color={COLORS.white} />
            <Text style={styles.addBtnText}>Add</Text>
          </Pressable>
        )}
      </View>

      <View style={styles.controls}>
        <SearchBar value={search} onChangeText={setSearch} placeholder="Search name, company, email..." />
        <FilterChips
          value={status}
          onChange={setStatus}
          options={[
            { label: 'All', value: 'ALL' },
            { label: 'Active', value: 'Active' },
            { label: 'Prospect', value: 'Prospect' },
            { label: 'Lead', value: 'Lead' },
            { label: 'Archived', value: 'Archived' },
          ]}
        />
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<EmptyState title="No clients found" subtitle="Adjust your search or status filter." />}
        renderItem={({ item }) => {
          const owner = team.find((m) => m.id === item.ownerId);
          const activeCount = projects.filter(
            (p) => p.clientId === item.id && p.status !== 'Delivered' && p.status !== 'Cancelled'
          ).length;
          return (
            <ListCard onPress={() => router.push(`/clients/${item.id}`)} showChevron>
              <View style={styles.rowBetween}>
                <Text style={styles.name} numberOfLines={1}>{item.name}</Text>
                <StatusBadge label={item.status} />
              </View>
              <Text style={styles.contact}>{item.contactPerson} · {item.phone}</Text>
              <View style={[styles.rowBetween, { marginTop: 8 }]}>
                <Text style={styles.meta}>Owner: {owner?.name ?? '—'}</Text>
                <Text style={styles.metaBold}>{activeCount} active projects</Text>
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
  contact: { marginTop: 3, fontSize: 12, color: COLORS.textSecondary },
  meta: { fontSize: 11, color: COLORS.textSecondary },
  metaBold: { fontSize: 11, fontWeight: '600', color: COLORS.textPrimary },
});
