import { Pressable, StyleSheet, Text, View } from 'react-native';

type NarrativeGenerationControlsProps = {
  variantIndex: number;
  isLoading: boolean;
  onRegenerate: () => void;
  onSelectVariant: (index: number) => void;
};

const VARIANT_INDEXES = [0, 1, 2];

export function NarrativeGenerationControls({
  variantIndex,
  isLoading,
  onRegenerate,
  onSelectVariant,
}: NarrativeGenerationControlsProps) {
  return (
    <View style={styles.controlsRow}>
      <Pressable
        disabled={isLoading}
        onPress={onRegenerate}
        style={[styles.regenerateButton, isLoading && styles.disabled]}>
        <Text style={styles.regenerateButtonText}>Regenerate 3 Variants</Text>
      </Pressable>
      <View style={styles.variantPills}>
        {VARIANT_INDEXES.map(index => (
          <Pressable
            key={index}
            disabled={isLoading}
            onPress={() => onSelectVariant(index)}
            style={[
              styles.variantPill,
              variantIndex === index && styles.variantPillActive,
              isLoading && styles.disabled,
            ]}>
            <Text style={styles.variantPillText}>V{index + 1}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  regenerateButton: {
    backgroundColor: '#4338ca',
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  regenerateButtonText: {
    color: '#f5f3ff',
    fontSize: 12,
    fontWeight: '700',
  },
  variantPills: {
    flexDirection: 'row',
    gap: 6,
  },
  variantPill: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 8,
    backgroundColor: '#f8fafc',
  },
  variantPillActive: {
    borderColor: '#a78bfa',
    backgroundColor: '#e0e7ff',
  },
  variantPillText: {
    color: '#1f2937',
    fontSize: 11,
    fontWeight: '700',
  },
  disabled: {
    opacity: 0.6,
  },
});
