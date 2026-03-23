import React, { useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import {
  PanGestureHandler,
  PanGestureHandlerGestureEvent,
} from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedGestureHandler,
  useAnimatedStyle,
  withSpring,
  runOnJS,
} from 'react-native-reanimated';
import type { ContentSnippet } from '../types/models';
import { ContentTypeBadge } from './ContentTypeBadge';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const SWIPE_THRESHOLD = 120;

interface WordCardProps {
  snippet: ContentSnippet;
  onSave: (snippet: ContentSnippet) => void;
  onSkip: (snippet: ContentSnippet) => void;
  onTapWord: (snippet: ContentSnippet) => void;
  onBookmark: (snippet: ContentSnippet) => void;
  saveMode: 'auto' | 'ask' | 'off';
}

function HighlightedSentence({
  sentence,
  word,
}: {
  sentence: string;
  word: string;
}) {
  const lowerSentence = sentence.toLowerCase();
  const lowerWord = word.toLowerCase();
  const index = lowerSentence.indexOf(lowerWord);

  if (index === -1) {
    return <Text style={styles.sentence}>{sentence}</Text>;
  }

  const before = sentence.slice(0, index);
  const match = sentence.slice(index, index + word.length);
  const after = sentence.slice(index + word.length);

  return (
    <Text style={styles.sentence}>
      {before}
      <Text style={styles.highlightedWord}>{match}</Text>
      {after}
    </Text>
  );
}

export function WordCard({
  snippet,
  onSave,
  onSkip,
  onTapWord,
  onBookmark,
  saveMode,
}: WordCardProps) {
  const translateX = useSharedValue(0);

  const handleSave = useCallback(() => {
    onSave(snippet);
  }, [onSave, snippet]);

  const handleSkip = useCallback(() => {
    onSkip(snippet);
  }, [onSkip, snippet]);

  const gestureHandler = useAnimatedGestureHandler<
    PanGestureHandlerGestureEvent,
    { startX: number }
  >({
    onStart: (_, ctx) => {
      ctx.startX = translateX.value;
    },
    onActive: (event, _ctx) => {
      translateX.value = event.translationX;
    },
    onEnd: () => {
      if (translateX.value > SWIPE_THRESHOLD && saveMode !== 'off') {
        translateX.value = withSpring(SCREEN_WIDTH);
        runOnJS(handleSave)();
      } else if (translateX.value < -SWIPE_THRESHOLD) {
        translateX.value = withSpring(-SCREEN_WIDTH);
        runOnJS(handleSkip)();
      } else {
        translateX.value = withSpring(0);
      }
    },
  });

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { rotate: `${translateX.value * 0.05}deg` },
    ],
  }));

  return (
    <PanGestureHandler onGestureEvent={gestureHandler}>
      <Animated.View style={[styles.card, animatedStyle]}>
        <View style={styles.header}>
          <ContentTypeBadge type={snippet.contentType} />
          <TouchableOpacity
            onPress={() => onBookmark(snippet)}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Text style={styles.bookmarkIcon}>{'\u{1F516}'}</Text>
          </TouchableOpacity>
        </View>

        <HighlightedSentence sentence={snippet.sentence} word={snippet.word} />

        <Text style={styles.translation}>{snippet.translation}</Text>

        <TouchableOpacity
          style={styles.wordButton}
          onPress={() => onTapWord(snippet)}
          activeOpacity={0.7}
        >
          <Text style={styles.wordText}>{snippet.word}</Text>
        </TouchableOpacity>
      </Animated.View>
    </PanGestureHandler>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    margin: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  bookmarkIcon: {
    fontSize: 22,
  },
  sentence: {
    fontSize: 16,
    lineHeight: 24,
    color: '#333',
    marginBottom: 8,
  },
  highlightedWord: {
    fontWeight: '700',
    color: '#4f46e5',
  },
  translation: {
    fontSize: 14,
    color: '#888',
    marginBottom: 16,
  },
  wordButton: {
    alignSelf: 'center',
    backgroundColor: '#eef2ff',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 12,
  },
  wordText: {
    fontSize: 22,
    fontWeight: '700',
    color: '#4f46e5',
  },
});
