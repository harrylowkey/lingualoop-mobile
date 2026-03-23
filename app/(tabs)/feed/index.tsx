import React, { useState, useCallback, useMemo } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  Alert,
  RefreshControl,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useFeed } from '../../../src/hooks/useFeed';
import { useWords } from '../../../src/hooks/useWords';
import { useSettingsStore } from '../../../src/store/settings.store';
import { WordCard } from '../../../src/components/WordCard';
import { EmptyState } from '../../../src/components/EmptyState';
import { SKIP_REAPPEAR_AFTER } from '../../../src/utils/constants';
import type { ContentSnippet } from '../../../src/types/models';
import type { SaveWordBody } from '../../../src/api/words';

export default function FeedScreen() {
  const router = useRouter();
  const { data: feedData, isLoading, isError, error, refetch } = useFeed();
  const { saveMutation } = useWords();
  const { saveMode } = useSettingsStore();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [skippedIds, setSkippedIds] = useState<string[]>([]);
  const [skipCounter, setSkipCounter] = useState(0);
  const [reinsertedSnippets, setReinsertedSnippets] = useState<ContentSnippet[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const cardQueue = useMemo(() => {
    const feedCards = feedData ?? [];
    return [...feedCards, ...reinsertedSnippets];
  }, [feedData, reinsertedSnippets]);

  const currentCard = cardQueue[currentIndex] as ContentSnippet | undefined;

  const advanceCard = useCallback(() => {
    setCurrentIndex((prev) => prev + 1);
  }, []);

  const buildSaveBody = useCallback(
    (snippet: ContentSnippet): SaveWordBody => ({
      word: snippet.word,
      translation: snippet.translation,
      sourceLang: snippet.sourceLang,
      targetLang: snippet.targetLang,
      sourceSentence: snippet.sentence,
      sourceUrl: snippet.sourceUrl,
      inputMethod: 'feed',
    }),
    [],
  );

  const handleSave = useCallback(
    (snippet: ContentSnippet) => {
      if (saveMode === 'ask') {
        Alert.alert(
          'Save Word',
          `Save "${snippet.word}" to your library?`,
          [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Save',
              onPress: () => {
                saveMutation.mutate(buildSaveBody(snippet));
                advanceCard();
              },
            },
          ],
        );
        return;
      }

      saveMutation.mutate(buildSaveBody(snippet));
      advanceCard();
    },
    [saveMode, saveMutation, buildSaveBody, advanceCard],
  );

  const handleSkip = useCallback(
    (snippet: ContentSnippet) => {
      setSkippedIds((prev) => [...prev, snippet.id]);
      const nextCounter = skipCounter + 1;
      setSkipCounter(nextCounter);

      if (
        nextCounter % SKIP_REAPPEAR_AFTER === 0 &&
        skippedIds.length > 0
      ) {
        const oldestSkippedId = skippedIds[0];
        const oldestSnippet = feedData?.find((s) => s.id === oldestSkippedId);

        if (oldestSnippet) {
          setReinsertedSnippets((prev) => [...prev, oldestSnippet]);
          setSkippedIds((prev) => prev.slice(1));
        }
      }

      advanceCard();
    },
    [skipCounter, skippedIds, feedData, advanceCard],
  );

  const handleTapWord = useCallback(
    (snippet: ContentSnippet) => {
      router.push(`/(tabs)/feed/${snippet.id}`);
    },
    [router],
  );

  const handleBookmark = useCallback(
    (snippet: ContentSnippet) => {
      saveMutation.mutate(buildSaveBody(snippet));
      advanceCard();
    },
    [saveMutation, buildSaveBody, advanceCard],
  );

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setCurrentIndex(0);
    setSkippedIds([]);
    setSkipCounter(0);
    setReinsertedSnippets([]);
    setRefreshing(false);
  }, [refetch]);

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centered}>
          <ActivityIndicator size="large" color="#4f46e5" />
        </View>
      </SafeAreaView>
    );
  }

  if (isError) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centered}>
          <Text style={styles.errorText}>
            {error?.message ?? 'Something went wrong'}
          </Text>
          <TouchableOpacity style={styles.retryButton} onPress={() => refetch()}>
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  if (!currentCard) {
    return (
      <SafeAreaView style={styles.container}>
        <ScrollView
          contentContainerStyle={styles.centered}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor="#4f46e5"
            />
          }
        >
          <EmptyState
            icon={'\u{2728}'}
            title="All caught up!"
            message="You've seen all your cards for now. Pull down to refresh or check back later."
          />
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.cardContainer}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor="#4f46e5"
          />
        }
        scrollEnabled={false}
      >
        <WordCard
          snippet={currentCard}
          onSave={handleSave}
          onSkip={handleSkip}
          onTapWord={handleTapWord}
          onBookmark={handleBookmark}
          saveMode={saveMode}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f8f8',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  cardContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  errorText: {
    fontSize: 16,
    color: '#dc2626',
    textAlign: 'center',
    marginBottom: 16,
  },
  retryButton: {
    backgroundColor: '#4f46e5',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
});
