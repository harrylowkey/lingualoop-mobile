import type { ReviewStats } from '../types/models';

export function getStreakText(streak: number): string {
  if (streak === 0) return 'Start your streak!';
  if (streak === 1) return '1 day streak';
  return `${streak} day streak`;
}

export interface WeeklyData {
  day: string; // 'Mon', 'Tue', etc.
  count: number;
}

export function getWeeklyData(weeklyStats?: number[]): WeeklyData[] {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const stats = weeklyStats ?? [0, 0, 0, 0, 0, 0, 0];
  return days.map((day, i) => ({ day, count: stats[i] ?? 0 }));
}

export function getMasteryPercentage(stats: ReviewStats): number {
  if (stats.totalReviewed === 0) return 0;
  return Math.round((stats.mastered / stats.totalReviewed) * 100);
}
