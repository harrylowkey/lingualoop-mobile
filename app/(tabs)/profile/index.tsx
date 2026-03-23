import React, { useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  ActivityIndicator,
  Pressable,
} from 'react-native';
import { useRouter } from 'expo-router';
import Svg, { Rect, Text as SvgText } from 'react-native-svg';
import { captureRef } from 'react-native-view-shot';
import { shareAsync } from 'expo-sharing';

import { useReview } from '../../../src/hooks/useReview';
import { useWords } from '../../../src/hooks/useWords';
import { StreakBanner } from '../../../src/components/StreakBanner';
import { getWeeklyData, getMasteryPercentage } from '../../../src/utils/streak';

const BAR_WIDTH = 28;
const BAR_GAP = 12;
const CHART_HEIGHT = 160;
const CHART_PADDING_TOP = 20;
const CHART_PADDING_BOTTOM = 24;
const BAR_MAX_HEIGHT = CHART_HEIGHT - CHART_PADDING_TOP - CHART_PADDING_BOTTOM;
const INDIGO = '#4F46E5';
const GRAY_BAR = '#E5E7EB';

export default function ProfileScreen() {
  const router = useRouter();
  const { statsQuery } = useReview();
  const { wordsQuery } = useWords();
  const streakRef = useRef<View>(null);

  const stats = statsQuery.data;
  const totalSaved = wordsQuery.data?.length ?? 0;

  if (statsQuery.isLoading || wordsQuery.isLoading) {
    return (
      <SafeAreaView style={styles.center}>
        <ActivityIndicator size="large" color={INDIGO} />
      </SafeAreaView>
    );
  }

  if (statsQuery.isError || wordsQuery.isError) {
    const message =
      statsQuery.error?.message ??
      wordsQuery.error?.message ??
      'Something went wrong';
    return (
      <SafeAreaView style={styles.center}>
        <Text style={styles.errorText}>{message}</Text>
      </SafeAreaView>
    );
  }

  const streak = stats?.streak ?? 0;
  const mastered = stats?.mastered ?? 0;
  const dueToday = stats?.due ?? 0;
  const masteryPct = stats ? getMasteryPercentage(stats) : 0;

  const weeklyData = getWeeklyData();
  const maxCount = Math.max(...weeklyData.map((d) => d.count), 1);

  const chartWidth =
    weeklyData.length * BAR_WIDTH + (weeklyData.length - 1) * BAR_GAP;

  async function handleShareStreak(): Promise<void> {
    if (!streakRef.current) return;
    try {
      const uri = await captureRef(streakRef, { format: 'png', quality: 1 });
      await shareAsync(uri);
    } catch {
      // Sharing cancelled or unavailable — no action needed
    }
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Streak Banner */}
        <View ref={streakRef} collapsable={false} style={styles.streakWrapper}>
          <StreakBanner streak={streak} />
        </View>

        {/* Weekly Bar Chart */}
        <View style={styles.chartContainer}>
          <Text style={styles.sectionTitle}>This Week</Text>
          <Svg
            width={chartWidth}
            height={CHART_HEIGHT}
            style={styles.chart}
          >
            {weeklyData.map((item, index) => {
              const barHeight =
                item.count > 0
                  ? (item.count / maxCount) * BAR_MAX_HEIGHT
                  : 4;
              const x = index * (BAR_WIDTH + BAR_GAP);
              const y =
                CHART_PADDING_TOP + BAR_MAX_HEIGHT - barHeight;
              const fill = item.count > 0 ? INDIGO : GRAY_BAR;

              return (
                <React.Fragment key={item.day}>
                  <Rect
                    x={x}
                    y={y}
                    width={BAR_WIDTH}
                    height={barHeight}
                    rx={4}
                    fill={fill}
                  />
                  <SvgText
                    x={x + BAR_WIDTH / 2}
                    y={CHART_HEIGHT - 4}
                    fontSize={11}
                    fill="#6B7280"
                    textAnchor="middle"
                  >
                    {item.day}
                  </SvgText>
                </React.Fragment>
              );
            })}
          </Svg>
        </View>

        {/* Stats Tiles */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{totalSaved}</Text>
            <Text style={styles.statLabel}>Total Saved</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>
              {mastered}
              <Text style={styles.statPct}> ({masteryPct}%)</Text>
            </Text>
            <Text style={styles.statLabel}>Mastered</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{dueToday}</Text>
            <Text style={styles.statLabel}>Due Today</Text>
          </View>
        </View>

        {/* Actions */}
        <Pressable style={styles.shareButton} onPress={handleShareStreak}>
          <Text style={styles.shareButtonText}>Share Streak</Text>
        </Pressable>

        <Pressable
          style={styles.settingsButton}
          onPress={() => router.push('/(tabs)/profile/settings')}
        >
          <Text style={styles.settingsButtonText}>Settings</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  errorText: {
    fontSize: 16,
    color: '#DC2626',
    textAlign: 'center',
    paddingHorizontal: 24,
  },
  streakWrapper: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 12,
  },
  chartContainer: {
    alignItems: 'center',
    marginTop: 16,
    marginBottom: 24,
  },
  chart: {
    alignSelf: 'center',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 8,
    alignItems: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  statValue: {
    fontSize: 22,
    fontWeight: '700',
    color: INDIGO,
  },
  statPct: {
    fontSize: 13,
    fontWeight: '400',
    color: '#6B7280',
  },
  statLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
  },
  shareButton: {
    backgroundColor: INDIGO,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginBottom: 12,
  },
  shareButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  settingsButton: {
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  settingsButtonText: {
    color: '#374151',
    fontSize: 16,
    fontWeight: '600',
  },
});
