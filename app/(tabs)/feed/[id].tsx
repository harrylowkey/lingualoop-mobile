import React, { useState, useCallback } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { getWord } from '../../../src/api/feed';
import { EnrichmentPanel } from '../../../src/components/EnrichmentPanel';
import { ContentTypeBadge } from '../../../src/components/ContentTypeBadge';

export default function WordDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [enrichmentVisible, setEnrichmentVisible] = useState(true);

  const {
    data: word,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['word', id],
    queryFn: async () => {
      const response = await getWord(id);

      if (response.error) {
        throw new Error(response.error.message);
      }

      return response.data;
    },
    enabled: Boolean(id),
  });

  const handleBack = useCallback(() => {
    router.back();
  }, [router]);

  const handleCloseEnrichment = useCallback(() => {
    setEnrichmentVisible(false);
  }, []);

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
        <View style={styles.header}>
          <TouchableOpacity onPress={handleBack} style={styles.backButton}>
            <Text style={styles.backText}>Back</Text>
          </TouchableOpacity>
        </View>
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

  if (!word) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={handleBack} style={styles.backButton}>
            <Text style={styles.backText}>Back</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.centered}>
          <Text style={styles.errorText}>Word not found</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.backButton}>
          <Text style={styles.backText}>Back</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.wordSection}>
        <Text style={styles.wordText}>{word.word}</Text>
        <Text style={styles.translationText}>{word.translation}</Text>

        <View style={styles.sentenceContainer}>
          <Text style={styles.sentenceText}>{word.sentence}</Text>
        </View>

        <View style={styles.badgeContainer}>
          <ContentTypeBadge type={word.contentType} />
        </View>
      </View>

      <EnrichmentPanel
        wordId={id}
        isVisible={enrichmentVisible}
        onClose={handleCloseEnrichment}
      />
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backButton: {
    paddingVertical: 4,
    paddingRight: 12,
  },
  backText: {
    fontSize: 16,
    color: '#4f46e5',
    fontWeight: '600',
  },
  wordSection: {
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  wordText: {
    fontSize: 32,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 4,
  },
  translationText: {
    fontSize: 18,
    color: '#64748b',
    marginBottom: 16,
  },
  sentenceContainer: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  sentenceText: {
    fontSize: 16,
    color: '#334155',
    lineHeight: 24,
  },
  badgeContainer: {
    marginTop: 4,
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
