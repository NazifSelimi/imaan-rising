import React, { useEffect, useState } from 'react';
import { FlatList, Platform, Share, StyleSheet, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { useTranslation } from 'react-i18next';
import { Button, SearchInput, Typography } from '@/src/components/ui';
import { FavoriteButton, HadithCard, useHadithReference } from '@/src/components/HadithCard';
import { Chip, Chips, Header, LinkRow, Panel, Screen, Section, StateView } from '@/src/components/kit';
import { HADITH_ARABIC } from '@/src/constants';
import { useToday } from '@/src/hooks/clock';
import { useRemote } from '@/src/hooks/remote';
import type { ScreenProps } from '@/src/navigation';
import {
  getBookPage, getBooks, getCollections, getDailyHadith, getRandomHadith, PAGE_SIZE, searchHadiths,
} from '@/src/services/hadith.service';
import { useHadithStore } from '@/src/stores/hadith.store';
import { useLanguage } from '@/src/stores/user.store';
import type { Hadith, HadithCollection } from '@/src/types';

export function HadithScreen({ navigation }: ScreenProps<'Hadith'>) {
  const { t } = useTranslation();
  const language = useLanguage();
  const today = useToday();
  const daily = useRemote(`daily:${language}`, async () => ({ date: today, hadith: await getDailyHadith(language, today) }), true);
  const collections = useRemote(`collections:${language}`, () => getCollections(language), true);

  // A new day brings a new hadith; until it arrives the last one stays.
  const [fresh, setFresh] = useState<Hadith | null>(null);
  const staleDate = daily.data && daily.data.date !== today;
  useEffect(() => {
    setFresh(null);
    if (!staleDate) return;
    let active = true;
    getDailyHadith(language, today).then((hadith) => active && setFresh(hadith), () => {});
    return () => { active = false; };
  }, [staleDate, language, today]);
  const hadith = fresh ?? daily.data?.hadith;

  return (
    <Screen>
      <Section title={t('hadith.dailyHadith')}>
        {hadith ? <HadithCard hadith={hadith} navigation={navigation} /> : (
          <StateView loading={daily.loading} message={daily.failed ? t('hadith.failedToLoad') : undefined} onRetry={daily.failed ? daily.retry : undefined} />
        )}
      </Section>
      <Section title={t('hadith.collections')} help={t('hadith.infoNote')}>
        {collections.data?.map(({ slug, count }) => (
          <LinkRow
            key={slug}
            icon="book"
            title={t(`hadith.${slug}`)}
            body={t('hadith.countLabel', { count })}
            onPress={() => (slug === 'encyclopedia' ? navigation.navigate('HadithList', { collection: slug, book: 1, count }) : navigation.navigate('HadithBooks', { collection: slug }))}
          />
        ))}
        {!collections.data ? (
          <StateView loading={collections.loading} message={collections.failed ? t('common.offline') : undefined} onRetry={collections.failed ? collections.retry : undefined} />
        ) : null}
      </Section>
      <Section title={t('hadith.explore')}>
        <LinkRow icon="search" title={t('hadith.search')} onPress={() => navigation.navigate('HadithSearch')} />
        <LinkRow icon="shuffle" title={t('hadith.random')} onPress={() => navigation.navigate('HadithRandom')} />
        <LinkRow icon="heart" title={t('support.favoritesTitle')} onPress={() => navigation.navigate('HadithFavorites')} />
        <LinkRow icon="clock" title={t('hadith.history')} onPress={() => navigation.navigate('HadithHistory')} />
      </Section>
    </Screen>
  );
}

export function HadithBooksScreen({ navigation, params }: ScreenProps<'HadithBooks'>) {
  const { t } = useTranslation();
  const language = useLanguage();
  const { collection } = params;
  const books = useRemote(`books:${language}:${collection}`, () => getBooks(language, collection), true);
  return (
    <Screen title={t(`hadith.${collection}`)} subtitle={HADITH_ARABIC[collection]} onBack={navigation.goBack}>
      {books.data?.map((book) => (
        <LinkRow
          key={book.number}
          icon="book"
          title={t('hadith.bookLabel', { number: book.number })}
          body={t('hadith.countLabel', { count: book.hadithCount })}
          onPress={() => navigation.navigate('HadithList', { collection, book: book.number, count: book.hadithCount })}
        />
      ))}
      {!books.data?.length ? (
        <StateView
          loading={books.loading}
          message={t(books.loading ? 'hadith.loadingBooks' : books.failed ? 'hadith.failedToLoad' : 'hadith.noBooksAvailable')}
          onRetry={books.failed ? books.retry : undefined}
        />
      ) : null}
    </Screen>
  );
}

export function HadithListScreen({ navigation, params }: ScreenProps<'HadithList'>) {
  const { t } = useTranslation();
  const language = useLanguage();
  const { collection, book, count } = params;
  const first = useRemote(`book:${language}:${collection}:${book}`, () => getBookPage(language, collection, book, 0));
  const [more, setMore] = useState<Hadith[]>([]);
  const [state, setState] = useState<'idle' | 'loading' | 'failed'>('idle');
  useEffect(() => { setMore([]); setState('idle'); }, [language, collection, book]);

  const items = [...(first.data ?? []), ...more];
  const loadMore = async () => {
    if (state === 'loading' || !first.data || items.length % PAGE_SIZE !== 0 || items.length >= count) return;
    setState('loading');
    try {
      const page = await getBookPage(language, collection, book, items.length);
      setMore((current) => [...current, ...page]);
      setState('idle');
    } catch {
      setState('failed');
    }
  };
  return (
    <HadithFeed
      navigation={navigation}
      title={t(`hadith.${collection}`)}
      subtitle={[collection === 'encyclopedia' ? '' : t('hadith.bookLabel', { number: book }), t('hadith.countLabel', { count })].filter(Boolean).join(' · ')}
      items={items}
      onEnd={() => state === 'idle' && void loadMore()}
      footer={
        items.length === 0 ? (
          <StateView loading={first.loading} message={t(first.loading ? 'hadith.loadingHadiths' : first.failed ? 'hadith.failedToLoad' : 'hadith.noHadithsFound')} onRetry={first.failed ? first.retry : undefined} />
        ) : state !== 'idle' ? (
          <StateView loading={state === 'loading'} message={state === 'failed' ? t('hadith.failedToLoad') : undefined} onRetry={state === 'failed' ? loadMore : undefined} />
        ) : null
      }
    />
  );
}

function HadithFeed({ navigation, title, subtitle, items, footer, header, onEnd }: {
  navigation: ScreenProps['navigation']; title: string; subtitle?: string; items: Hadith[]; footer?: React.ReactElement | null; header?: React.ReactElement; onEnd?: () => void;
}) {
  return (
    <View style={styles.flex}>
      <Header title={title} subtitle={subtitle} onBack={navigation.goBack} />
      <FlatList
        data={items}
        keyExtractor={(item) => `${item.collection}-${item.id}`}
        renderItem={({ item }) => <HadithCard hadith={item} navigation={navigation} />}
        ListHeaderComponent={header}
        ListFooterComponent={footer ?? undefined}
        onEndReached={onEnd}
        onEndReachedThreshold={1}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.list}
      />
    </View>
  );
}

