import {
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
} from 'react-native';
import { useMemo, useState } from 'react';
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import { NarrativeGenerationControls } from './src/features/narrative/components/NarrativeGenerationControls';
import { NarrativeHeader } from './src/features/narrative/components/NarrativeHeader';
import { NarrativeLoadingState } from './src/features/narrative/components/NarrativeLoadingState';
import { OutputCard } from './src/features/narrative/components/OutputCard';
import { PropertyInputForm } from './src/features/narrative/components/PropertyInputForm';
import { narrativeConfig } from './src/features/narrative/config/narrativeConfig';
import { useNarrativeGenerator } from './src/features/narrative/hooks/useNarrativeGenerator';
import {
  createAiNarrativeProvider,
  getAiStatusMessage,
} from './src/features/narrative/services/providerFactory';
import { PropertyInput } from './src/narrative/types';

const initialPropertyInput: PropertyInput = {
  propertyType: 'Apartment',
  bedrooms: 3,
  bathrooms: 2,
  location: 'DHA Lahore',
  price: 'PKR 2.5 Crore',
  features: ['modern kitchen', 'parking', 'balcony'],
  tone: 'luxury',
  photoKeywords: ['natural light', 'city-facing balcony', 'premium finishes'],
  neighborhoodData: {
    schools: ['Lahore Grammar School', 'Beaconhouse DHA Campus'],
    restaurants: ['Spice Bazaar', 'Cafe Aylanto'],
    transit: ['Ring Road access', 'Ride-hailing corridors'],
    vibe: ['upscale residential planning', 'active dining scene'],
  },
};

function App() {
  return (
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" />
      <AppContent />
    </SafeAreaProvider>
  );
}

function AppContent() {
  const safeAreaInsets = useSafeAreaInsets();
  const [draftInput, setDraftInput] = useState<PropertyInput>(initialPropertyInput);
  const [submittedInput, setSubmittedInput] = useState<PropertyInput>(initialPropertyInput);
  const aiProvider = useMemo(() => createAiNarrativeProvider(narrativeConfig), []);
  const {
    variantIndex,
    outputs,
    isLoadingNeighborhood,
    setVariantIndex,
    regenerate,
  } =
    useNarrativeGenerator(submittedInput, undefined, aiProvider);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: safeAreaInsets.top + 16, paddingBottom: safeAreaInsets.bottom + 24 },
        ]}>
        <NarrativeHeader aiStatusMessage={getAiStatusMessage(narrativeConfig.ai.mode)} />

        <PropertyInputForm
          value={draftInput}
          onChange={setDraftInput}
          onSubmit={() => setSubmittedInput(draftInput)}
        />
        <NarrativeGenerationControls
          variantIndex={variantIndex}
          isLoading={isLoadingNeighborhood}
          onRegenerate={regenerate}
          onSelectVariant={setVariantIndex}
        />
        <NarrativeLoadingState isLoading={isLoadingNeighborhood} />

        <OutputCard title="MLS Headline" value={outputs.mlsHeadline} />
        <OutputCard title="MLS Description" value={outputs.mlsDescription} />
        <OutputCard title="Instagram Caption" value={outputs.instagramCaption} />
        <OutputCard title="X Post" value={outputs.xPost} />
        <OutputCard title="Hashtags" value={outputs.hashtags.join(' ')} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  content: {
    paddingHorizontal: 16,
    gap: 12,
  },
});

export default App;
