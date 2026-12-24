import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../contexts/theme.context';
import { Card } from './Card';
import { Icon } from './Icon';
import { Typography } from './Typography';

interface ContentNoticeProps {
  compact?: boolean;
  style?: object;
}

export function ContentNotice({ compact = false, style }: ContentNoticeProps) {
  const { t } = useTranslation();
  const { colors } = useTheme();

  return (
    <Card
      variant="muted"
      padding={compact ? 'sm' : 'md'}
      style={[styles.card, compact ? styles.cardCompact : null, style]}
    >
      <View style={styles.header}>
        <Icon name="info" size={compact ? 'sm' : 'md'} color={colors.gold} />
        <Typography variant={compact ? 'label' : 'h4'}>
          {t('contentNotice.title')}
        </Typography>
      </View>

      <Typography variant="bodySmall" color="secondary" style={styles.line}>
        {t('contentNotice.body')}
      </Typography>
      <Typography variant="bodySmall" color="secondary" style={styles.line}>
        {t('contentNotice.verify')}
      </Typography>
      <Typography variant="caption" color="muted">
        {t('contentNotice.primary')}
      </Typography>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 14,
  },
  cardCompact: {
    borderRadius: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  line: {
    marginBottom: 6,
  },
});
