import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useReview } from '../../../src/hooks/useReview';
import { ReviewCard } from '../../../src/components/ReviewCard';
import { StreakBanner } from '../../../src/components/StreakBanner';
import { EmptyState } from '../../../src/components/EmptyState';
import { registerForPushNotifications } from '../../../src/utils/notifications';

interface SessionResults {
  easy: number;
  hard: number;
  skipped: number;
}

export default function ReviewSessionScreen() {
  const router = useRouter();
  const { dueQuery, statsQuery, submitMutation } = useReview();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [results, setResults] = useState<SessionResults>({
    easy: 0,
    hard: 0,
    skipped: 0,
  });
  const [isComplete, setIsComplete] = useState(false);

  // Refetch due queue on mount to get a fresh session
  useEffect(() => {
    void dueQuery.refetch();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Prompt for push notifications after first completed session
  useEffect(() => {
    if (isComplete) {
      void registerForPushNotifications();
    }
  }, [isComplete]);

  const dueWords = dueQuery.data ?? [];
  const totalCards = dueWords.length;

  const advanceToNext = useCallback(() => {
    if (currentIndex + 1 >= totalCards) {
      setIsComplete(true);
      void statsQuery.refetch();
    } else {
      setCurrentIndex((prev) => prev + 1);
    }
  }, [currentIndex, totalCards, statsQuery]);

  const handleRate = useCallback(
    (rating: 'easy' | 'hard') => {
      const currentWord = dueWords[currentIndex];
      if (!currentWord) return;

      submitMutation.mutate({ wordId: currentWord.id, rating });

      setResults((prev) => ({
        ...prev,
        [rating]: prev[rating] + 1,
      }));

      advanceToNext();
    },
    [dueWords, currentIndex, submitMutation, advanceToNext],
  );

  const handleSkip = useCallback(() => {
    setResults((prev) => ({
      ...prev,
      skipped: prev.skipped + 1,
    }));

    advanceToNext();
  }, [advanceToNext]);

  // Loading state
  if (dueQuery.isLoading) {
    return (
      <SafeAreaView style={styles.centered}>
        <ActivityIndicator size="large" color="#4f46e5" />
      </SafeAreaView>
    );
  }

  // Error state
  if (dueQuery.isError) {
    return (
      <SafeAreaView style={styles.centered}>
        <EmptyState
          title="Something went wrong"
          message="Could not load review cards. Please try again."
          icon={'\u{26A0}\uFE0F'}
        />
      </SafeAreaView>
    );
  }

  // No words due
  if (totalCards === 0) {
    return (
      <SafeAreaView style={styles.centered}>
        <EmptyState
          title="No words to review"
          message="Your review queue is empty. Add some words first!"
          icon={'\u{1F4DA}'}
        />
      </SafeAreaView>
    );
  }

  // Session complete
  if (isComplete) {
    const streak = statsQuery.data?.streak ?? 0;
    const totalAnswered = results.easy + results.hard + results.skipped;

    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.completionContainer}>
          <Text style={styles.completionTitle}>Session Complete!</Text>

          <StreakBanner streak={streak} />

          <View style={styles.resultsCard}>
            <View style={styles.resultRow}>
              <View style={[styles.resultDot, { backgroundColor: '#16a34a' }]} />
              <Text style={styles.resultLabel}>Easy</Text>
              <Text style={styles.resultValue}>{results.easy}</Text>
            </View>
            <View style={styles.resultRow}>
              <View style={[styles.resultDot, { backgroundColor: '#dc2626' }]} />
              <Text style={styles.resultLabel}>Hard</Text>
              <Text style={styles.resultValue}>{results.hard}</Text>
            </View>
            <View style={styles.resultRow}>
              <View style={[styles.resultDot, { backgroundColor: '#9ca3af' }]} />
              <Text style={styles.resultLabel}>Skipped</Text>
              <Text style={styles.resultValue}>{results.skipped}</Text>
            </View>
            <View style={styles.resultDivider} />
            <View style={styles.resultRow}>
              <Text style={styles.resultTotalLabel}>Total</Text>
              <Text style={styles.resultTotalValue}>{totalAnswered}</Text>
            </View>
          </View>

          <TouchableOpacity
            style={styles.doneButton}
            onPress={() => router.back()}
            activeOpacity={0.8}
          >
            <Text style={styles.doneButtonText}>Done</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // Active session
  const currentWord = dueWords[currentIndex];
  const progress = totalCards > 0 ? (currentIndex / totalCards) : 0;

  return (
    <SafeAreaView style={styles.container}>
      {/* Progress bar */}
      <View style={styles.progressContainer}>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
        </View>
        <Text style={styles.progressText}>
          {currentIndex + 1} / {totalCards}
        </Text>
      </View>

      {/* Card */}
      <View style={styles.cardWrapper}>
        {currentWord ? (
          <ReviewCard
            word={currentWord}
            onRate={handleRate}
            onSkip={handleSkip}
          />
        ) : null}
      </View>

      {/* Swipe hint */}
      <Text style={styles.swipeHint}>Swipe up to skip</Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
    paddingHorizontal: 20,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f9fafb',
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 12,
    marginBottom: 8,
  },
  progressTrack: {
    flex: 1,
    height: 6,
    backgroundColor: '#e5e7eb',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#4f46e5',
    borderRadius: 3,
  },
  progressText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6b7280',
    minWidth: 50,
    textAlign: 'right',
  },
  cardWrapper: {
    flex: 1,
    justifyContent: 'center',
    paddingVertical: 16,
  },
  swipeHint: {
    fontSize: 13,
    color: '#aaa',
    textAlign: 'center',
    paddingBottom: 24,
  },
  completionContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  completionTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 8,
  },
  resultsCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    width: '100%',
    marginTop: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  resultRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  resultDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 12,
  },
  resultLabel: {
    flex: 1,
    fontSize: 16,
    color: '#555',
  },
  resultValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1a1a1a',
  },
  resultDivider: {
    height: 1,
    backgroundColor: '#e5e7eb',
    marginVertical: 8,
  },
  resultTotalLabel: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: '#1a1a1a',
  },
  resultTotalValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#4f46e5',
  },
  doneButton: {
    backgroundColor: '#4f46e5',
    borderRadius: 16,
    paddingVertical: 18,
    paddingHorizontal: 48,
    marginTop: 32,
    alignItems: 'center',
    width: '100%',
  },
  doneButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
  },
});
