import {
  NarrativeOutputs,
  NarrativeRequestPayload,
} from '../../../narrative/types';

export type AiNarrativeProvider = (
  payload: NarrativeRequestPayload,
) => Promise<NarrativeOutputs[] | null>;

type HttpAiNarrativeProviderConfig = {
  endpoint: string;
  apiKey?: string;
  timeoutMs?: number;
};

type OpenAiResponsesProviderConfig = {
  apiKey: string;
  model?: string;
  timeoutMs?: number;
};

function normalizeHashtags(hashtags: unknown): string[] {
  if (!Array.isArray(hashtags)) {
    return [];
  }
  return hashtags.filter(tag => typeof tag === 'string').slice(0, 8);
}

function isNarrativeOutput(value: unknown): value is NarrativeOutputs {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.mlsHeadline === 'string' &&
    typeof candidate.mlsDescription === 'string' &&
    typeof candidate.instagramCaption === 'string' &&
    typeof candidate.xPost === 'string'
  );
}

function normalizeOutputs(raw: unknown): NarrativeOutputs[] {
  if (!Array.isArray(raw)) {
    return [];
  }

  return raw
    .filter(item => isNarrativeOutput(item))
    .map(item => ({
      ...item,
      hashtags: normalizeHashtags((item as { hashtags?: unknown }).hashtags),
    }));
}

export const disabledAiNarrativeProvider: AiNarrativeProvider = async () => null;

function extractTextFromResponsesApi(data: unknown): string | null {
  if (!data || typeof data !== 'object') {
    return null;
  }

  const root = data as {
    output_text?: unknown;
    output?: Array<{ content?: Array<{ text?: unknown }> }>;
  };

  if (typeof root.output_text === 'string' && root.output_text.trim()) {
    return root.output_text;
  }

  if (!Array.isArray(root.output)) {
    return null;
  }

  const textChunks: string[] = [];
  root.output.forEach(item => {
    item.content?.forEach(contentItem => {
      if (typeof contentItem.text === 'string') {
        textChunks.push(contentItem.text);
      }
    });
  });

  const merged = textChunks.join('\n').trim();
  return merged.length > 0 ? merged : null;
}

function parseAiVariantsFromText(rawText: string): NarrativeOutputs[] {
  try {
    const parsed = JSON.parse(rawText) as { variants?: unknown } | unknown[];
    const variants = Array.isArray(parsed)
      ? normalizeOutputs(parsed)
      : normalizeOutputs((parsed as { variants?: unknown }).variants);
    return variants;
  } catch {
    return [];
  }
}

export function createHttpAiNarrativeProvider(
  config: HttpAiNarrativeProviderConfig,
): AiNarrativeProvider {
  return async payload => {
    if (!config.endpoint) {
      return null;
    }

    const controller = new AbortController();
    const timeoutMs = config.timeoutMs ?? 8000;
    const timeout = setTimeout(() => controller.abort(), timeoutMs);

    try {
      console.info('[NarrativeAI] Custom HTTP request payload.', payload);
      const response = await fetch(config.endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(config.apiKey ? { Authorization: `Bearer ${config.apiKey}` } : {}),
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      if (!response.ok) {
        return null;
      }

      const data = await response.json();
      console.info('[NarrativeAI] Custom HTTP response received.', data);
      const variants = normalizeOutputs(
        (data as { variants?: unknown }).variants ?? data,
      );
      return variants.length > 0 ? variants : null;
    } catch {
      return null;
    } finally {
      clearTimeout(timeout);
    }
  };
}

export function createOpenAiResponsesNarrativeProvider(
  config: OpenAiResponsesProviderConfig,
): AiNarrativeProvider {
  return async payload => {
    if (!config.apiKey.trim()) {
      console.warn(
        '[NarrativeAI] OpenAI Responses provider skipped: missing API key.',
      );
      return null;
    }

    const controller = new AbortController();
    const timeoutMs = config.timeoutMs ?? 12000;
    const timeout = setTimeout(() => controller.abort(), timeoutMs);

    try {
      console.info('[NarrativeAI] OpenAI Responses request payload.', payload);
      console.info('[NarrativeAI] OpenAI Responses request started.', {
        model: config.model ?? 'gpt-4.1-mini',
        variantCount: payload.variantCount,
        property: payload.property,
      });
      const instructions =
        'You are a luxury real-estate copywriter. Return valid JSON only with shape {"variants":[...]} and no markdown. Each variant must include: mlsHeadline, mlsDescription, instagramCaption, xPost, hashtags (string array).';
      const userInput = [
        'Generate highly distinct property listing variants using this data:',
        JSON.stringify(payload),
        'Constraints:',
        '- Use neighborhood context (schools, restaurants, transit).',
        '- Adapt tone to property tier.',
        '- Keep mlsHeadline <= 120 chars.',
        '- Keep instagramCaption <= 280 chars.',
        '- Keep xPost <= 280 chars.',
        '- Return exactly variantCount variants.',
      ].join('\n');

      const response = await fetch('https://api.openai.com/v1/responses', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${config.apiKey}`,
        },
        body: JSON.stringify({
          model: config.model ?? 'gpt-4.1-mini',
          input: [
            { role: 'system', content: instructions },
            { role: 'user', content: userInput },
          ],
        }),
        signal: controller.signal,
      });

      if (!response.ok) {
        console.error('[NarrativeAI] OpenAI Responses request failed.', {
          status: response.status,
          statusText: response.statusText,
        });
        return null;
      }

      const data = await response.json();
      console.info('[NarrativeAI] OpenAI Responses raw response received.', data);
      const outputText = extractTextFromResponsesApi(data);
      if (!outputText) {
        console.error(
          '[NarrativeAI] OpenAI Responses parsing failed: empty output text.',
        );
        return null;
      }

      const variants = parseAiVariantsFromText(outputText);
      console.info('[NarrativeAI] OpenAI Responses parsed variants.', variants);
      if (variants.length === 0) {
        console.error(
          '[NarrativeAI] OpenAI Responses parsing failed: invalid JSON shape.',
        );
        return null;
      }

      console.info('[NarrativeAI] OpenAI Responses, Variants:', variants);
      return variants;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      console.error('[NarrativeAI] OpenAI Responses request error.', {
        message,
      });
      return null;
    } finally {
      clearTimeout(timeout);
    }
  };
}
