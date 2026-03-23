import React, { useState, useMemo, useCallback } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { useRouter } from 'expo-router';
import { useWords } from '../../../src/hooks/useWords';
import { EmptyState } from '../../../src/components/EmptyState';
import { isDueToday, isMastered, formatRelativeDate } from '../../../src/utils/format';
import type { UserWord } from '../../../src/types/models';

type Filter = 'all' | 'due' | 'mastered';
type SortKey = 'newest' | 'oldest' | 'az';

const SORT_LABELS: Record<SortKey, string> = {
  newest: 'Newest',
  oldest: 'Oldest',
  az: 'A-Z',
};

const SORT_CYCLE: SortKey[] = ['newest', 'oldest', 'az'];

export default function LibraryScreen() {
  const router = useRouter();
  const { wordsQuery, deleteMutation } = useWords();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [sortKey, setSortKey] = useState<SortKey>('newest');

  const cycleSort = useCallback(() => {
    setSortKey((prev) => {
      const idx = SORT_CYCLE.indexOf(prev);
      return SORT_CYCLE[(idx + 1) % SORT_CYCLE.length];
    });
  }, []);

  const filteredWords = useMemo(() => {
    const words = wordsQuery.data ?? [];
    const searchLower = search.toLowerCase();

    const filtered = words.filter((w) => {
      // Search filter
      if (
        searchLower.length > 0 &&
        !w.word.toLowerCase().includes(searchLower) &&
        !w.translation.toLowerCase().includes(searchLower)
      ) {
        return false;
      }

      // Status filter
      if (filter === 'due') return isDueToday(w.nextReviewAt);
      if (filter === 'mastered') return isMastered(w.interval);
      return true;
    });

    // Sort
    const sorted = [...filtered];
    switch (sortKey) {
      case 'newest':
        sorted.sort(
          (a, b) => new Date(b.savedAt).getTime() - new Date(a.savedAt).getTime(),
        );
        break;
      case 'oldest':
        sorted.sort(
          (a, b) => new Date(a.savedAt).getTime() - new Date(b.savedAt).getTime(),
        );
        break;
      case 'az':
        sorted.sort((a, b) => a.word.localeCompare(b.word));
        break;
    }

    return sorted;
  }, [wordsQuery.data, search, filter, sortKey]);

  const handleDelete = useCallback(
    (word: UserWord) => {
      Alert.alert('Delete this word?', `"${word.word}" will be removed from your library.`, [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => deleteMutation.mutate(word.id),
        },
      ]);
    },
    [deleteMutation],
  );

  const handlePress = useCallback(
    (word: UserWord) => {
      router.push(`/(tabs)/library/${word.id}`);
    },
    [router],
  );

  const handleAdd = useCallback(() => {
    router.push('/(tabs)/library/add');
  }, [router]);

  const renderItem = useCallback(
    ({ item }: { item: UserWord }) => {
      const reviewLabel = item.nextReviewAt
        ? isDueToday(item.nextReviewAt)
          ? 'Due today'
          : `Next: ${formatRelativeDate(item.nextReviewAt)}`
        : 'Not scheduled';

      return (
        <TouchableOpacity
          style={styles.wordItem}
          onPress={() => handlePress(item)}
          onLongPress={() => handleDelete(item)}
          activeOpacity={0.7}
        >
          <View style={styles.wordItemLeft}>
            <Text style={styles.wordText}>{item.word}</Text>
            <Text style={styles.translationText}>{item.translation}</Text>
          </View>
          <View style={styles.wordItemRight}>
            <Text style={styles.reviewText}>{reviewLabel}</Text>
            {isMastered(item.interval) && (
              <View style={styles.masteredBadge}>
                <Text style={styles.masteredText}>Mastered</Text>
              </View>
            )}
          </View>
        </TouchableOpacity>
      );
    },
    [handlePress, handleDelete],
  );

  if (wordsQuery.isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centered}>
          <ActivityIndicator size="large" color="#4f46e5" />
        </View>
      </SafeAreaView>
    );
  }

  if (wordsQuery.isError) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centered}>
          <Text style={styles.errorText}>
            {wordsQuery.error?.message ?? 'Failed to load words'}
          </Text>
          <TouchableOpacity
            style={styles.retryButton}
            onPress={() => wordsQuery.refetch()}
          >
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Library</Text>
        <TouchableOpacity onPress={handleAdd} style={styles.addButton}>
          <Text style={styles.addButtonText}>+</Text>
        </TouchableOpacity>
      </View>

      {/* Search */}
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search words..."
          placeholderTextColor="#94a3b8"
          value={search}
          onChangeText={setSearch}
          autoCapitalize="none"
          autoCorrect={false}
        />
      </View>

      {/* Filter chips + sort */}
      <View style={styles.filtersRow}>
        <View style={styles.chipGroup}>
          {(['all', 'due', 'mastered'] as const).map((f) => (
            <TouchableOpacity
              key={f}
              style={[styles.chip, filter === f && styles.chipActive]}
              onPress={() => setFilter(f)}
            >
              <Text style={[styles.chipLabel, filter === f && styles.chipLabelActive]}>
                {f === 'all' ? 'All' : f === 'due' ? 'Due Today' : 'Mastered'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        <TouchableOpacity onPress={cycleSort} style={styles.sortButton}>
          <Text style={styles.sortLabel}>{SORT_LABELS[sortKey]}</Text>
        </TouchableOpacity>
      </View>

      {/* List */}
      {filteredWords.length === 0 ? (
        <EmptyState
          title="No words yet"
          message={
            search.length > 0
              ? 'No words match your search.'
              : filter !== 'all'
                ? 'No words match this filter.'
                : 'Save words from the feed or add them manually.'
          }
          icon="📚"
        />
      ) : (
        <FlashList
          data={filteredWords}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          estimatedItemSize={72}
          contentContainerStyle={styles.listContent}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 8,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1e293b',
  },
  addButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#4f46e5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  addButtonText: {
    fontSize: 22,
    fontWeight: '600',
    color: '#ffffff',
    lineHeight: 24,
  },
  searchContainer: {
    paddingHorizontal: 20,
    paddingBottom: 8,
  },
  searchInput: {
    backgroundColor: '#f1f5f9',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 15,
    color: '#1e293b',
  },
  filtersRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 8,
  },
  chipGroup: {
    flexDirection: 'row',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#f1f5f9',
  },
  chipActive: {
    backgroundColor: '#4f46e5',
  },
  chipLabel: {
    fontSize: 13,
    fontWeight: '500',
    color: '#64748b',
  },
  chipLabelActive: {
    color: '#ffffff',
  },
  sortButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  sortLabel: {
    fontSize: 13,
    fontWeight: '500',
    color: '#475569',
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 24,
  },
  wordItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  wordItemLeft: {
    flex: 1,
    marginRight: 12,
  },
  wordText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 2,
  },
  translationText: {
    fontSize: 14,
    color: '#64748b',
  },
  wordItemRight: {
    alignItems: 'flex-end',
  },
  reviewText: {
    fontSize: 12,
    color: '#94a3b8',
    marginBottom: 4,
  },
  masteredBadge: {
    backgroundColor: '#ecfdf5',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  masteredText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#059669',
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
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '600',
  },
});
