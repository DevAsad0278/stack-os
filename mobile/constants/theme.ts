import { Platform, type ViewStyle } from 'react-native';

export const COLORS = {
  magenta: '#F20B87',
  deepPink: '#BD078F',
  deepPurple: '#70005F',
  white: '#FFFFFF',
  textPrimary: '#20202A',
  textSecondary: '#777783',
  border: '#EEEEF1',
  softSurface: '#F7F7F9',
  inputBg: 'rgba(255, 255, 255, 0.84)',
  success: '#047857',
  successBg: '#ECFDF5',
  warning: '#B45309',
  warningBg: '#FFFBEB',
  danger: '#DC2626',
  dangerBg: '#FEF2F2',
} as const;

export const RADIUS = {
  sm: 10,
  md: 14,
  lg: 16,
  xl: 22,
  pill: 999,
} as const;

export const GLASS_CARD: ViewStyle = {
  backgroundColor: 'rgba(255, 255, 255, 0.78)',
  borderWidth: 1,
  borderColor: 'rgba(238, 238, 241, 0.95)',
  shadowColor: '#20202A',
  shadowOpacity: 0.05,
  shadowRadius: 16,
  shadowOffset: { width: 0, height: 6 },
  elevation: 2,
  ...(Platform.OS === 'web' ? ({ backdropFilter: 'blur(18px)' } as ViewStyle) : {}),
};

export const GLASS_BAR: ViewStyle = {
  backgroundColor: 'rgba(255, 255, 255, 0.86)',
  borderColor: 'rgba(238, 238, 241, 0.95)',
  ...(Platform.OS === 'web' ? ({ backdropFilter: 'blur(20px)' } as ViewStyle) : {}),
};
