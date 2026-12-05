import React from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppHeader, ListCard, PrimaryButton, StatusBadge } from '@/components/common/UI';
import { COLORS } from '@/constants/theme';
import { useMobileStore } from '@/lib/store';

export default function AttendanceScreen() {
  const { attendance, team, checkInToday } = useMobileStore();

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <AppHeader title="Attendance" />
      <ScrollView contentContainerStyle={styles.scroll}>
        <PrimaryButton
          title="Check In Today (Demo)"
          onPress={() => {
            checkInToday();
            Alert.alert('Checked In', 'Today attendance updated in demo state.');
          }}
        />
        <Text style={styles.secTitle}>Today — 05 Dec 2026</Text>
        {attendance.map((a) => {
          const member = team.find((m) => m.id === a.userId);
          return (
            <ListCard key={a.id}>
              <View style={styles.row}>
                <View>
                  <Text style={styles.name}>{member?.name ?? '—'}</Text>
                  <Text style={styles.sub}>In: {a.checkIn} · Out: {a.checkOut}</Text>
                </View>
                <StatusBadge label={a.status} />
              </View>
            </ListCard>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.white },
  scroll: { padding: 16, gap: 10, paddingBottom: 32 },
  secTitle: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary, marginTop: 8 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  name: { fontSize: 14, fontWeight: '600', color: COLORS.textPrimary },
  sub: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
});
