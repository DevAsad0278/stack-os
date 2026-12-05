import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppHeader, FilterChips, FormField, ListCard, OutlineButton, PrimaryButton, StatusBadge } from '@/components/common/UI';
import { COLORS, RADIUS } from '@/constants/theme';
import { formatDate } from '@/lib/formatters';
import { hasCapability } from '@/lib/permissions';
import { useMobileStore } from '@/lib/store';

export default function LeaveManagementScreen() {
  const { leaveRequests, team, currentUser, activeRole, addLeaveRequest, updateLeaveStatus } = useMobileStore();
  const [type, setType] = useState<'Casual' | 'Annual' | 'Sick'>('Casual');
  const [reason, setReason] = useState('');
  const canApprove = hasCapability(activeRole, 'team.manageHR');

  const handleRequest = () => {
    if (!reason.trim()) {
      Alert.alert('Validation', 'Please provide a reason.');
      return;
    }
    addLeaveRequest({
      userId: currentUser.id,
      type,
      startDate: '2026-12-16',
      endDate: '2026-12-17',
      reason: reason.trim(),
    });
    setReason('');
    Alert.alert('Submitted', 'Leave request added locally.');
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <AppHeader title="Leave Management" />
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.formCard}>
          <Text style={styles.secTitle}>Request Leave</Text>
          <FilterChips
            value={type}
            onChange={setType}
            options={[
              { label: 'Casual', value: 'Casual' },
              { label: 'Annual', value: 'Annual' },
              { label: 'Sick', value: 'Sick' },
            ]}
          />
          <FormField label="Reason *" value={reason} onChangeText={setReason} placeholder="Brief reason..." />
          <PrimaryButton title="Submit Leave Request" onPress={handleRequest} />
        </View>

        <Text style={styles.secTitle}>Leave Requests</Text>
        {leaveRequests.map((lv) => {
          const user = team.find((m) => m.id === lv.userId);
          return (
            <ListCard key={lv.id}>
              <View style={styles.row}>
                <Text style={styles.name}>{user?.name} · {lv.type}</Text>
                <StatusBadge label={lv.status} />
              </View>
              <Text style={styles.sub}>{formatDate(lv.startDate)} – {formatDate(lv.endDate)} · {lv.reason}</Text>
              {canApprove && lv.status === 'Pending' && (
                <View style={styles.actions}>
                  <OutlineButton title="Approve" onPress={() => updateLeaveStatus(lv.id, 'Approved')} />
                  <OutlineButton title="Reject" onPress={() => updateLeaveStatus(lv.id, 'Rejected')} />
                </View>
              )}
            </ListCard>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.white },
  scroll: { padding: 16, gap: 12, paddingBottom: 36 },
  formCard: { borderRadius: RADIUS.lg, borderWidth: 1, borderColor: COLORS.border, padding: 14, gap: 8 },
  secTitle: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  name: { fontSize: 14, fontWeight: '600', color: COLORS.textPrimary },
  sub: { fontSize: 12, color: COLORS.textSecondary, marginTop: 3 },
  actions: { flexDirection: 'row', gap: 8, marginTop: 10 },
});
