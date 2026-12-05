import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppHeader, FilterChips, FormField, PrimaryButton } from '@/components/common/UI';
import { COLORS } from '@/constants/theme';
import { useMobileStore } from '@/lib/store';
import type { Priority } from '@/types/os';

export default function NewTaskScreen() {
  const router = useRouter();
  const { projects, currentUser, addTask } = useMobileStore();
  const [title, setTitle] = useState('');
  const [projectId, setProjectId] = useState(projects[0]?.id ?? '');
  const [priority, setPriority] = useState<Priority>('Medium');
  const [dueDate, setDueDate] = useState('2026-12-12');
  const [description, setDescription] = useState('');

  const handleCreate = () => {
    if (!title.trim()) {
      Alert.alert('Validation', 'Task title is required.');
      return;
    }
    const proj = projects.find((p) => p.id === projectId);
    addTask({
      title: title.trim(),
      description: description.trim(),
      projectId: projectId || undefined,
      clientId: proj?.clientId,
      assigneeId: currentUser.id,
      creatorId: currentUser.id,
      priority,
      status: 'To Do',
      startDate: '2026-12-05',
      dueDate,
    });
    router.back();
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <AppHeader title="Create Task" />
      <ScrollView contentContainerStyle={styles.scroll}>
        <FormField label="Task Title *" value={title} onChangeText={setTitle} placeholder="What needs to be done?" />
        <FilterChips
          value={priority}
          onChange={setPriority}
          options={[
            { label: 'Low', value: 'Low' },
            { label: 'Medium', value: 'Medium' },
            { label: 'High', value: 'High' },
            { label: 'Urgent', value: 'Urgent' },
          ]}
        />
        <FilterChips
          value={projectId}
          onChange={setProjectId}
          options={projects.slice(0, 5).map((p) => ({ label: p.name, value: p.id }))}
        />
        <FormField label="Due Date (YYYY-MM-DD)" value={dueDate} onChangeText={setDueDate} />
        <FormField label="Description" value={description} onChangeText={setDescription} multiline />
        <PrimaryButton title="Create Task" onPress={handleCreate} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.white },
  scroll: { padding: 16, gap: 8, paddingBottom: 40 },
});
