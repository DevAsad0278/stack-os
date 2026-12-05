import React, { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppHeader, EmptyState, FilterChips, ListCard, PrimaryButton, StatusBadge } from '@/components/common/UI';
import { COLORS, RADIUS } from '@/constants/theme';
import { formatCurrency, formatDate } from '@/lib/formatters';
import { hasCapability } from '@/lib/permissions';
import { calcInvoiceAmounts } from '@/lib/selectors';
import { useMobileStore } from '@/lib/store';
import type { LeadStage } from '@/types/os';

const STAGES: LeadStage[] = ['New Lead', 'Contacted', 'Qualified', 'Proposal Sent', 'Won', 'Lost'];

export default function ClientDetailScreen() {
  const { clientId } = useLocalSearchParams<{ clientId: string }>();
  const router = useRouter();
  const {
    clients,
    projects,
    invoices,
    payments,
    clientActivities,
    team,
    activeRole,
    settings,
    archiveClient,
    addClientActivity,
    updateClientLeadStage,
  } = useMobileStore();

  const [tab, setTab] = useState<'Overview' | 'Projects' | 'Invoices' | 'Activity'>('Overview');
  const [noteText, setNoteText] = useState('');

  const client = clients.find((c) => c.id === clientId);
  if (!client) {
    return (
      <SafeAreaView style={styles.safe}>
        <AppHeader title="Client Profile" />
        <View style={{ padding: 16 }}>
          <EmptyState title="Client not found" subtitle="Record does not exist." />
        </View>
      </SafeAreaView>
    );
  }

  const canManage = hasCapability(activeRole, 'clients.manage');
  const canFinance = hasCapability(activeRole, 'finance.view') || hasCapability(activeRole, 'invoices.manage');
  const owner = team.find((m) => m.id === client.ownerId);

  const clientProjects = projects.filter((p) => p.clientId === client.id);
  const clientInvoices = invoices.filter((i) => i.clientId === client.id);
  const activities = clientActivities.filter((a) => a.clientId === client.id);

  const handleAddNote = () => {
    if (!noteText.trim()) return;
    addClientActivity(client.id, 'Note', noteText.trim());
    setNoteText('');
    Alert.alert('Demo Activity', 'Note saved locally.');
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <AppHeader title={client.name} />
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.heroCard}>
          <View style={styles.rowBetween}>
            <View style={{ flex: 1 }}>
              <Text style={styles.heroTitle}>{client.name}</Text>
              <Text style={styles.heroSub}>{client.company} · {client.country}</Text>
            </View>
            <StatusBadge label={client.status} />
          </View>

          <View style={styles.actionRow}>
            <Pressable
              onPress={() => Alert.alert('Demo Call', `Would dial ${client.phone}`)}
              style={styles.actionBtn}
            >
              <Ionicons name="call-outline" size={18} color={COLORS.deepPurple} />
              <Text style={styles.actionLabel}>Call</Text>
            </Pressable>
            <Pressable
              onPress={() => Alert.alert('Demo WhatsApp', `WhatsApp integration pending. Number: ${client.whatsapp}`)}
              style={styles.actionBtn}
            >
              <Ionicons name="logo-whatsapp" size={18} color={COLORS.magenta} />
              <Text style={styles.actionLabel}>WhatsApp</Text>
            </Pressable>
            <Pressable onPress={() => router.push('/projects/new')} style={styles.actionBtn}>
              <Ionicons name="briefcase-outline" size={18} color={COLORS.deepPink} />
              <Text style={styles.actionLabel}>Project</Text>
            </Pressable>
          </View>

          {canManage && (
            <View style={styles.stageWrap}>
              <Text style={styles.stageLabel}>Lead Stage</Text>
              <FilterChips
                value={client.leadStage}
                onChange={(st) => updateClientLeadStage(client.id, st, st === 'Won' ? 'Active' : client.status)}
                options={STAGES.map((s) => ({ label: s, value: s }))}
              />
            </View>
          )}
        </View>

        <FilterChips
          value={tab}
          onChange={setTab}
          options={[
            { label: 'Overview', value: 'Overview' },
            { label: 'Projects', value: 'Projects' },
            ...(canFinance ? [{ label: 'Invoices', value: 'Invoices' as const }] : []),
            { label: 'Activity', value: 'Activity' },
          ]}
        />

        {tab === 'Overview' && (
          <View style={styles.infoCard}>
            <InfoRow label="Contact" value={client.contactPerson} />
            <InfoRow label="Email" value={client.email} />
            <InfoRow label="Phone" value={client.phone} />
            <InfoRow label="Owner" value={owner?.name ?? '—'} />
            <InfoRow label="Source" value={`${client.leadSource} · ${client.clientType}`} />
            <InfoRow label="Address" value={client.address} />
            <InfoRow label="Notes" value={client.notes || '—'} />
            {canManage && client.status !== 'Archived' && (
              <Pressable
                onPress={() =>
                  Alert.alert('Archive Client?', 'Financial history will be preserved.', [
                    { text: 'Cancel', style: 'cancel' },
                    { text: 'Archive', style: 'destructive', onPress: () => archiveClient(client.id) },
                  ])
                }
                style={styles.archiveBtn}
              >
                <Text style={styles.archiveText}>Archive Client</Text>
              </Pressable>
            )}
          </View>
        )}

        {tab === 'Projects' && (
          <View style={{ gap: 8 }}>
            {clientProjects.length === 0 ? (
              <EmptyState title="No projects" subtitle="No projects linked to this client." />
            ) : (
              clientProjects.map((p) => (
                <ListCard key={p.id} onPress={() => router.push(`/projects/${p.id}`)} showChevron>
                  <View style={styles.rowBetween}>
                    <Text style={styles.cardTitle}>{p.name}</Text>
                    <StatusBadge label={p.status} />
                  </View>
                  <Text style={styles.cardSub}>{p.reference} · Due {formatDate(p.targetDeadline)}</Text>
                </ListCard>
              ))
            )}
          </View>
        )}

        {tab === 'Invoices' && canFinance && (
          <View style={{ gap: 8 }}>
            {clientInvoices.length === 0 ? (
              <EmptyState title="No invoices" subtitle="No invoices issued for this client." />
            ) : (
              clientInvoices.map((inv) => {
                const { total, balanceDue } = calcInvoiceAmounts(inv, payments);
                return (
                  <ListCard key={inv.id} onPress={() => router.push('/invoices')} showChevron>
                    <View style={styles.rowBetween}>
                      <Text style={styles.cardTitle}>{inv.number}</Text>
                      <StatusBadge label={inv.status} />
                    </View>
                    <Text style={styles.cardSub}>
                      Total {formatCurrency(total, settings.defaultCurrency)} · Due {formatCurrency(balanceDue, settings.defaultCurrency)}
                    </Text>
                  </ListCard>
                );
              })
            )}
          </View>
        )}

        {tab === 'Activity' && (
          <View style={{ gap: 10 }}>
            <View style={styles.noteBox}>
              <TextInput
                value={noteText}
                onChangeText={setNoteText}
                placeholder="Add client note (demo)..."
                placeholderTextColor={COLORS.textSecondary}
                style={styles.noteInput}
              />
              <PrimaryButton title="Save Note" onPress={handleAddNote} />
            </View>
            {activities.map((a) => (
              <ListCard key={a.id}>
                <StatusBadge label={a.type} />
                <Text style={[styles.cardTitle, { marginTop: 6 }]}>{a.summary}</Text>
              </ListCard>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoVal}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.white },
  scroll: { padding: 16, gap: 14, paddingBottom: 36 },
  heroCard: {
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
    gap: 12,
  },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  heroTitle: { fontSize: 17, fontWeight: '700', color: COLORS.textPrimary },
  heroSub: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  actionRow: { flexDirection: 'row', gap: 8 },
  actionBtn: {
    flex: 1,
    height: 52,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.softSurface,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  actionLabel: { fontSize: 11, fontWeight: '600', color: COLORS.textPrimary },
  stageWrap: { borderTopWidth: 1, borderTopColor: COLORS.border, paddingTop: 10 },
  stageLabel: { fontSize: 11, fontWeight: '600', color: COLORS.textSecondary, marginBottom: 4 },
  infoCard: {
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
    gap: 10,
  },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  infoLabel: { fontSize: 12, color: COLORS.textSecondary },
  infoVal: { flex: 1, textAlign: 'right', fontSize: 12, fontWeight: '600', color: COLORS.textPrimary },
  archiveBtn: {
    marginTop: 6,
    height: 44,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  archiveText: { fontSize: 13, fontWeight: '600', color: COLORS.danger },
  cardTitle: { fontSize: 14, fontWeight: '600', color: COLORS.textPrimary },
  cardSub: { fontSize: 12, color: COLORS.textSecondary, marginTop: 3 },
  noteBox: { gap: 8 },
  noteInput: {
    height: 46,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.inputBg,
    paddingHorizontal: 12,
    fontSize: 14,
    color: COLORS.textPrimary,
  },
});
