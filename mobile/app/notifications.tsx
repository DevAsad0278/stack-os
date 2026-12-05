import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppHeader, FilterChips, ListCard, StatusBadge } from '@/components/common/UI';
import { COLORS } from '@/constants/theme';
import { useMobileStore } from '@/lib/store';

export default function NotificationsScreen() {
  const router = useRouter();
  const { notifications, markNotificationRead, markAllNotificationsRead } = useMobileStore();
  const [type, setType] = useState('ALL');

  const filtered = useMemo(
    () => notifications.filter((n) => type === 'ALL' || n.type === type),
    [notifications, type]
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <AppHeader
        title="Notifications"
        right={
          <Pressable onPress={markAllNotificationsRead}>
            <Text style={styles.markAll}>Mark all read</Text>
          </Pressable>
        }
      />
      <ScrollView contentContainerStyle={styles.scroll}>
        <FilterChips
          value={type}
          onChange={setType}
          options={[
            { label: 'All', value: 'ALL' },
            { label: 'Finance', value: 'Finance' },
            { label: 'Task', value: 'Task' },
            { label: 'Project', value: 'Project' },
            { label: 'HR', value: 'HR' },
          ]}
        />
        {filtered.map((n) => (
          <ListCard
            key={n.id}
            onPress={() => {
              markNotificationRead(n.id);
              router.push(n.route as never);
            }}
            showChevron
          >
            <View style={styles.row}>
              <View style={styles.left}>
                {!n.read && <View style={styles.dot} />}
                <StatusBadge label={n.type} />
              </View>
              <Text style={styles.time}>{n.createdAt}</Text>
            </View>
            <Text style={styles.title}>{n.title}</Text>
            <Text style={styles.msg}>{n.message}</Text>
          </ListCard>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.white },
  markAll: { fontSize: 12, fontWeight: '600', color: COLORS.deepPink },
  scroll: { padding: 16, gap: 10, paddingBottom: 32 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  left: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.magenta },
  time: { fontSize: 11, color: COLORS.textSecondary },
  title: { marginTop: 6, fontSize: 14, fontWeight: '700', color: COLORS.textPrimary },
  msg: { marginTop: 2, fontSize: 12, color: COLORS.textSecondary },
});
