import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppHeader, EmptyState, FilterChips, PrimaryButton, StatusBadge } from '@/components/common/UI';
import { COLORS, RADIUS } from '@/constants/theme';
import { formatDate } from '@/lib/formatters';
import { useMobileStore } from '@/lib/store';
import type { TaskStatus } from '@/types/os';

const STATUSES: TaskStatus[] = ['To Do', 'In Progress', 'In Review', 'Blocked', 'Done'];

export default function TaskDetailScreen() {
  const { taskId } = useLocalSearchParams<{ taskId: string }>();
  const { tasks, projects, team, changeTaskStatus, toggleSubtask, addSubtask, addTaskComment } = useMobileStore();
  const [subTitle, setSubTitle] = useState('');
  const [comment, setComment] = useState('');

  const task = tasks.find((t) => t.id === taskId);
  if (!task) {
    return (
      <SafeAreaView style={styles.safe}>
        <AppHeader title="Task Details" />
        <View style={{ padding: 16 }}><EmptyState title="Task not found" subtitle="Record does not exist." /></View>
      </SafeAreaView>
    );
  }

  const project = projects.find((p) => p.id === task.projectId);
  const assignee = team.find((m) => m.id === task.assigneeId);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <AppHeader title="Task Details" />
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.card}>
          <Text style={styles.title}>{task.title}</Text>
          <Text style={styles.sub}>{project?.name ?? 'Internal'} · {assignee?.name} · Due {formatDate(task.dueDate)}</Text>
          <View style={styles.badgeRow}>
            <StatusBadge label={task.priority} />
            <StatusBadge label={task.status} />
          </View>
          <Text style={styles.desc}>{task.description || 'No description provided.'}</Text>

          <Text style={styles.label}>Update Status</Text>
          <FilterChips
            value={task.status}
            onChange={(s) => changeTaskStatus(task.id, s)}
            options={STATUSES.map((s) => ({ label: s, value: s }))}
          />
        </View>

        <View style={styles.card}>
          <Text style={styles.secTitle}>Subtasks</Text>
          {task.subtasks.map((st) => (
            <Pressable key={st.id} onPress={() => toggleSubtask(task.id, st.id)} style={styles.subRow}>
              <Ionicons
                name={st.done ? 'checkbox' : 'square-outline'}
                size={20}
                color={st.done ? COLORS.magenta : COLORS.textSecondary}
              />
              <Text style={[styles.subText, st.done && styles.subDone]}>{st.title}</Text>
            </Pressable>
          ))}
          <View style={styles.inlineAdd}>
            <TextInput
              value={subTitle}
              onChangeText={setSubTitle}
              placeholder="Add subtask..."
              placeholderTextColor={COLORS.textSecondary}
              style={styles.inlineInput}
            />
            <Pressable
              onPress={() => {
                if (!subTitle.trim()) return;
                addSubtask(task.id, subTitle.trim());
                setSubTitle('');
              }}
              style={styles.inlineBtn}
            >
              <Text style={styles.inlineBtnText}>Add</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.secTitle}>Comments</Text>
          {task.comments.map((c) => {
            const author = team.find((m) => m.id === c.authorId);
            return (
              <View key={c.id} style={styles.commentBox}>
                <Text style={styles.commentAuthor}>{author?.name}</Text>
                <Text style={styles.commentBody}>{c.body}</Text>
              </View>
            );
          })}
          <TextInput
            value={comment}
            onChangeText={setComment}
            placeholder="Write a comment..."
            placeholderTextColor={COLORS.textSecondary}
            style={styles.inlineInput}
          />
          <PrimaryButton
            title="Post Comment"
            onPress={() => {
              if (!comment.trim()) return;
              addTaskComment(task.id, comment.trim());
              setComment('');
            }}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.white },
  scroll: { padding: 16, gap: 14, paddingBottom: 36 },
  card: { borderRadius: RADIUS.lg, borderWidth: 1, borderColor: COLORS.border, padding: 14, gap: 10 },
  title: { fontSize: 16, fontWeight: '700', color: COLORS.textPrimary },
  sub: { fontSize: 12, color: COLORS.textSecondary },
  badgeRow: { flexDirection: 'row', gap: 8 },
  desc: { fontSize: 13, color: COLORS.textPrimary, lineHeight: 19 },
  label: { fontSize: 11, fontWeight: '600', color: COLORS.textSecondary, marginTop: 4 },
  secTitle: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary },
  subRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 4 },
  subText: { fontSize: 13, color: COLORS.textPrimary },
  subDone: { textDecorationLine: 'line-through', color: COLORS.textSecondary },
  inlineAdd: { flexDirection: 'row', gap: 8 },
  inlineInput: {
    flex: 1,
    height: 42,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.inputBg,
    paddingHorizontal: 12,
    fontSize: 13,
  },
  inlineBtn: {
    height: 42,
    paddingHorizontal: 14,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.softSurface,
    justifyContent: 'center',
  },
  inlineBtnText: { fontSize: 13, fontWeight: '600', color: COLORS.deepPurple },
  commentBox: { borderRadius: RADIUS.md, backgroundColor: COLORS.softSurface, padding: 10 },
  commentAuthor: { fontSize: 12, fontWeight: '700', color: COLORS.textPrimary },
  commentBody: { fontSize: 12, color: COLORS.textPrimary, marginTop: 2 },
});