export function HadithDetailScreen({ navigation, params }: ScreenProps<'HadithDetail'>) {
  const { t } = useTranslation();
  const { hadith } = params;
  const reference = useHadithReference()(hadith);
  const addToHistory = useHadithStore((state) => state.addToHistory);
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    addToHistory(hadith);
  }, [addToHistory, hadith]);

  const text = [hadith.arabic, hadith.text, `— ${reference}`].filter(Boolean).join('\n\n');
  const copy = async () => setCopied(await Clipboard.setStringAsync(text).catch(() => false));
  const share = () => {
    if (Platform.OS === 'web' && !navigator.share) void copy();
    else void Share.share({ message: `${text}\n\n${t('common.sharedVia')}` }).catch(() => {});
  };
  const extras = [['explanation', hadith.explanation], ['benefits', hadith.benefits], ['narrator', hadith.narrator]] as const;
  return (
    <Screen title={reference} subtitle={t('hadith.sahih')} onBack={navigation.goBack} right={<FavoriteButton hadith={hadith} />}>
      {hadith.title ? <Typography variant="h3">{hadith.title}</Typography> : null}
      {hadith.arabic ? <Panel><Typography variant="arabicMedium" selectable>{hadith.arabic}</Typography></Panel> : null}
      <Typography variant="bodyLarge" selectable>{hadith.text}</Typography>
      {extras.map(([key, value]) => (value ? (
        <Section key={key} title={t(`hadith.${key}`)}><Typography color="secondary">{value}</Typography></Section>
      ) : null))}
      <View style={styles.actions}>
        <Button variant="outline" icon="share" onPress={share}>{t('common.share')}</Button>
        <Button variant="outline" icon={copied ? 'check' : 'copy'} onPress={copy}>{t('common.copy')}</Button>
      </View>
    </Screen>
  );
}

