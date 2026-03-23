import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import type { ContentType } from '../types/models';

const EMOJI_MAP: Record<ContentType, string> = {
  lyrics: '\u{1F3B5}',
  poem: '\u{1F4DC}',
  quote: '\u{1F4AC}',
  proverb: '\u{1F9D9}',
  book: '\u{1F4D6}',
  news: '\u{1F4F0}',
  dialogue: '\u{1F5E3}\uFE0F',
  idiom: '\u{1F52E}',
  slang: '\u{1F919}',
  academic: '\u{1F393}',
};

const LABEL_MAP: Record<ContentType, string> = {
  lyrics: 'Lyrics',
  poem: 'Poetry',
  quote: 'Quote',
  proverb: 'Proverb',
  book: 'Book',
  news: 'News',
  dialogue: 'Dialogue',
  idiom: 'Idiom',
  slang: 'Slang',
  academic: 'Academic',
};

interface Props {
  type: ContentType;
}

export function ContentTypeBadge({ type }: Props) {
  return (
    <View style={styles.badge}>
      <Text style={styles.text}>
        {EMOJI_MAP[type]} {LABEL_MAP[type]}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    backgroundColor: '#f0f0f0',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
    alignSelf: 'flex-start',
  },
  text: {
    fontSize: 12,
    color: '#333',
  },
});
