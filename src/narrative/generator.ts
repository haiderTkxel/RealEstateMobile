import {
  NarrativeTone,
  NarrativeGenerationOptions,
  NarrativeOutputs,
  NeighborhoodData,
  PropertyInput,
  PropertyTier,
} from './types';

const tierOpeners: Record<PropertyTier, string[]> = {
  entry: [
    'A fresh start in a connected neighborhood',
    'A smart next move with everyday comfort',
    'Practical living with personality',
  ],
  mid: [
    'Refined comfort meets effortless convenience',
    'A polished home with thoughtful flow',
    'Balanced design for modern living',
  ],
  luxury: [
    'An elevated residence crafted for distinction',
    'A statement home with timeless presence',
    'Luxury, layered with warmth and intention',
  ],
};

const tierVoice: Record<PropertyTier, string[]> = {
  entry: ['welcoming', 'approachable', 'vibrant'],
  mid: ['sophisticated', 'curated', 'versatile'],
  luxury: ['bespoke', 'exclusive', 'architectural'],
};

const toneToTier: Record<NarrativeTone, PropertyTier> = {
  luxury: 'luxury',
  premium: 'mid',
  balanced: 'mid',
  friendly: 'entry',
};

const explicitToneWeight: Record<NarrativeTone, number> = {
  luxury: 2,
  premium: 1,
  balanced: 0,
  friendly: -1,
};

const transitions = [
  'Inside,',
  'At the heart of the home,',
  'Designed for real life,',
  'Throughout the residence,',
];

const lifestyleClosers = [
  'This is where everyday moments feel a little more inspired.',
  'The result is a home that lives beautifully, day to night.',
  'From weekday rhythm to weekend hosting, the setting simply works.',
  'Every detail supports an easy, elevated lifestyle.',
];

const socialCtas: Record<PropertyTier, string[]> = {
  entry: [
    'Schedule your tour today.',
    'Ask about flexible showing times.',
    'Reach out to see it in person.',
  ],
  mid: [
    'Message us for a private walkthrough.',
    'Book a personalized showing.',
    'Connect for full feature details.',
  ],
  luxury: [
    'Inquire for a private appointment.',
    'Request a discreet private tour.',
    'Connect for a curated showing experience.',
  ],
};

const neighborhoodLeadIns = [
  'Beyond the front door,',
  'In the surrounding streets,',
  'Just outside,',
  'The neighborhood story continues with',
];

const mlsTemplates = [
  (opener: string, title: string, voice: string, neighborhood: string, price: string) =>
    `${opener}. ${title} offers a ${voice} expression of ${neighborhood} living at ${price}.`,
  (opener: string, title: string, voice: string, neighborhood: string, price: string) =>
    `${title} introduces ${opener.toLowerCase()}, pairing ${voice} interiors with a prime ${neighborhood} address, offered at ${price}.`,
  (opener: string, title: string, voice: string, neighborhood: string, price: string) =>
    `${opener}. Priced at ${price}, ${title} delivers ${voice} design and a highly desirable setting in ${neighborhood}.`,
];

const defaultNeighborhoodData: NeighborhoodData = {
  schools: ['Well-rated nearby schools'],
  restaurants: ['Popular local dining'],
  transit: ['Major commuting links'],
  vibe: ['connected neighborhood life', 'everyday convenience'],
};

type EnrichedPropertyInput = PropertyInput & {
  neighborhoodData: NeighborhoodData;
};

function hashString(input: string): number {
  let hash = 7;
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash * 31 + input.charCodeAt(i)) % 2147483647;
  }
  return Math.abs(Math.floor(hash));
}

function pick<T>(items: T[], seed: number, offset = 0): T {
  const index = (seed + offset) % items.length;
  return items[index];
}

function normalizeLocation(location: string): string {
  return location.trim().replace(/\s+/g, ' ');
}

function parsePriceMagnitude(price: string): number {
  const normalized = price.toLowerCase();
  const match = normalized.match(/([\d.]+)/);
  if (!match) {
    return 0;
  }

  const base = Number(match[1]);
  if (Number.isNaN(base)) {
    return 0;
  }

  if (normalized.includes('crore')) {
    return base * 10000000;
  }
  if (normalized.includes('lakh') || normalized.includes('lac')) {
    return base * 100000;
  }
  if (normalized.includes('million')) {
    return base * 1000000;
  }
  if (normalized.includes('billion')) {
    return base * 1000000000;
  }

  return base;
}

function resolvePropertyTier(input: PropertyInput): PropertyTier {
  const parsedPrice = parsePriceMagnitude(input.price);
  let tierByPrice: PropertyTier = 'entry';

  if (parsedPrice >= 20000000) {
    tierByPrice = 'luxury';
  } else if (parsedPrice >= 7000000) {
    tierByPrice = 'mid';
  }

  const toneTier = toneToTier[input.tone];
  const toneWeight = explicitToneWeight[input.tone];
  if (toneWeight >= 1 && toneTier !== 'entry') {
    return toneTier === 'luxury' || tierByPrice === 'luxury' ? 'luxury' : 'mid';
  }

  return tierByPrice === 'entry' ? toneTier : tierByPrice;
}

function uniquePhrases(seed: number, candidates: string[], count: number): string[] {
  const selected: string[] = [];
  let cursor = 0;
  while (selected.length < Math.min(count, candidates.length)) {
    const candidate = pick(candidates, seed, cursor);
    if (!selected.includes(candidate)) {
      selected.push(candidate);
    }
    cursor += 1;
  }
  return selected;
}

