import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import {
  PanGestureHandler,
  PanGestureHandlerGestureEvent,
} from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  useAnimatedGestureHandler,
  withTiming,
  withSpring,
  interpolate,
  runOnJS,
} from 'react-native-reanimated';
import type { UserWord } from '../types/models';
import { ContentTypeBadge } from './ContentTypeBadge';
import { RegisterBadge } from './RegisterBadge';
import { ToneBadge } from './ToneBadge';
import { FLIP_DURATION_MS } from '../utils/constants';

const SWIPE_UP_THRESHOLD = -100;
const { height: SCREEN_HEIGHT } = Dimensions.get('window');

interface ReviewCardProps {
  word: UserWord;
  onRate: (rating: 'easy' | 'hard') => void;
  onSkip: () => void;
}

export function ReviewCard({ word, onRate, onSkip }: ReviewCardProps) {
  const flip = useSharedValue(0);
  const translateY = useSharedValue(0);
  const [isFlipped, setIsFlipped] = useState(false);

  const handleFlip = useCallback(() => {
    if (isFlipped) return;
    flip.value = withTiming(1, { duration: FLIP_DURATION_MS });
    setIsFlipped(true);
  }, [isFlipped, flip]);

  const handleSkipJS = useCallback(() => {
    onSkip();
  }, [onSkip]);

  const gestureHandler = useAnimatedGestureHandler<
    PanGestureHandlerGestureEvent,
    { startY: number }
  >({
    onStart: (_, ctx) => {
      ctx.startY = translateY.value;
    },
    onActive: (event) => {
      if (event.translationY < 0) {
        translateY.value = event.translationY;
      }
    },
    onEnd: () => {
      if (translateY.value < SWIPE_UP_THRESHOLD) {
        translateY.value = withSpring(-SCREEN_HEIGHT);
        runOnJS(handleSkipJS)();
      } else {
        translateY.value = withSpring(0);
      }
    },
  });

  const containerStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  const frontStyle = useAnimatedStyle(() => {
    const rotateY = interpolate(flip.value, [0, 1], [0, 180]);
    return {
      transform: [{ perspective: 1200 }, { rotateY: `${rotateY}deg` }],
      backfaceVisibility: 'hidden' as const,
      opacity: flip.value < 0.5 ? 1 : 0,
    };
  });

  const backStyle = useAnimatedStyle(() => {
    const rotateY = interpolate(flip.value, [0, 1], [180, 360]);
    return {
      transform: [{ perspective: 1200 }, { rotateY: `${rotateY}deg` }],
      backfaceVisibility: 'hidden' as const,
      opacity: flip.value >= 0.5 ? 1 : 0,
    };
  });

  const exampleSentence =
    word.enrichment?.examples?.casual ??
    word.enrichment?.examples?.formal ??
    null;

  return (
    <PanGestureHandler onGestureEvent={gestureHandler}>
      <Animated.View style={containerStyle}>
        <TouchableOpacity
          activeOpacity={1}
          onPress={handleFlip}
          style={styles.touchable}
        >
          <View style={styles.cardContainer}>
            {/* Front Face */}
            <Animated.View style={[styles.card, styles.face, frontStyle]}>
              <Text style={styles.wordText}>{word.word}</Text>
              <Text style={styles.sentence} numberOfLines={3}>
                {word.sourceSentence}
              </Text>
              <View style={styles.badgeRow}>
                <ContentTypeBadge type={word.inputMethod === 'feed' ? 'lyrics' : 'quote'} />
              </View>
              <Text style={styles.tapHint}>Tap to reveal</Text>
            </Animated.View>

            {/* Back Face */}
            <Animated.View style={[styles.card, styles.face, styles.backFace, backStyle]}>
              <Text style={styles.translationText}>{word.translation}</Text>

              <View style={styles.badgeRow}>
                {word.enrichment?.register ? (
                  <RegisterBadge register={word.enrichment.register} />
                ) : null}
                {word.enrichment?.tone ? (
                  <ToneBadge tone={word.enrichment.tone} />
                ) : null}
              </View>

              {exampleSentence ? (
                <Text style={styles.exampleSentence} numberOfLines={2}>
                  {exampleSentence}
                </Text>
              ) : null}

              <View style={styles.buttonRow}>
                <TouchableOpacity
                  style={[styles.rateButton, styles.hardButton]}
                  onPress={() => onRate('hard')}
                >
                  <Text style={styles.hardButtonText}>Hard</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.rateButton, styles.easyButton]}
                  onPress={() => onRate('easy')}
                >
                  <Text style={styles.easyButtonText}>Easy</Text>
                </TouchableOpacity>
              </View>
            </Animated.View>
          </View>
        </TouchableOpacity>
      </Animated.View>
    </PanGestureHandler>
  );
}

const styles = StyleSheet.create({
  touchable: {
    alignItems: 'center',
  },
  cardContainer: {
    width: '100%',
    minHeight: 340,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 6,
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 340,
  },
  face: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
  backFace: {
    justifyContent: 'space-between',
  },
  wordText: {
    fontSize: 32,
    fontWeight: '700',
    color: '#1a1a1a',
    textAlign: 'center',
    marginBottom: 16,
  },
  sentence: {
    fontSize: 15,
    lineHeight: 22,
    color: '#555',
    textAlign: 'center',
    marginBottom: 16,
  },
  badgeRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  tapHint: {
    fontSize: 13,
    color: '#aaa',
    marginTop: 8,
  },
  translationText: {
    fontSize: 28,
    fontWeight: '700',
    color: '#4f46e5',
    textAlign: 'center',
    marginBottom: 16,
  },
  exampleSentence: {
    fontSize: 14,
    lineHeight: 20,
    color: '#666',
    textAlign: 'center',
    fontStyle: 'italic',
    marginBottom: 16,
    paddingHorizontal: 8,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 16,
    marginTop: 8,
  },
  rateButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
  },
  easyButton: {
    backgroundColor: '#16a34a',
  },
  hardButton: {
    backgroundColor: '#dc2626',
  },
  easyButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  hardButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
});
