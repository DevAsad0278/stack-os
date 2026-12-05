import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppHeader, FilterChips, ListCard, SearchBar, StatusBadge } from '@/components/common/UI';
import { COLORS } from '@/constants/theme';
import { formatDate } from '@/lib/formatters';
import { hasCapability } from '@/lib/permissions';
import { useMobileStore } from '@/lib/store';

export default function DocumentsScreen() {
  const { activeRole, documents, team } = useMobileStore();
  const [search, setSearch] = useState('');
  const [cat, setCat] = useState('ALL');

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return documents.filter((d) => {
      if (d.visibility === 'CEO Only' && activeRole !== 'CEO') return false;
      if (d.visibility === 'Finance & CEO' && !hasCapability(activeRole, 'finance.view')) return false;
      if (cat !== 'ALL' && d.entityType !== cat) return false;
      if (!q) return true;
      return d.fileName.toLowerCase().includes(q) || d.entityLabel.toLowerCase().includes(q);
    });
  }, [documents, activeRole, search, cat]);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <AppHeader title="Documents" />
      <ScrollView contentContainerStyle={styles.scroll}>
        <SearchBar value={search} onChangeText={setSearch} placeholder="Search sample files..." />
        <FilterChips
          value={cat}
          onChange={setCat}
          options={[
            { label: 'All', value: 'ALL' },
            { label: 'Client', value: 'Client' },
            { label: 'Project', value: 'Project' },
            { label: 'Invoice', value: 'Invoice' },
            { label: 'Company', value: 'Company' },
          ]}
        />
        {visible.map((d) => (
          <ListCard key={d.id}>
            <View style={styles.row}>
              <Text style={styles.title} numberOfLines={1}>{d.fileName}</Text>
              <StatusBadge label={d.visibility} />
            </View>
            <Text style={styles.sub}>
              {d.entityLabel} · {d.fileType} · {d.sizeLabel} · {formatDate(d.uploadDate)} (
              {team.find((m) => m.id === d.uploadedBy)?.name})
            </Text>
          </ListCard>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.white },
  scroll: { padding: 16, gap: 10, paddingBottom: 32 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  title: { flex: 1, fontSize: 14, fontWeight: '600', color: COLORS.textPrimary },
  sub: { marginTop: 4, fontSize: 12, color: COLORS.textSecondary },
});
