import React from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { COLORS, GLASS_BAR, GLASS_CARD, RADIUS } from '@/constants/theme';

export function PrimaryButton({
  title,
  onPress,
  disabled,
}: {
  title: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [styles.btnWrap, pressed && { opacity: 0.9 }, disabled && { opacity: 0.5 }]}
    >
      <LinearGradient
        colors={[COLORS.magenta, COLORS.deepPurple]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.btnGradient}
      >
        <Text style={styles.btnText}>{title}</Text>
      </LinearGradient>
    </Pressable>
  );
}

export function OutlineButton({
  title,
  onPress,
  icon,
}: {
  title: string;
  onPress: () => void;
  icon?: keyof typeof Ionicons.glyphMap;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.outlineBtn, pressed && { backgroundColor: COLORS.softSurface }]}
    >
      {icon && <Ionicons name={icon} size={16} color={COLORS.textPrimary} />}
      <Text style={styles.outlineBtnText}>{title}</Text>
    </Pressable>
  );
}

export function StatusBadge({ label }: { label: string }) {
  const map: Record<string, { bg: string; text: string }> = {
    Active: { bg: COLORS.successBg, text: COLORS.success },
    Done: { bg: COLORS.successBg, text: COLORS.success },
    Completed: { bg: COLORS.successBg, text: COLORS.success },
    Delivered: { bg: COLORS.successBg, text: COLORS.success },
    Paid: { bg: COLORS.successBg, text: COLORS.success },
    Confirmed: { bg: COLORS.successBg, text: COLORS.success },
    Approved: { bg: COLORS.successBg, text: COLORS.success },
    Present: { bg: COLORS.successBg, text: COLORS.success },
    Won: { bg: COLORS.successBg, text: COLORS.success },
    'In Progress': { bg: '#FCE7F3', text: COLORS.deepPink },
    Issued: { bg: '#F5ECF4', text: COLORS.deepPurple },
    Sent: { bg: '#F5ECF4', text: COLORS.deepPurple },
    Remote: { bg: '#F5ECF4', text: COLORS.deepPurple },
    Review: { bg: COLORS.warningBg, text: COLORS.warning },
    'In Review': { bg: COLORS.warningBg, text: COLORS.warning },
    'Partially Paid': { bg: COLORS.warningBg, text: COLORS.warning },
    Pending: { bg: COLORS.warningBg, text: COLORS.warning },
    Late: { bg: COLORS.warningBg, text: COLORS.warning },
    High: { bg: COLORS.warningBg, text: COLORS.warning },
    Overdue: { bg: COLORS.dangerBg, text: COLORS.danger },
    Blocked: { bg: COLORS.dangerBg, text: COLORS.danger },
    Urgent: { bg: COLORS.dangerBg, text: COLORS.danger },
    Void: { bg: COLORS.dangerBg, text: COLORS.danger },
    Voided: { bg: COLORS.dangerBg, text: COLORS.danger },
    Rejected: { bg: COLORS.dangerBg, text: COLORS.danger },
  };
  const style = map[label] ?? { bg: COLORS.softSurface, text: COLORS.textSecondary };
  return (
    <View style={[styles.badge, { backgroundColor: style.bg }]}>
      <Text style={[styles.badgeText, { color: style.text }]}>{label}</Text>
    </View>
  );
}

export function SearchBar({
  value,
  onChangeText,
  placeholder = 'Search...',
}: {
  value: string;
  onChangeText: (t: string) => void;
  placeholder?: string;
}) {
  return (
    <View style={styles.searchWrap}>
      <Ionicons name="search-outline" size={18} color={COLORS.textSecondary} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={COLORS.textSecondary}
        style={styles.searchInput}
      />
    </View>
  );
}

export function FilterChips<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { label: string; value: T }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.chipsRow}
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <Pressable
            key={opt.value}
            onPress={() => onChange(opt.value)}
            style={[styles.chip, active && styles.chipActive]}
          >
            <Text style={[styles.chipText, active && styles.chipTextActive]}>{opt.label}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

