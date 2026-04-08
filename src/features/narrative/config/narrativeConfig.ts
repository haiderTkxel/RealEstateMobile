import {
  resolveNarrativeEnvironment,
  resolveNarrativeSecrets,
  resolveNarrativeSettings,
} from './runtimeEnv';
export type AiMode = 'disabled' | 'openaiResponses' | 'customHttp';

export type NarrativeConfig = {
  ai: {
    mode: AiMode;
    openAiResponses: {
      apiKey: string;
      model: string;
      timeoutMs: number;
    };
    customHttp: {
      endpoint: string;
      apiKey?: string;
      timeoutMs: number;
    };
  };
};

function resolveModeForEnvironment(): AiMode {
  const env = resolveNarrativeEnvironment();
  const secrets = resolveNarrativeSecrets();

  if (env === 'development') {
    return secrets.openAiApiKey ? 'openaiResponses' : 'disabled';
  }
  if (env === 'staging') {
    return 'customHttp';
  }
  return 'customHttp';
}

export function createNarrativeConfig(): NarrativeConfig {
  const secrets = resolveNarrativeSecrets();
  const settings = resolveNarrativeSettings();
  const mode = resolveModeForEnvironment();

  return {
    ai: {
      mode,
      openAiResponses: {
        apiKey: secrets.openAiApiKey ?? '',
        model: settings.openAiModel || 'gpt-4.1-mini',
        timeoutMs: 12000,
      },
      customHttp: {
        endpoint: settings.customHttpEndpoint || '',
        apiKey: secrets.customHttpApiKey ?? '',
        timeoutMs: 8000,
      },
    },
  };
}

export const narrativeConfig = createNarrativeConfig();
