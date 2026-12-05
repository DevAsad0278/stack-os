import React, { useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppHeader, FilterChips, ListCard, SearchBar, StatusBadge } from '@/components/common/UI';
import { COLORS } from '@/constants/theme';
import { formatCurrency } from '@/lib/formatters';
import { hasCapability } from '@/lib/permissions';
import { useMobileStore } from '@/lib/store';

export default function TeamDirectoryScreen() {
  const router = useRouter();
  const { team, activeRole, settings } = useMobileStore();
  const [search, setSearch] = useState('');
  const [dept, setDept] = useState('ALL');
  const canSalaries = hasCapability(activeRole, 'team.viewSalaries');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return team.filter((m) => {
      if (dept !== 'ALL' && m.department !== dept) return false;
      if (!q) return true;
      return m.name.toLowerCase().includes(q) || m.jobTitle.toLowerCase().includes(q);
    });
  }, [team, search, dept]);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <AppHeader title="Team Directory" />
      <View style={styles.controls}>
        <SearchBar value={search} onChangeText={setSearch} placeholder="Search team members..." />
        <FilterChips
          value={dept}
          onChange={setDept}
          options={[
            { label: 'All', value: 'ALL' },
            { label: 'Development', value: 'Development' },
            { label: 'Design', value: 'Design' },
            { label: 'Management', value: 'Management' },
            { label: 'Finance', value: 'Finance' },
            { label: 'Marketing', value: 'Marketing' },
          ]}
        />
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(m) => m.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <ListCard onPress={() => router.push(`/team/${item.id}`)} showChevron>
            <View style={styles.row}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{item.avatarInitials}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.name}>{item.name}</Text>
                <Text style={styles.sub}>{item.jobTitle} · {item.department}</Text>
                {canSalaries && (
                  <Text style={styles.salary}>{formatCurrency(item.monthlySalaryPkr, settings.defaultCurrency)} / mo</Text>
                )}
              </View>
              <StatusBadge label={item.employmentStatus} />
            </View>
          </ListCard>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.white },
  controls: { paddingHorizontal: 16, paddingTop: 12, gap: 8 },
  list: { padding: 16, gap: 10, paddingBottom: 28 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: { width: 42, height: 42, borderRadius: 21, backgroundColor: '#F5ECF4', alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 13, fontWeight: '700', color: COLORS.deepPurple },
  name: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary },
  sub: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  salary: { fontSize: 11, fontWeight: '600', color: COLORS.deepPurple, marginTop: 3 },
});
