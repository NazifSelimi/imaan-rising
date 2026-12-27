/** The few building blocks every screen is made of. */
import React, { useEffect, useRef } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, View, type StyleProp, type ViewStyle } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/src/contexts/theme.context';
import { Button, Card, Icon, LoadingSpinner, Typography } from './ui';

export function IconButton({ icon, label, onPress, color, selected }: {
  icon: string; label: string; onPress: () => void; color?: string; selected?: boolean;
}) {
  const { colors } = useTheme();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected }} onPress={onPress} hitSlop={6} style={styles.iconButton}>
      <Icon name={icon} size={22} color={color ?? colors.text} />
    </Pressable>
  );
}

export function Header({ title, subtitle, onBack, right }: { title: string; subtitle?: string; onBack: () => void; right?: React.ReactNode }) {
  const { t } = useTranslation();
  return (
    <View style={styles.header}>
      <IconButton icon="arrow-left" label={t('common.back')} onPress={onBack} />
      <View style={styles.flex}>
        <Typography variant="h3" numberOfLines={1} accessibilityRole="header">{title}</Typography>
        {subtitle ? <Typography variant="caption" color="muted" numberOfLines={1}>{subtitle}</Typography> : null}
      </View>
      {right}
    </View>
  );
}

export function Screen({ title, subtitle, onBack, right, children }: {
  title?: string; subtitle?: string; onBack?: () => void; right?: React.ReactNode; children: React.ReactNode;
}) {
  return (
    <View style={styles.flex}>
      {title && onBack ? <Header title={title} subtitle={subtitle} onBack={onBack} right={right} /> : null}
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        {children}
      </ScrollView>
    </View>
  );
}

export function Section({ title, help, children }: { title: string; help?: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <Typography variant="h4" accessibilityRole="header">{title}</Typography>
      {help ? <Typography variant="bodySmall" color="muted">{help}</Typography> : null}
      {children}
    </View>
  );
}

export function Chip({ label, selected, onPress }: { label: string; selected?: boolean; onPress: () => void }) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: Boolean(selected) }}
      onPress={onPress}
      style={[styles.chip, { backgroundColor: selected ? colors.primary : colors.card, borderColor: selected ? colors.primary : colors.border }]}
    >
      <Typography variant="label" style={selected ? styles.onPrimary : undefined}>{label}</Typography>
    </Pressable>
  );
}

export const Chips = ({ children }: { children: React.ReactNode }) => <View style={styles.chips}>{children}</View>;

export function ToggleRow({ label, value, onChange }: { label: string; value: boolean; onChange: (value: boolean) => void }) {
  const { colors } = useTheme();
  return (
    <View style={styles.row}>
      <Typography style={styles.flex}>{label}</Typography>
      <Switch
        style={styles.switch}
        accessibilityLabel={label}
        value={value}
        onValueChange={onChange}
        trackColor={{ true: colors.primary, false: colors.border }}
        thumbColor="#FFFFFF"
      />
    </View>
  );
}

export function StepperRow({ label, value, onChange, min, max, step = 1, format }: {
  label: string; value: number; onChange: (value: number) => void; min: number; max: number; step?: number; format?: (value: number) => string;
}) {
  const { colors } = useTheme();
  // Quick taps can arrive before the new number is drawn, so each one counts from the latest value.
  const latest = useRef(value);
  useEffect(() => {
    latest.current = value;
  }, [value]);
  const move = (by: number) => {
    const next = latest.current + by;
    if (next < min || next > max) return;
    latest.current = next;
    onChange(next);
  };
  const button = (icon: string, by: number) => {
    const blocked = value + by < min || value + by > max;
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label} ${icon === 'plus' ? '+' : '−'}`}
        disabled={blocked}
        onPress={() => move(by)}
        hitSlop={4}
        style={[styles.step, { borderColor: colors.border, opacity: blocked ? 0.35 : 1 }]}
      >
        <Icon name={icon} size={18} color={colors.text} />
      </Pressable>
    );
  };
  return (
    <View style={styles.row}>
      <Typography style={styles.flex}>{label}</Typography>
      {button('minus', -step)}
      <Typography variant="label" center style={styles.stepValue}>{format ? format(value) : value}</Typography>
      {button('plus', step)}
    </View>
  );
}

export function LinkRow({ icon, title, body, onPress }: { icon: string; title: string; body?: string; onPress: () => void }) {
  const { colors } = useTheme();
  return (
    <Pressable accessibilityRole="button"
      accessibilityLabel={[title, body].filter(Boolean).join(', ')} onPress={onPress} style={[styles.link, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <Icon name={icon} size={22} color={colors.primary} />
      <View style={styles.flex}>
        <Typography variant="label">{title}</Typography>
        {body ? <Typography variant="caption" color="muted">{body}</Typography> : null}
      </View>
      <Icon name="chevron-right" size={18} color={colors.textMuted} />
    </Pressable>
  );
}

/** Loading, failed or empty. A screen never stays blank. */
export function StateView({ loading, message, onRetry }: { loading?: boolean; message?: string; onRetry?: () => void }) {
  const { t } = useTranslation();
  return (
    <View style={styles.state}>
      {loading ? <LoadingSpinner /> : null}
      {message ? <Typography color="muted" center>{message}</Typography> : null}
      {onRetry ? <Button variant="outline" size="sm" onPress={onRetry}>{t('common.retry')}</Button> : null}
    </View>
  );
}

export function Bar({ value, color }: { value: number; color?: string }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.bar, { backgroundColor: colors.border }]}>
      <View style={[styles.barFill, { width: `${Math.min(1, Math.max(0, value)) * 100}%`, backgroundColor: color ?? colors.primary }]} />
    </View>
  );
}

export function Panel({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  return <Card style={[styles.panel, style]}>{children}</Card>;
}

export const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 8 },
  iconButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  content: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 48, gap: 20, width: '100%', maxWidth: 680, alignSelf: 'center' },
  section: { gap: 10 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { maxWidth: '100%', borderWidth: 1, borderRadius: 999, paddingHorizontal: 16, minHeight: 44, justifyContent: 'center' },
  onPrimary: { color: '#FFFFFF' },
  switch: { alignSelf: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 44 },
  step: { width: 40, height: 40, borderRadius: 20, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  stepValue: { minWidth: 64 },
  link: { flexDirection: 'row', alignItems: 'center', gap: 14, borderWidth: 1, borderRadius: 16, paddingHorizontal: 16, paddingVertical: 12, minHeight: 56 },
  state: { alignItems: 'center', gap: 16, paddingVertical: 48, paddingHorizontal: 24 },
  bar: { height: 6, borderRadius: 3, overflow: 'hidden' },
  barFill: { height: 6, borderRadius: 3 },
  panel: { gap: 12, borderRadius: 20 },
});
