import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppHeader, FilterChips, FormField, PrimaryButton } from '@/components/common/UI';
import { COLORS } from '@/constants/theme';
import { useMobileStore } from '@/lib/store';

export default function NewProjectScreen() {
  const router = useRouter();
  const { clients, currentUser, addProject } = useMobileStore();
  const [name, setName] = useState('');
  const [clientId, setClientId] = useState(clients[0]?.id ?? '');
  const [projectType, setProjectType] = useState('Mobile Application');
  const [budget, setBudget] = useState('500000');
  const [deadline, setDeadline] = useState('2027-01-31');
  const [description, setDescription] = useState('');

  const handleCreate = () => {
    if (!name.trim()) {
      Alert.alert('Validation', 'Project name is required.');
      return;
    }
    const created = addProject({
      name: name.trim(),
      clientId,
      projectType,
      budget: Number(budget) || 0,
      startDate: '2026-12-05',
      targetDeadline: deadline,
      managerId: currentUser.id,
      memberIds: [currentUser.id],
      priority: 'Medium',
      status: 'Planning',
      description: description.trim() || 'Project scope.',
    });
    router.replace(`/projects/${created.id}`);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <AppHeader title="Create Project" />
      <ScrollView contentContainerStyle={styles.scroll}>
        <FormField label="Project Name *" value={name} onChangeText={setName} placeholder="e.g. PakAgro Dealer App" />
        <FilterChips
          value={clientId}
          onChange={setClientId}
          options={clients.slice(0, 6).map((c) => ({ label: c.name, value: c.id }))}
        />
        <FormField label="Project Type" value={projectType} onChangeText={setProjectType} />
        <FormField label="Budget (PKR)" value={budget} onChangeText={setBudget} keyboardType="numeric" />
        <FormField label="Target Deadline (YYYY-MM-DD)" value={deadline} onChangeText={setDeadline} />
        <FormField label="Scope Description" value={description} onChangeText={setDescription} multiline />
        <PrimaryButton title="Create Project" onPress={handleCreate} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.white },
  scroll: { padding: 16, paddingBottom: 40, gap: 6 },
});
