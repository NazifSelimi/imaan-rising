import React from 'react';
import { ActivityIndicator } from 'react-native';
import { useTheme } from '../../contexts/theme.context';

export function LoadingSpinner({ size = 'large' }: { size?: 'small' | 'large' }) {
  const { colors } = useTheme();
  return <ActivityIndicator size={size} color={colors.primary} />;
}
