import { NeighborhoodData, PropertyInput } from '../../../narrative/types';

export type NeighborhoodContextProvider = (
  property: PropertyInput,
  currentData?: NeighborhoodData,
) => Promise<NeighborhoodData>;

const fallbackNeighborhoodCatalog: Record<string, Partial<NeighborhoodData>> = {
  'DHA Lahore': {
    schools: ['Lahore Grammar School', 'Beaconhouse DHA Campus'],
    restaurants: ['Spice Bazaar', 'Cafe Aylanto'],
    transit: ['Ring Road access', 'Ride-hailing corridors'],
    vibe: ['upscale residential planning', 'active dining scene'],
  },
  'Gulberg Lahore': {
    schools: ['The City School Gulberg', 'Lahore College for Women'],
    restaurants: ['Rina\'s Kitchenette', 'English Tea House'],
    transit: ['Main Boulevard connectivity', 'BRT feeder routes'],
    vibe: ['retail energy', 'established urban convenience'],
  },
};

function mergeUnique(base: string[], extra: string[] = []): string[] {
  const merged = [...base];
  extra.forEach(item => {
    if (!merged.includes(item)) {
      merged.push(item);
    }
  });
  return merged;
}

function hasUserNeighborhoodData(property: PropertyInput): boolean {
  const userData = property.neighborhoodData;
  if (!userData) {
    return false;
  }

  return (
    userData.schools.length > 0 ||
    userData.restaurants.length > 0 ||
    userData.transit.length > 0 ||
    userData.vibe.length > 0
  );
}

export const defaultNeighborhoodProvider: NeighborhoodContextProvider = async (
  property,
  currentData,
) => {
  const catalogData = fallbackNeighborhoodCatalog[property.location];
  const baseData: NeighborhoodData = {
    schools: ['Well-rated nearby schools'],
    restaurants: ['Popular local dining'],
    transit: ['Major commuting links'],
    vibe: ['connected neighborhood life', 'everyday convenience'],
  };
  const source = currentData ?? baseData;

  if (hasUserNeighborhoodData(property)) {
    const userData = property.neighborhoodData!;
    return {
      schools: userData.schools.length > 0 ? userData.schools : source.schools,
      restaurants:
        userData.restaurants.length > 0 ? userData.restaurants : source.restaurants,
      transit: userData.transit.length > 0 ? userData.transit : source.transit,
      vibe: userData.vibe.length > 0 ? userData.vibe : source.vibe,
    };
  }

  // Ready to replace with live API calls while preserving contract.
  return {
    schools: mergeUnique(source.schools, catalogData?.schools),
    restaurants: mergeUnique(source.restaurants, catalogData?.restaurants),
    transit: mergeUnique(source.transit, catalogData?.transit),
    vibe: mergeUnique(source.vibe, catalogData?.vibe),
  };
};

export type NeighborhoodApiFetcher = (params: {
  location: string;
}) => Promise<Partial<NeighborhoodData> | null>;

export function createApiNeighborhoodProvider(
  fetcher: NeighborhoodApiFetcher,
): NeighborhoodContextProvider {
  return async (property, currentData) => {
    const external = await fetcher({
      location: property.location,
    });

    if (!external) {
      return defaultNeighborhoodProvider(property, currentData);
    }

    const fallback = await defaultNeighborhoodProvider(property, currentData);
    return {
      schools: mergeUnique(fallback.schools, external.schools),
      restaurants: mergeUnique(fallback.restaurants, external.restaurants),
      transit: mergeUnique(fallback.transit, external.transit),
      vibe: mergeUnique(fallback.vibe, external.vibe),
    };
  };
}

export function chainNeighborhoodProviders(
  ...providers: NeighborhoodContextProvider[]
): NeighborhoodContextProvider {
  return async property => {
    let currentData = await defaultNeighborhoodProvider(property);

    for (const provider of providers) {
      currentData = await provider(property, currentData);
    }

    return currentData;
  };
}
