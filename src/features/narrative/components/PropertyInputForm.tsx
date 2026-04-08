import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { NarrativeTone, PropertyInput } from '../../../narrative/types';

type PropertyInputFormProps = {
  value: PropertyInput;
  onChange: (next: PropertyInput) => void;
  onSubmit: () => void;
};

const toneOptions: NarrativeTone[] = ['luxury', 'premium', 'balanced', 'friendly'];

function updateField<K extends keyof PropertyInput>(
  value: PropertyInput,
  key: K,
  next: PropertyInput[K],
): PropertyInput {
  return {
    ...value,
    [key]: next,
  };
}

function parseCommaSeparated(value: string): string[] {
  return value
    .split(',')
    .map(item => item.trim())
    .filter(Boolean);
}

export function PropertyInputForm({
  value,
  onChange,
  onSubmit,
}: PropertyInputFormProps) {
  const featuresValue = value.features.join(', ');
  const photosValue = (value.photoKeywords ?? []).join(', ');
  const schoolsValue = (value.neighborhoodData?.schools ?? []).join(', ');
  const restaurantsValue = (value.neighborhoodData?.restaurants ?? []).join(', ');
  const transitValue = (value.neighborhoodData?.transit ?? []).join(', ');
  const vibeValue = (value.neighborhoodData?.vibe ?? []).join(', ');

  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>Property Inputs</Text>
      <Text style={styles.fieldLabel}>Property Type</Text>
      <TextInput
        value={value.propertyType}
        onChangeText={next => onChange(updateField(value, 'propertyType', next))}
        placeholder="Property type (Apartment)"
        placeholderTextColor="#6b7280"
        style={styles.input}
      />
      <View style={styles.row}>
        <View style={styles.halfField}>
          <Text style={styles.fieldLabel}>Bedrooms</Text>
        <TextInput
          value={String(value.bedrooms)}
          onChangeText={next =>
            onChange(updateField(value, 'bedrooms', Number(next.replace(/[^\d]/g, '')) || 0))
          }
          keyboardType="numeric"
          placeholder="Bedrooms"
          placeholderTextColor="#6b7280"
          style={[styles.input, styles.halfInput]}
        />
        </View>
        <View style={styles.halfField}>
          <Text style={styles.fieldLabel}>Bathrooms</Text>
        <TextInput
          value={String(value.bathrooms)}
          onChangeText={next =>
            onChange(
              updateField(
                value,
                'bathrooms',
                Number(next.replace(/[^0-9.]/g, '')) || 0,
              ),
            )
          }
          keyboardType="numeric"
          placeholder="Bathrooms"
          placeholderTextColor="#6b7280"
          style={[styles.input, styles.halfInput]}
        />
        </View>
      </View>
      <Text style={styles.fieldLabel}>Location</Text>
      <TextInput
        value={value.location}
        onChangeText={next => onChange(updateField(value, 'location', next))}
        placeholder="Location (DHA Lahore)"
        placeholderTextColor="#6b7280"
        style={styles.input}
      />
      <Text style={styles.fieldLabel}>Price</Text>
      <TextInput
        value={value.price}
        onChangeText={next => onChange(updateField(value, 'price', next))}
        placeholder="Price (PKR 2.5 Crore)"
        placeholderTextColor="#6b7280"
        style={styles.input}
      />
      <Text style={styles.fieldLabel}>Key Features</Text>
      <TextInput
        value={featuresValue}
        onChangeText={next =>
          onChange(
            updateField(
              value,
              'features',
              parseCommaSeparated(next),
            ),
          )
        }
        placeholder="Features comma-separated"
        placeholderTextColor="#6b7280"
        style={styles.input}
      />
      <Text style={styles.fieldLabel}>Photo Cues</Text>
      <TextInput
        value={photosValue}
        onChangeText={next =>
          onChange(
            updateField(
              value,
              'photoKeywords',
              parseCommaSeparated(next),
            ),
          )
        }
        placeholder="Photo cues (optional)"
        placeholderTextColor="#6b7280"
        style={styles.input}
      />
      <Text style={styles.sectionCaption}>
        Neighborhood Data (from user): comma-separated values
      </Text>
      <Text style={styles.fieldLabel}>Schools</Text>
      <TextInput
        value={schoolsValue}
        onChangeText={next =>
          onChange(
            updateField(value, 'neighborhoodData', {
              schools: parseCommaSeparated(next),
              restaurants: value.neighborhoodData?.restaurants ?? [],
              transit: value.neighborhoodData?.transit ?? [],
              vibe: value.neighborhoodData?.vibe ?? [],
            }),
          )
        }
        placeholder="Schools (e.g. LGS, Beaconhouse)"
        placeholderTextColor="#6b7280"
        style={styles.input}
      />
      <Text style={styles.fieldLabel}>Restaurants</Text>
      <TextInput
        value={restaurantsValue}
        onChangeText={next =>
          onChange(
            updateField(value, 'neighborhoodData', {
              schools: value.neighborhoodData?.schools ?? [],
              restaurants: parseCommaSeparated(next),
              transit: value.neighborhoodData?.transit ?? [],
              vibe: value.neighborhoodData?.vibe ?? [],
            }),
          )
        }
        placeholder="Restaurants (e.g. Cafe Aylanto)"
        placeholderTextColor="#6b7280"
        style={styles.input}
      />
      <Text style={styles.fieldLabel}>Transit</Text>
      <TextInput
        value={transitValue}
        onChangeText={next =>
          onChange(
            updateField(value, 'neighborhoodData', {
              schools: value.neighborhoodData?.schools ?? [],
              restaurants: value.neighborhoodData?.restaurants ?? [],
              transit: parseCommaSeparated(next),
              vibe: value.neighborhoodData?.vibe ?? [],
            }),
          )
        }
        placeholder="Transit (e.g. Ring Road access)"
        placeholderTextColor="#6b7280"
        style={styles.input}
      />
      <Text style={styles.fieldLabel}>Neighborhood Vibe</Text>
      <TextInput
        value={vibeValue}
        onChangeText={next =>
          onChange(
            updateField(value, 'neighborhoodData', {
              schools: value.neighborhoodData?.schools ?? [],
              restaurants: value.neighborhoodData?.restaurants ?? [],
              transit: value.neighborhoodData?.transit ?? [],
              vibe: parseCommaSeparated(next),
            }),
          )
        }
        placeholder="Neighborhood vibe (e.g. upscale, family-friendly)"
        placeholderTextColor="#6b7280"
        style={styles.input}
      />

      <View style={styles.tonesRow}>
        <Text style={styles.fieldLabel}>Tone</Text>
        <View style={styles.tonePillsRow}>
        {toneOptions.map(option => (
          <Pressable
            key={option}
            onPress={() => onChange(updateField(value, 'tone', option))}
            style={[styles.tonePill, value.tone === option && styles.tonePillActive]}>
            <Text style={styles.toneText}>{option}</Text>
          </Pressable>
        ))}
        </View>
      </View>

      <Pressable onPress={onSubmit} style={styles.generateButton}>
        <Text style={styles.generateButtonText}>Generate Narrative</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#d1d5db',
    backgroundColor: '#ffffff',
    padding: 12,
    gap: 10,
  },
  sectionTitle: {
    color: '#111827',
    fontSize: 14,
    fontWeight: '700',
  },
  sectionCaption: {
    color: '#374151',
    fontSize: 12,
    fontWeight: '600',
  },
  row: {
    flexDirection: 'row',
    gap: 8,
  },
  halfField: {
    flex: 1,
    gap: 6,
  },
  fieldLabel: {
    color: '#374151',
    fontSize: 12,
    fontWeight: '600',
  },
  input: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 10,
    color: '#111827',
    fontSize: 14,
    paddingHorizontal: 10,
    paddingVertical: 10,
    backgroundColor: '#ffffff',
  },
  halfInput: {
    flex: 1,
  },
  tonesRow: {
    flexDirection: 'column',
    gap: 6,
  },
  tonePillsRow: {
    flexDirection: 'row',
    gap: 6,
    flexWrap: 'wrap',
  },
  tonePill: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 8,
    backgroundColor: '#f8fafc',
  },
  tonePillActive: {
    borderColor: '#a78bfa',
    backgroundColor: '#e0e7ff',
  },
  toneText: {
    color: '#1f2937',
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'capitalize',
  },
  generateButton: {
    backgroundColor: '#4338ca',
    borderRadius: 10,
    paddingVertical: 11,
    alignItems: 'center',
  },
  generateButtonText: {
    color: '#f5f3ff',
    fontSize: 13,
    fontWeight: '700',
  },
});
