export type PropertyTier = 'entry' | 'mid' | 'luxury';
export type NarrativeTone = 'luxury' | 'premium' | 'balanced' | 'friendly';

export type NeighborhoodData = {
  schools: string[];
  restaurants: string[];
  transit: string[];
  vibe: string[];
};

export type PropertyInput = {
  propertyType: string;
  bedrooms: number;
  bathrooms: number;
  location: string;
  price: string;
  features: string[];
  tone: NarrativeTone;
  photoKeywords?: string[];
  neighborhoodData?: NeighborhoodData;
};

export type ResolvedPropertyInput = PropertyInput & {
  neighborhoodData: NeighborhoodData;
};

export type NarrativeOutputs = {
  mlsHeadline: string;
  mlsDescription: string;
  instagramCaption: string;
  xPost: string;
  hashtags: string[];
};

export type NarrativeGenerationOptions = {
  variationOffset?: number;
  neighborhoodData?: NeighborhoodData;
};

export type NarrativeRequestPayload = {
  property: PropertyInput;
  neighborhoodData: NeighborhoodData;
  variantCount: number;
};
