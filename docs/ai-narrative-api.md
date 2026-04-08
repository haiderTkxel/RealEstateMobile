# AI Narrative API Contract

Use this API to generate AI-crafted listing narratives from normalized property and neighborhood inputs.

## Endpoint

- Method: `POST`
- URL: `https://<your-domain>/api/narrative/generate`
- Content-Type: `application/json`

## Request Body

```json
{
  "property": {
    "propertyType": "Apartment",
    "bedrooms": 3,
    "bathrooms": 2,
    "location": "DHA Lahore",
    "price": "PKR 2.5 Crore",
    "features": ["modern kitchen", "parking", "balcony"],
    "tone": "luxury",
    "photoKeywords": ["natural light", "city-facing balcony", "premium finishes"]
  },
  "neighborhoodData": {
    "schools": ["Lahore Grammar School", "Beaconhouse DHA Campus"],
    "restaurants": ["Spice Bazaar", "Cafe Aylanto"],
    "transit": ["Ring Road access", "Ride-hailing corridors"],
    "vibe": ["upscale residential planning", "active dining scene"]
  },
  "variantCount": 3
}
```

## Response Body

Return either:

1. an object containing `variants`, or  
2. an array directly.

### Preferred

```json
{
  "variants": [
    {
      "mlsHeadline": "An elevated residence crafted for distinction | 3BR/2BA Apartment in DHA Lahore at PKR 2.5 Crore",
      "mlsDescription": "An elevated residence crafted for distinction. ...",
      "instagramCaption": "3BR Apartment in DHA Lahore. ...",
      "xPost": "3BR/2BA Apartment in DHA Lahore. PKR 2.5 Crore. ...",
      "hashtags": ["#DHALahoreHomes", "#Apartment", "#LuxuryRealEstate"]
    }
  ]
}
```

## Validation Rules

- `mlsHeadline`, `mlsDescription`, `instagramCaption`, `xPost` must be strings.
- `hashtags` should be a string array (recommended max: 8).
- API should return at least 1 variant.
- On failure, return non-2xx; app automatically falls back to local generator.

## Security Guidance

- Keep model/provider keys on backend only.
- If mobile auth is needed, use short-lived app tokens and verify server-side.