export function ListCard({
  children,
  onPress,
  showChevron = false,
}: {
  children: React.ReactNode;
  onPress?: () => void;
  showChevron?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => [styles.card, pressed && onPress && { opacity: 0.92 }]}
    >
      <View style={styles.cardInner}>
        <View style={{ flex: 1, minWidth: 0 }}>{children}</View>
        {showChevron && <Ionicons name="chevron-forward" size={18} color={COLORS.textSecondary} />}
      </View>
    </Pressable>
  );
}

export function AppHeader({
  title,
  back = true,
  right,
}: {
  title: string;
  back?: boolean;
  right?: React.ReactNode;
}) {
  const router = useRouter();
  return (
    <View style={styles.header}>
      <View style={styles.headerLeft}>
        {back && (
          <Pressable onPress={() => router.back()} style={styles.backBtn} hitSlop={10}>
            <Ionicons name="arrow-back" size={22} color={COLORS.textPrimary} />
          </Pressable>
        )}
        <Text style={styles.headerTitle} numberOfLines={1}>
          {title}
        </Text>
      </View>
      {right}
    </View>
  );
}

export function FormField({
  label,
  error,
  ...props
}: TextInputProps & { label: string; error?: string }) {
  return (
    <View style={{ marginBottom: 14 }}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        placeholderTextColor={COLORS.textSecondary}
        style={[styles.fieldInput, error ? { borderColor: COLORS.danger } : null]}
        {...props}
      />
      {error && <Text style={styles.fieldError}>{error}</Text>}
    </View>
  );
}

export function EmptyState({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <View style={styles.emptyBox}>
      <Ionicons name="folder-open-outline" size={28} color={COLORS.textSecondary} />
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.emptySub}>{subtitle}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  btnWrap: {
    borderRadius: RADIUS.md,
    overflow: 'hidden',
  },
  btnGradient: {
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: RADIUS.md,
    paddingHorizontal: 18,
  },
  btnText: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: '600',
  },
  outlineBtn: {
    flex: 1,
    height: 44,
    borderRadius: RADIUS.md,
    ...GLASS_CARD,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 14,
  },
  outlineBtnText: {
    color: COLORS.textPrimary,
    fontSize: 13,
    fontWeight: '600',
  },
  badge: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 8,
    alignSelf: 'flex-start',
    flexShrink: 0,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '600',
  },
  searchWrap: {
    height: 46,
    borderRadius: RADIUS.md,
    ...GLASS_CARD,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    gap: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: COLORS.textPrimary,
  },
  chipsRow: {
    gap: 8,
    paddingVertical: 4,
  },
  chip: {
    height: 36,
    paddingHorizontal: 14,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: 'rgba(255, 255, 255, 0.84)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipActive: {
    backgroundColor: COLORS.deepPurple,
    borderColor: COLORS.deepPurple,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.textSecondary,
  },
  chipTextActive: {
    color: COLORS.white,
    fontWeight: '600',
  },
  card: {
    borderRadius: RADIUS.lg,
    ...GLASS_CARD,
    padding: 15,
  },
  cardInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  header: {
    height: 56,
    borderBottomWidth: 1,
    ...GLASS_BAR,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  backBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: -6,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.textPrimary,
    flex: 1,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 6,
  },
  fieldInput: {
    height: 46,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.inputBg,
    paddingHorizontal: 14,
    fontSize: 14,
    color: COLORS.textPrimary,
  },
  fieldError: {
    marginTop: 4,
    fontSize: 11,
    color: COLORS.danger,
  },
  emptyBox: {
    borderRadius: RADIUS.lg,
    ...GLASS_CARD,
    padding: 28,
    alignItems: 'center',
  },
  emptyTitle: {
    marginTop: 10,
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  emptySub: {
    marginTop: 4,
    fontSize: 12,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
});
