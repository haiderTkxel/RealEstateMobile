import { StyleSheet, Text, View } from 'react-native';

type OutputCardProps = {
  title: string;
  value: string;
};

export function OutputCard({ title, value }: OutputCardProps) {
  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>{title}</Text>
      <Text style={styles.cardBody}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#d1d5db',
    backgroundColor: '#ffffff',
    padding: 12,
    gap: 6,
  },
  cardTitle: {
    color: '#a78bfa',
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  cardBody: {
    color: '#111827',
    fontSize: 14,
    lineHeight: 20,
  },
});
