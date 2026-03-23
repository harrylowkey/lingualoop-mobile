import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  Easing,
} from 'react-native-reanimated';

interface StreakBannerProps {
  streak: number;
}

export function StreakBanner({ streak }: StreakBannerProps) {
  const scale = useSharedValue(1);

  useEffect(() => {
    scale.value = withRepeat(
      withTiming(1.2, { duration: 800, easing: Easing.inOut(Easing.ease) }),
      -1,
      true,
    );
  }, [scale]);

  const flameStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const label = streak === 1 ? 'day streak' : 'days streak';

  return (
    <View style={styles.container}>
      <Animated.Text style={[styles.flame, flameStyle]}>
        {'\u{1F525}'}
      </Animated.Text>
      <Text style={styles.count}>
        {streak} {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    gap: 8,
  },
  flame: {
    fontSize: 32,
  },
  count: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1a1a1a',
  },
});
