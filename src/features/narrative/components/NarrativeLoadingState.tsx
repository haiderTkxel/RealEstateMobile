import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

type NarrativeLoadingStateProps = {
  isLoading: boolean;
};

export function NarrativeLoadingState({ isLoading }: NarrativeLoadingStateProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.helperText}>
        {isLoading
          ? 'Enriching neighborhood context from schools, dining, and transit...'
          : 'Context ready. MLS and social outputs are generated from your inputs.'}
      </Text>
      {isLoading ? (
        <View style={styles.loaderCard}>
          <ActivityIndicator size="small" color="#a78bfa" />
          <Text style={styles.loaderText}>Fetching narrative data...</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 8,
  },
  helperText: {
    color: '#6b7280',
    fontSize: 12,
  },
  loaderCard: {
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    backgroundColor: '#f8fafc',
    paddingVertical: 10,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  loaderText: {
    color: '#374151',
    fontSize: 12,
  },
});
