import React, { useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import ConfettiCannon from 'react-native-confetti-cannon';
import { useReview } from '../../../src/hooks/useReview';
import { StreakBanner } from '../../../src/components/StreakBanner';
import { EmptyState } from '../../../src/components/EmptyState';
import { BACKLOG_WARNING_THRESHOLD } from '../../../src/utils/constants';

export default function ReviewQueueScreen() {
  const router = useRouter();
  const { dueQuery, statsQuery } = useReview();
  const confettiRef = useRef<ConfettiCannon | null>(null);

  const isLoading = dueQuery.isLoading || statsQuery.isLoading;
  const isError = dueQuery.isError || statsQuery.isError;

  if (isLoading) {
    return (
      <SafeAreaView style={styles.centered}>
        <ActivityIndicator size="large" color="#4f46e5" />
      </SafeAreaView>
    );
  }

  if (isError) {
    return (
      <SafeAreaView style={styles.centered}>
        <EmptyState
          title="Something went wrong"
          message="Could not load your review queue. Please try again."
          icon={'\u{26A0}\uFE0F'}
        />
      </SafeAreaView>
    );
  }

  const dueWords = dueQuery.data ?? [];
  const stats = statsQuery.data;
  const dueCount = dueWords.length;
  const streak = stats?.streak ?? 0;
  const totalReviewed = stats?.totalReviewed ?? 0;
  const mastered = stats?.mastered ?? 0;
  const masteryPercent =
    totalReviewed > 0 ? Math.round((mastered / totalReviewed) * 100) : 0;

  // All caught up
  if (dueCount === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.header}>Review</Text>
        <StreakBanner streak={streak} />
        <EmptyState
          title="All caught up!"
          message="No words due for review. Come back later or learn some new words."
          icon={'\u{1F389}'}
        />
        <ConfettiCannon
          ref={confettiRef}
          count={80}
          origin={{ x: -10, y: 0 }}
          autoStart
          fadeOut
          fallSpeed={3000}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.header}>Review</Text>

      <StreakBanner streak={streak} />

      {/* Backlog warning */}
      {dueCount > BACKLOG_WARNING_THRESHOLD ? (
        <View style={styles.warningBanner}>
          <Text style={styles.warningText}>
            You have {dueCount} words due. Consider reviewing daily!
          </Text>
        </View>
      ) : null}

      {/* Stats row */}
      <View style={styles.statsRow}>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{dueCount}</Text>
          <Text style={styles.statLabel}>Due</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{masteryPercent}%</Text>
          <Text style={styles.statLabel}>Mastery</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{mastered}</Text>
          <Text style={styles.statLabel}>Mastered</Text>
        </View>
      </View>

      {/* Start session button */}
      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={[styles.startButton, dueCount === 0 && styles.startButtonDisabled]}
          onPress={() => router.push('/(tabs)/review/session')}
          disabled={dueCount === 0}
          activeOpacity={0.8}
        >
          <Text style={styles.startButtonText}>Start Session</Text>
        </TouchableOpacity>
      </View>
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
  header: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1a1a1a',
    marginTop: 8,
    marginBottom: 4,
  },
  warningBanner: {
    backgroundColor: '#fef3c7',
    borderRadius: 12,
    padding: 14,
    marginVertical: 12,
    borderWidth: 1,
    borderColor: '#fbbf24',
  },
  warningText: {
    fontSize: 14,
    color: '#92400e',
    textAlign: 'center',
    fontWeight: '500',
  },
  statsRow: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginTop: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
    alignItems: 'center',
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: '700',
    color: '#4f46e5',
  },
  statLabel: {
    fontSize: 13,
    color: '#888',
    marginTop: 4,
  },
  statDivider: {
    width: 1,
    height: 36,
    backgroundColor: '#e5e7eb',
  },
  buttonContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingBottom: 32,
  },
  startButton: {
    backgroundColor: '#4f46e5',
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: 'center',
  },
  startButtonDisabled: {
    backgroundColor: '#c7d2fe',
  },
  startButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
  },
});
