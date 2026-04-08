import { StyleSheet, Text, View } from 'react-native';

type NarrativeHeaderProps = {
  aiStatusMessage: string;
};

export function NarrativeHeader({ aiStatusMessage }: NarrativeHeaderProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Property Listing Narrative</Text>
      <Text style={styles.subheading}>
        Unique luxury-grade copy using specs, photo cues, and neighborhood context.
      </Text>
      <Text style={styles.subheadingMuted}>{aiStatusMessage}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 4,
  },
  heading: {
    color: '#111827',
    fontSize: 24,
    fontWeight: '700',
  },
  subheading: {
    color: '#374151',
    fontSize: 14,
    lineHeight: 20,
  },
  subheadingMuted: {
    color: '#6b7280',
    fontSize: 12,
    lineHeight: 18,
  },
});