function buildFeatureSentence(input: PropertyInput, seed: number): string {
  const baseFeatures = [
    `${input.bedrooms} bedrooms`,
    `${input.bathrooms} bathrooms`,
    input.propertyType,
    input.price,
  ];

  const featureSet = uniquePhrases(seed, [...baseFeatures, ...input.features], 4);
  return featureSet.join(', ');
}

function buildNeighborhoodSentence(
  location: string,
  neighborhoodData: NeighborhoodData,
  seed: number,
): string {
  const leadIn = pick(neighborhoodLeadIns, seed, 0);
  const school = pick(neighborhoodData.schools, seed, 1);
  const restaurant = pick(neighborhoodData.restaurants, seed, 2);
  const transit = pick(neighborhoodData.transit, seed, 3);
  const vibeA = pick(neighborhoodData.vibe, seed, 4);
  const vibeB = pick(neighborhoodData.vibe, seed, 5);
  return `${leadIn} ${normalizeLocation(location)} blends ${vibeA} and ${vibeB}, with access to ${school}, dining at ${restaurant}, and convenient transit via ${transit}.`;
}

function buildPhotoDrivenDetail(input: PropertyInput, seed: number): string {
  const cues = input.photoKeywords ?? [];
  if (cues.length === 0) {
    return 'The visual storytelling points to natural light, thoughtful flow, and inviting finishes.';
  }
  const distinct = uniquePhrases(seed, cues, 3);
  return `Visual cues from the listing emphasize ${distinct.join(', ')}.`;
}

function buildMlsDescription(input: EnrichedPropertyInput, seed: number): string {
  const tier = resolvePropertyTier(input);
  const opener = pick(tierOpeners[tier], seed);
  const transition = pick(transitions, seed, 1);
  const closer = pick(lifestyleClosers, seed, 2);
  const voice = pick(tierVoice[tier], seed, 3);
  const template = pick(mlsTemplates, seed, 4);
  const features = buildFeatureSentence(input, seed + 5);
  const neighborhood = buildNeighborhoodSentence(
    input.location,
    input.neighborhoodData,
    seed + 10,
  );
  const photoDetail = buildPhotoDrivenDetail(input, seed + 15);
  const lead = template(
    opener,
    `${input.bedrooms}BR ${input.propertyType}`,
    voice,
    normalizeLocation(input.location),
    input.price,
  );

  return [
    lead,
    `${transition} ${features}.`,
    neighborhood,
    photoDetail,
    closer,
  ].join(' ');
}

function trimToLength(input: string, maxLen: number): string {
  if (input.length <= maxLen) {
    return input;
  }
  return `${input.slice(0, Math.max(0, maxLen - 1)).trimEnd()}…`;
}

export function generateNarrative(
  input: PropertyInput,
  options?: NarrativeGenerationOptions,
): NarrativeOutputs {
  const baseSeed = hashString(
    [
      input.propertyType,
      input.bedrooms,
      input.bathrooms,
      input.location,
      input.price,
      input.tone,
      input.features.join('|'),
      (input.photoKeywords ?? []).join('|'),
    ].join('::'),
  );
  const seed = baseSeed + (options?.variationOffset ?? 0) * 97;
  const neighborhoodData = options?.neighborhoodData ?? defaultNeighborhoodData;
  const enrichedInput = {
    ...input,
    neighborhoodData,
  };

  const mlsDescription = buildMlsDescription(enrichedInput, seed);
  const tier = resolvePropertyTier(enrichedInput);
  const headlineVoice = pick(tierOpeners[tier], seed, 7);
  const socialLead = pick(tierVoice[tier], seed, 9);
  const socialCta = pick(socialCtas[tier], seed, 12);
  const location = normalizeLocation(enrichedInput.location);

  const mlsHeadline = trimToLength(
    `${headlineVoice} | ${enrichedInput.bedrooms}BR/${enrichedInput.bathrooms}BA ${enrichedInput.propertyType} in ${location} at ${enrichedInput.price}`,
    120,
  );

  const instagramCaption = trimToLength(
    `${enrichedInput.bedrooms}BR ${enrichedInput.propertyType} in ${location}. ${socialLead} interiors, standout moments, and a neighborhood scene with schools, restaurants, and transit close by. ${socialCta}`,
    280,
  );

  const xPost = trimToLength(
    `${enrichedInput.bedrooms}BR/${enrichedInput.bathrooms}BA ${enrichedInput.propertyType} in ${location}. ${enrichedInput.price}. Crafted spaces + nearby schools, dining, and transit.`,
    280,
  );

  const hashtags = uniquePhrases(
    seed,
    [
      `#${location.replace(/\s+/g, '')}Homes`,
      `#${enrichedInput.propertyType.replace(/\s+/g, '')}`,
      '#LuxuryRealEstate',
      '#DreamHome',
      '#HouseHunting',
      '#JustListed',
    ],
    5,
  );

  return {
    mlsHeadline,
    mlsDescription,
    instagramCaption,
    xPost,
    hashtags,
  };
}

export function generateNarrativeVariants(
  input: PropertyInput,
  count: number,
  options?: NarrativeGenerationOptions,
): NarrativeOutputs[] {
  const targetCount = Math.max(1, count);
  const offsetBase = options?.variationOffset ?? 0;
  const variants: NarrativeOutputs[] = [];
  const seenDescriptions = new Set<string>();

  let cursor = 1;
  while (variants.length < targetCount && cursor <= targetCount * 4) {
    const variant = generateNarrative(input, {
      ...options,
      variationOffset: offsetBase + cursor,
    });
    if (!seenDescriptions.has(variant.mlsDescription)) {
      seenDescriptions.add(variant.mlsDescription);
      variants.push(variant);
    }
    cursor += 1;
  }

  return variants;
}