export function HadithFavoritesScreen({ navigation }: ScreenProps<'HadithFavorites'>) {
  const { t } = useTranslation();
  const items = useHadithStore((state) => state.favorites);
  return <HadithFeed navigation={navigation} title={t('support.favoritesTitle')} items={items} footer={items.length ? null : <StateView message={t('support.noFavorites')} />} />;
}

export function HadithHistoryScreen({ navigation }: ScreenProps<'HadithHistory'>) {
  const { t } = useTranslation();
  const history = useHadithStore((state) => state.history);
  return <HadithFeed navigation={navigation} title={t('hadith.history')} items={history.map((item) => item.hadith)} footer={history.length ? null : <StateView message={t('support.noReadingHistory')} />} />;
}

export function HadithRandomScreen({ navigation }: ScreenProps<'HadithRandom'>) {
  const { t } = useTranslation();
  const language = useLanguage();
  const [round, setRound] = useState(() => Date.now());
  const random = useRemote(`random:${language}:${round}`, () => getRandomHadith(language));
  return (
    <Screen title={t('hadith.random')} onBack={navigation.goBack}>
      {random.data ? <HadithCard hadith={random.data} navigation={navigation} /> : (
        <StateView loading={random.loading} message={random.failed ? t('hadith.failedToLoad') : undefined} onRetry={random.failed ? random.retry : undefined} />
      )}
      {random.data ? <Button icon="shuffle" onPress={() => setRound(Date.now())}>{t('hadith.randomHadith')}</Button> : null}
    </Screen>
  );
}

export function HadithSearchScreen({ navigation }: ScreenProps<'HadithSearch'>) {
  const { t } = useTranslation();
  const language = useLanguage();
  const collections = useRemote(`collections:${language}`, () => getCollections(language), true);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<HadithCollection | undefined>();
  const [result, setResult] = useState<{ state: 'idle' | 'loading' | 'failed' | 'done'; items: Hadith[] }>({ state: 'idle', items: [] });
  const [attempt, setAttempt] = useState(0);
  const wanted = query.trim();

  useEffect(() => {
    if (wanted.length < 2) return setResult({ state: 'idle', items: [] });
    let active = true;
    setResult((current) => ({ ...current, state: 'loading' }));
    const timer = setTimeout(() => {
      searchHadiths(language, wanted, filter).then(
        (items) => active && setResult({ state: 'done', items }),
        () => active && setResult({ state: 'failed', items: [] })
      );
    }, 400);
    return () => { active = false; clearTimeout(timer); };
  }, [wanted, filter, language, attempt]);

  return (
    <HadithFeed
      navigation={navigation}
      title={t('hadith.search')}
      items={result.items}
      header={
        <View style={styles.search}>
          <SearchInput placeholder={t('support.searchHadithPlaceholder')} value={query} onChangeText={setQuery} onClear={() => setQuery('')} autoFocus />
          <Chips>
            <Chip label={t('common.all')} selected={!filter} onPress={() => setFilter(undefined)} />
            {collections.data?.map(({ slug }) => <Chip key={slug} label={t(`hadith.${slug}`)} selected={filter === slug} onPress={() => setFilter(slug)} />)}
          </Chips>
        </View>
      }
      footer={
        result.items.length ? null : result.state === 'loading' ? <StateView loading />
          : result.state === 'failed' ? <StateView message={t('hadith.failedToLoad')} onRetry={() => setAttempt(attempt + 1)} />
          : result.state === 'done' ? <StateView message={t('support.noSearchResults')} /> : null
      }
    />
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  list: { gap: 12, paddingHorizontal: 20, paddingTop: 8, paddingBottom: 40, width: '100%', maxWidth: 680, alignSelf: 'center' },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  search: { gap: 12, paddingBottom: 8 },
});
