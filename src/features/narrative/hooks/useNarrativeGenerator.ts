import { useEffect, useMemo, useState } from 'react';
import { generateNarrative } from '../../../narrative/generator';
import { NarrativeOutputs, PropertyInput } from '../../../narrative/types';
import {
  defaultNeighborhoodProvider,
  NeighborhoodContextProvider,
} from '../services/neighborhoodProvider';
import {
  AiNarrativeProvider,
  disabledAiNarrativeProvider,
} from '../services/aiNarrativeProvider';
import { createNarrativeOrchestrator } from '../services/narrativeOrchestrator';

type UseNarrativeGeneratorResult = {
  variantIndex: number;
  variants: NarrativeOutputs[];
  outputs: NarrativeOutputs;
  isLoadingNeighborhood: boolean;
  setVariantIndex: (index: number) => void;
  regenerate: () => void;
};

const VARIANT_COUNT = 3;

export function useNarrativeGenerator(
  property: PropertyInput,
  neighborhoodProvider: NeighborhoodContextProvider = defaultNeighborhoodProvider,
  aiNarrativeProvider: AiNarrativeProvider = disabledAiNarrativeProvider,
): UseNarrativeGeneratorResult {
  const [variantIndex, setVariantIndex] = useState(0);
  const [generationCycle, setGenerationCycle] = useState(0);
  const [isLoadingNeighborhood, setIsLoadingNeighborhood] = useState(false);
  const [variants, setVariants] = useState<NarrativeOutputs[]>([]);
  const [resolvedNeighborhoodData, setResolvedNeighborhoodData] = useState({
    schools: ['Well-rated nearby schools'],
    restaurants: ['Popular local dining'],
    transit: ['Major commuting links'],
    vibe: ['connected neighborhood life', 'everyday convenience'],
  });
  const orchestrator = useMemo(
    () => createNarrativeOrchestrator(neighborhoodProvider, aiNarrativeProvider),
    [aiNarrativeProvider, neighborhoodProvider],
  );

  useEffect(() => {
    let isActive = true;
    setIsLoadingNeighborhood(true);
    setVariantIndex(0);

    orchestrator
      .generate(property, generationCycle, VARIANT_COUNT)
      .then(result => {
        if (!isActive) {
          return;
        }
        setResolvedNeighborhoodData(result.neighborhood);
        setVariants(result.variants);
      })
      .finally(() => {
        if (isActive) {
          setIsLoadingNeighborhood(false);
        }
      });

    return () => {
      isActive = false;
    };
  }, [orchestrator, property, generationCycle]);

  const outputs =
    variants[variantIndex] ??
    generateNarrative(property, {
      neighborhoodData: resolvedNeighborhoodData,
    });

  const regenerate = () => {
    setGenerationCycle(current => current + VARIANT_COUNT);
    setVariantIndex(0);
  };

  return {
    variantIndex,
    variants,
    outputs,
    isLoadingNeighborhood,
    setVariantIndex,
    regenerate,
  };
}
