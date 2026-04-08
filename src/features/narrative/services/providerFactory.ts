import { AiMode, NarrativeConfig } from '../config/narrativeConfig';
import {
  AiNarrativeProvider,
  createHttpAiNarrativeProvider,
  createOpenAiResponsesNarrativeProvider,
  disabledAiNarrativeProvider,
} from './aiNarrativeProvider';

export function createAiNarrativeProvider(config: NarrativeConfig): AiNarrativeProvider {
  if (config.ai.mode === 'openaiResponses') {
    return createOpenAiResponsesNarrativeProvider({
      apiKey: config.ai.openAiResponses.apiKey,
      model: config.ai.openAiResponses.model,
      timeoutMs: config.ai.openAiResponses.timeoutMs,
    });
  }

  if (config.ai.mode === 'customHttp') {
    return createHttpAiNarrativeProvider({
      endpoint: config.ai.customHttp.endpoint,
      apiKey: config.ai.customHttp.apiKey,
      timeoutMs: config.ai.customHttp.timeoutMs,
    });
  }

  return disabledAiNarrativeProvider;
}

export function getAiStatusMessage(mode: AiMode): string {
  if (mode === 'openaiResponses') {
    return 'AI mode enabled: OpenAI Responses API is active with local fallback.';
  }
  if (mode === 'customHttp') {
    return 'AI mode enabled: Custom narrative API is active with local fallback.';
  }
  return 'AI mode disabled: update narrative config to enable an AI provider.';
}
