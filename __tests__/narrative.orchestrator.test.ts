import { createNarrativeOrchestrator } from '../src/features/narrative/services/narrativeOrchestrator';
import { NeighborhoodData, PropertyInput } from '../src/narrative/types';

const property: PropertyInput = {
  propertyType: 'Apartment',
  bedrooms: 3,
  bathrooms: 2,
  location: 'DHA Lahore',
  price: 'PKR 2.5 Crore',
  features: ['modern kitchen', 'parking', 'balcony'],
  tone: 'luxury',
  photoKeywords: ['natural light', 'city-facing balcony', 'premium finishes'],
};

const neighborhood: NeighborhoodData = {
  schools: ['LGS'],
  restaurants: ['Cafe Aylanto'],
  transit: ['Ring Road access'],
  vibe: ['upscale residential planning'],
};

describe('narrative orchestrator', () => {
  it('prefers AI variants when provider returns valid data', async () => {
    const orchestrator = createNarrativeOrchestrator(
      async () => neighborhood,
      async () => [
        {
          mlsHeadline: 'AI Headline',
          mlsDescription: 'AI Description',
          instagramCaption: 'AI Instagram',
          xPost: 'AI X',
          hashtags: ['#AI'],
        },
      ],
    );

    const result = await orchestrator.generate(property, 0, 1);
    expect(result.variants[0].mlsHeadline).toBe('AI Headline');
  });

  it('falls back when AI provider returns null', async () => {
    const orchestrator = createNarrativeOrchestrator(
      async () => neighborhood,
      async () => null,
    );
    const result = await orchestrator.generate(property, 0, 2);
    expect(result.variants).toHaveLength(2);
    expect(result.variants[0].mlsDescription.length).toBeGreaterThan(0);
  });
});
