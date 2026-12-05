import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppHeader, FilterChips, PrimaryButton, StatusBadge } from '@/components/common/UI';
import { COLORS, RADIUS } from '@/constants/theme';
import { useMobileStore } from '@/lib/store';
import type { Role } from '@/types/os';

export default function UserProfileScreen() {
  const router = useRouter();
  const { currentUser, activeRole, switchRole } = useMobileStore();

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <AppHeader title="User Profile" />
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.card}>
          <View style={styles.avatar}><Text style={styles.avatarText}>{currentUser.avatarInitials}</Text></View>
          <Text style={styles.name}>{currentUser.name}</Text>
          <Text style={styles.sub}>{currentUser.jobTitle} · {currentUser.department}</Text>
          <Text style={styles.email}>{currentUser.email}</Text>
          <View style={{ marginTop: 8 }}><StatusBadge label={activeRole} /></View>
        </View>

        <View style={styles.card}>
          <Text style={styles.secTitle}>Switch Prototype Role</Text>
          <FilterChips
            value={activeRole}
            onChange={(r: Role) => switchRole(r)}
            options={[
              { label: 'CEO', value: 'CEO' },
              { label: 'Project Manager', value: 'Project Manager' },
              { label: 'Team Member', value: 'Team Member' },
              { label: 'Finance Manager', value: 'Finance Manager' },
            ]}
          />
        </View>

        <PrimaryButton title="Sign Out" onPress={() => router.replace('/(auth)/login')} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.white },
  scroll: { padding: 16, gap: 14, paddingBottom: 36 },
  card: {
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    alignItems: 'center',
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: COLORS.deepPurple,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: COLORS.white, fontSize: 20, fontWeight: '700' },
  name: { marginTop: 10, fontSize: 18, fontWeight: '700', color: COLORS.textPrimary },
  sub: { marginTop: 2, fontSize: 13, color: COLORS.textSecondary },
  email: { marginTop: 2, fontSize: 12, color: COLORS.textSecondary },
  secTitle: { fontSize: 13, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 8, alignSelf: 'flex-start' },
});
