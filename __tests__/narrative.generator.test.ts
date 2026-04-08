import { generateNarrativeVariants } from '../src/narrative/generator';
import { PropertyInput } from '../src/narrative/types';

const sampleInput: PropertyInput = {
  propertyType: 'Apartment',
  bedrooms: 3,
  bathrooms: 2,
  location: 'DHA Lahore',
  price: 'PKR 2.5 Crore',
  features: ['modern kitchen', 'parking', 'balcony'],
  tone: 'luxury',
  photoKeywords: ['natural light', 'city-facing balcony', 'premium finishes'],
};

describe('narrative generator', () => {
  it('generates distinct narrative variants', () => {
    const variants = generateNarrativeVariants(sampleInput, 3);
    const descriptions = variants.map(item => item.mlsDescription);
    const uniqueDescriptions = new Set(descriptions);
    expect(variants).toHaveLength(3);
    expect(uniqueDescriptions.size).toBe(3);
  });

  it('creates social and MLS outputs within expected limits', () => {
    const [variant] = generateNarrativeVariants(sampleInput, 1);
    expect(variant.mlsHeadline.length).toBeLessThanOrEqual(120);
    expect(variant.instagramCaption.length).toBeLessThanOrEqual(280);
    expect(variant.xPost.length).toBeLessThanOrEqual(280);
    expect(variant.hashtags.length).toBeGreaterThanOrEqual(3);
  });
});
