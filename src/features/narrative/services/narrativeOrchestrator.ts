import { generateNarrative, generateNarrativeVariants } from '../../../narrative/generator';
import { NarrativeOutputs, PropertyInput } from '../../../narrative/types';
import {
  AiNarrativeProvider,
  disabledAiNarrativeProvider,
} from './aiNarrativeProvider';
import { NeighborhoodContextProvider } from './neighborhoodProvider';

const VARIANT_COUNT = 3;
const MAX_HISTORY = 80;

export type NarrativeOrchestratorResult = {
  neighborhood: Awaited<ReturnType<NeighborhoodContextProvider>>;
  variants: NarrativeOutputs[];
};

function sanitizeInput(input: PropertyInput): PropertyInput {
  const normalizedFeatures = input.features
    .map(item => item.trim())
    .filter(Boolean)
    .slice(0, 12);

  const normalizedPhotoKeywords = (input.photoKeywords ?? [])
    .map(item => item.trim())
    .filter(Boolean)
    .slice(0, 12);
  const normalizedNeighborhoodData = input.neighborhoodData
    ? {
        schools: (input.neighborhoodData.schools ?? [])
          .map(item => item.trim())
          .filter(Boolean)
          .slice(0, 12),
        restaurants: (input.neighborhoodData.restaurants ?? [])
          .map(item => item.trim())
          .filter(Boolean)
          .slice(0, 12),
        transit: (input.neighborhoodData.transit ?? [])
          .map(item => item.trim())
          .filter(Boolean)
          .slice(0, 12),
        vibe: (input.neighborhoodData.vibe ?? [])
          .map(item => item.trim())
          .filter(Boolean)
          .slice(0, 12),
      }
    : undefined;

  return {
    ...input,
    propertyType: input.propertyType.trim() || 'Property',
    bedrooms: Math.max(0, Math.floor(input.bedrooms || 0)),
    bathrooms: Math.max(0, Number(input.bathrooms || 0)),
    location: input.location.trim() || 'Prime Location',
    price: input.price.trim() || 'Price on request',
    features: normalizedFeatures.length > 0 ? normalizedFeatures : ['well-planned layout'],
    photoKeywords: normalizedPhotoKeywords,
    neighborhoodData: normalizedNeighborhoodData,
  };
}

export function createNarrativeOrchestrator(
  neighborhoodProvider: NeighborhoodContextProvider,
  aiNarrativeProvider: AiNarrativeProvider = disabledAiNarrativeProvider,
) {
  const seenFingerprints = new Set<string>();

  const rememberFingerprint = (value: string) => {
    seenFingerprints.add(value);
    if (seenFingerprints.size <= MAX_HISTORY) {
      return;
    }
    const oldest = seenFingerprints.values().next().value;
    if (oldest) {
      seenFingerprints.delete(oldest);
    }
  };

  const fingerprintFor = (output: NarrativeOutputs) =>
    `${output.mlsHeadline}|${output.mlsDescription}`;

  return {
    async generate(
      input: PropertyInput,
      generationOffset: number,
      variantCount: number = VARIANT_COUNT,
    ): Promise<NarrativeOrchestratorResult> {
      const sanitized = sanitizeInput(input);
      const neighborhood = await neighborhoodProvider(sanitized);
      const requestedCount = Math.max(1, variantCount);
      const variants: NarrativeOutputs[] = [];

      const aiVariants = await aiNarrativeProvider({
        property: sanitized,
        neighborhoodData: neighborhood,
        variantCount: requestedCount,
      });

      if (aiVariants && aiVariants.length > 0) {
        for (const output of aiVariants) {
          const fingerprint = fingerprintFor(output);
          if (!seenFingerprints.has(fingerprint)) {
            variants.push(output);
            rememberFingerprint(fingerprint);
          }
          if (variants.length >= requestedCount) {
            break;
          }
        }
      }

      let cursor = 0;

      while (variants.length < requestedCount && cursor < requestedCount * 8) {
        const nextVariant = generateNarrative(sanitized, {
          variationOffset: generationOffset + cursor + 1,
          neighborhoodData: neighborhood,
        });
        const fingerprint = fingerprintFor(nextVariant);
        if (!seenFingerprints.has(fingerprint)) {
          variants.push(nextVariant);
          rememberFingerprint(fingerprint);
        }
        cursor += 1;
      }

      if (variants.length === 0) {
        variants.push(
          generateNarrative(sanitized, {
            variationOffset: generationOffset + requestedCount + 1,
            neighborhoodData: neighborhood,
          }),
        );
      }

      if (variants.length < requestedCount) {
        const additional = generateNarrativeVariants(
          sanitized,
          requestedCount - variants.length,
          {
            variationOffset: generationOffset + cursor + 1,
            neighborhoodData: neighborhood,
          },
        );
        variants.push(...additional);
      }

      return {
        neighborhood,
        variants,
      };
    },
  };
}
