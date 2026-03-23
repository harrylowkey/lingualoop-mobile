import React, { useRef, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import BottomSheet, { BottomSheetScrollView } from '@gorhom/bottom-sheet';
import { MotiView } from 'moti';
import { useEnrichment } from '../hooks/useEnrichment';
import { RegisterBadge } from './RegisterBadge';
import { ToneBadge } from './ToneBadge';

interface EnrichmentPanelProps {
  wordId: string;
  isVisible: boolean;
  onClose: () => void;
}

function SkeletonBlock({ width, height }: { width: number | string; height: number }) {
  return (
    <MotiView
      from={{ opacity: 0.3 }}
      animate={{ opacity: 0.7 }}
      transition={{
        type: 'timing',
        duration: 800,
        loop: true,
      }}
      style={[
        styles.skeleton,
        {
          width: width as number,
          height,
        },
      ]}
    />
  );
}

export function EnrichmentPanel({ wordId, isVisible, onClose }: EnrichmentPanelProps) {
  const bottomSheetRef = useRef<BottomSheet>(null);
  const { data: enrichment, isLoading, isTimedOut } = useEnrichment(wordId);

  const snapPoints = ['50%', '85%'];

  useEffect(() => {
    if (isVisible) {
      bottomSheetRef.current?.expand();
    } else {
      bottomSheetRef.current?.close();
    }
  }, [isVisible]);

  const handleSheetChanges = useCallback(
    (index: number) => {
      if (index === -1) {
        onClose();
      }
    },
    [onClose],
  );

  const handleReport = useCallback(() => {
    // TODO: implement report functionality
  }, []);

  const effectiveStatus = isTimedOut && enrichment?.status === 'pending'
    ? 'failed'
    : enrichment?.status;

  const showSkeletonLayers = effectiveStatus === 'pending' || (isLoading && !enrichment);
  const showFailedMessage = effectiveStatus === 'failed';
  const showFullContent = effectiveStatus === 'done';

  return (
    <BottomSheet
      ref={bottomSheetRef}
      index={-1}
      snapPoints={snapPoints}
      onChange={handleSheetChanges}
      enablePanDownToClose
      backgroundStyle={styles.sheetBackground}
      handleIndicatorStyle={styles.handleIndicator}
    >
      <BottomSheetScrollView contentContainerStyle={styles.content}>
        {isLoading && !enrichment ? (
          <View>
            <SkeletonBlock width="60%" height={28} />
            <View style={styles.spacer} />
            <SkeletonBlock width="100%" height={60} />
            <View style={styles.spacer} />
            <SkeletonBlock width="40%" height={20} />
            <View style={styles.spacer} />
            <SkeletonBlock width="80%" height={20} />
            <View style={styles.spacer} />
            <SkeletonBlock width="100%" height={48} />
            <View style={styles.spacer} />
            <SkeletonBlock width="100%" height={80} />
          </View>
        ) : enrichment ? (
          <View>
            {/* Layer 1: Translation */}
            <Text style={styles.translationText}>{enrichment.translation}</Text>

            <View style={styles.spacer} />

            {/* Layer 2: Source Context */}
            <View style={styles.contextCard}>
              <Text style={styles.sectionLabel}>Context</Text>
              <Text style={styles.contextText}>{enrichment.sourceContext}</Text>
            </View>

            {showSkeletonLayers ? (
              <View>
                <View style={styles.spacer} />
                <SkeletonBlock width="40%" height={20} />
                <View style={styles.spacer} />
                <SkeletonBlock width="80%" height={20} />
                <View style={styles.spacer} />
                <SkeletonBlock width="100%" height={48} />
                <View style={styles.spacer} />
                <SkeletonBlock width="100%" height={80} />
              </View>
            ) : showFailedMessage ? (
              <View>
                <View style={styles.spacer} />
                <View style={styles.failedCard}>
                  <Text style={styles.failedText}>Full context unavailable</Text>
                  <TouchableOpacity onPress={handleReport}>
                    <Text style={styles.reportLink}>Report</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ) : showFullContent ? (
              <View>
                {/* Layer 3: Register & Tone */}
                {(enrichment.register || enrichment.tone) && (
                  <View>
                    <View style={styles.spacer} />
                    <View style={styles.badgeRow}>
                      {enrichment.register && (
                        <RegisterBadge register={enrichment.register} />
                      )}
                      {enrichment.tone && (
                        <ToneBadge tone={enrichment.tone} />
                      )}
                    </View>
                  </View>
                )}

                {/* Layer 4: Collocations */}
                {enrichment.collocations.length > 0 && (
                  <View>
                    <View style={styles.spacer} />
                    <Text style={styles.sectionLabel}>Collocations</Text>
                    <View style={styles.chipsRow}>
                      {enrichment.collocations.map((collocation) => (
                        <TouchableOpacity
                          key={collocation}
                          style={styles.chip}
                          activeOpacity={0.7}
                        >
                          <Text style={styles.chipText}>{collocation}</Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </View>
                )}

                {/* Layer 5: Cultural Note */}
                {enrichment.culturalNote && (
                  <View>
                    <View style={styles.spacer} />
                    <View style={styles.infoCard}>
                      <Text style={styles.sectionLabel}>Cultural Note</Text>
                      <Text style={styles.infoText}>{enrichment.culturalNote}</Text>
                    </View>
                  </View>
                )}

                {/* Layer 6: Examples */}
                {enrichment.examples && (
                  <View>
                    <View style={styles.spacer} />
                    <Text style={styles.sectionLabel}>Examples</Text>

                    <View style={styles.exampleCard}>
                      <Text style={styles.exampleLabel}>Casual</Text>
                      <Text style={styles.exampleText}>
                        {enrichment.examples.casual}
                      </Text>
                    </View>

                    <View style={styles.exampleCardSpacing} />

                    <View style={styles.exampleCard}>
                      <Text style={styles.exampleLabel}>Formal</Text>
                      <Text style={styles.exampleText}>
                        {enrichment.examples.formal}
                      </Text>
                    </View>
                  </View>
                )}
              </View>
            ) : null}
          </View>
        ) : null}
      </BottomSheetScrollView>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  sheetBackground: {
    backgroundColor: '#ffffff',
  },
  handleIndicator: {
    backgroundColor: '#d1d5db',
    width: 40,
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  spacer: {
    height: 16,
  },
  translationText: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1e293b',
  },
  contextCard: {
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    padding: 14,
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#64748b',
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  contextText: {
    fontSize: 15,
    color: '#334155',
    lineHeight: 22,
  },
  badgeRow: {
    flexDirection: 'row',
    gap: 8,
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  chipText: {
    fontSize: 14,
    color: '#475569',
  },
  infoCard: {
    backgroundColor: '#eff6ff',
    borderRadius: 12,
    padding: 14,
  },
  infoText: {
    fontSize: 14,
    color: '#1e40af',
    lineHeight: 20,
  },
  exampleCard: {
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    padding: 14,
  },
  exampleCardSpacing: {
    height: 8,
  },
  exampleLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#94a3b8',
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  exampleText: {
    fontSize: 15,
    color: '#334155',
    lineHeight: 22,
  },
  failedCard: {
    backgroundColor: '#fef2f2',
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
  },
  failedText: {
    fontSize: 15,
    color: '#991b1b',
    marginBottom: 8,
  },
  reportLink: {
    fontSize: 14,
    color: '#4f46e5',
    fontWeight: '600',
  },
  skeleton: {
    backgroundColor: '#e2e8f0',
    borderRadius: 8,
  },
});
