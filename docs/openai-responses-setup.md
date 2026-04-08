# OpenAI Responses API Setup

This app can generate narratives directly from OpenAI Responses API with automatic fallback to the local rule-based generator.

## 1) Configure in Narrative Config

In `src/features/narrative/config/narrativeConfig.ts`, set:

- `ai.mode = 'openaiResponses'`
- `ai.openAiResponses.apiKey`
- optional `ai.openAiResponses.model` (default: `gpt-4.1-mini`)

Or provide runtime values via globals (recommended in app bootstrap):

- `global.__NARRATIVE_ENV__ = 'development' | 'staging' | 'production'`
- `global.__NARRATIVE_SECRETS__ = { openAiApiKey: '...', customHttpApiKey: '...' }`

Example:

```ts
export const narrativeConfig = {
  ai: {
    mode: 'openaiResponses',
    openAiResponses: {
      apiKey: 'sk-...',
      model: 'gpt-4.1-mini',
      timeoutMs: 12000,
    },
    customHttp: {
      endpoint: '',
      apiKey: '',
      timeoutMs: 8000,
    },
  },
};
```

## 2) Request behavior

The app calls:

- `POST https://api.openai.com/v1/responses`

It sends your property + neighborhood payload and expects JSON-only text:

```json
{
  "variants": [
    {
      "mlsHeadline": "...",
      "mlsDescription": "...",
      "instagramCaption": "...",
      "xPost": "...",
      "hashtags": ["#..."]
    }
  ]
}
```

If the API fails, times out, or returns invalid JSON, the app automatically falls back to local generation.

## 3) Security recommendation

For production, avoid shipping raw provider keys in mobile clients. Route requests through your backend and keep provider keys server-side.
