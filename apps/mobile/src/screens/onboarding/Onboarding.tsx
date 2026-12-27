import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Button, Icon, Typography } from '@/src/components/ui';
import { CityPicker } from '@/src/components/CityPicker';
import { Bar, Chip, Chips, IconButton, Screen } from '@/src/components/kit';
import { LANGUAGES } from '@/src/constants';
import { useTheme } from '@/src/contexts/theme.context';
import { useUserStore } from '@/src/stores/user.store';

const STEPS = ['language', 'gender', 'location'] as const;

export function Onboarding() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { settings, update, setLocation } = useUserStore();
  const [step, setStep] = useState(0);
  const current = STEPS[step];
  const ready = current === 'language' || (current === 'gender' ? settings.gender : settings.location);

  return (
    <View style={styles.flex}>
      <View style={styles.top}>
        {step > 0 ? <IconButton icon="arrow-left" label={t('common.back')} onPress={() => setStep(step - 1)} /> : <View style={styles.spacer} />}
        <View style={styles.flex}><Bar value={(step + 1) / STEPS.length} color={colors.gold} /></View>
        <View style={styles.spacer} />
      </View>
      <Screen key={current}>
        {current === 'language' ? (
          <>
            <Typography variant="arabic" center color="accent">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</Typography>
            <View style={styles.center}>
              <Typography variant="h1" center>Imaan Rising</Typography>
              <Typography color="secondary" center>{t('onboarding.tagline')}</Typography>
            </View>
            <View style={styles.features}>
              {([['sun', 'feature2'], ['book-open', 'feature1'], ['heart', 'feature3']] as const).map(([icon, key]) => (
                <View key={key} style={styles.feature}>
                  <Icon name={icon} size={20} color={colors.gold} />
                  <Typography style={styles.flex}>{t(`onboarding.${key}`)}</Typography>
                </View>
              ))}
            </View>
            <Typography variant="h3">{t('onboarding.selectLanguage')}</Typography>
            <Typography color="secondary">{t('onboarding.languageDescription')}</Typography>
            <Chips>
              {LANGUAGES.map(({ code, name }) => (
                <Chip key={code} label={name} selected={settings.language === code} onPress={() => update({ language: code })} />
              ))}
            </Chips>
          </>
        ) : current === 'gender' ? (
          <>
            <Typography variant="h2">{t('onboarding.selectGender')}</Typography>
            <Typography color="secondary">{t('onboarding.genderInfo')} {t('onboarding.genderDescription')}</Typography>
            <Chips>
              <Chip label={t('common.male')} selected={settings.gender === 'male'} onPress={() => update({ gender: 'male' })} />
              <Chip label={t('common.female')} selected={settings.gender === 'female'} onPress={() => update({ gender: 'female' })} />
            </Chips>
          </>
        ) : (
          <>
            <Typography variant="h2">{t('onboarding.selectLocation')}</Typography>
            <Typography color="secondary">{t('onboarding.locationDescription')}</Typography>
            <CityPicker value={settings.location} onChange={setLocation} />
          </>
        )}
      </Screen>
      <View style={styles.bottom}>
        <Button
          fullWidth
          size="lg"
          disabled={!ready}
          onPress={() => (step < STEPS.length - 1 ? setStep(step + 1) : update({ hasCompletedOnboarding: true }))}
        >
          {t(step < STEPS.length - 1 ? 'common.continue' : 'onboarding.getStarted')}
        </Button>
        <Typography variant="caption" color="muted" center>{t('onboarding.disclaimer')}</Typography>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  top: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, minHeight: 52 },
  spacer: { width: 44 },
  center: { gap: 6 },
  features: { gap: 12 },
  feature: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  bottom: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 24, gap: 10, width: '100%', maxWidth: 680, alignSelf: 'center' },
});
