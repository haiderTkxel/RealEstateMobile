import {
  NARRATIVE_ENV,
  NARRATIVE_HTTP_API_KEY,
  NARRATIVE_HTTP_ENDPOINT,
  OPENAI_API_KEY,
  OPENAI_MODEL,
} from '@env';

export type NarrativeEnvironment = 'development' | 'staging' | 'production';

type RuntimeNarrativeSecrets = {
  openAiApiKey?: string;
  customHttpApiKey?: string;
};

type RuntimeNarrativeSettings = {
  openAiModel?: string;
  customHttpEndpoint?: string;
};

type RuntimeGlobals = {
  __NARRATIVE_ENV__?: NarrativeEnvironment;
  __NARRATIVE_SECRETS__?: RuntimeNarrativeSecrets;
};

function readNodeLikeEnv(key: string): string | undefined {
  const maybeProcess = globalThis as typeof globalThis & {
    process?: { env?: Record<string, string | undefined> };
  };
  return maybeProcess.process?.env?.[key];
}

function readGlobal<T extends keyof RuntimeGlobals>(key: T): RuntimeGlobals[T] {
  const runtime = globalThis as typeof globalThis & RuntimeGlobals;
  return runtime[key];
}

export function resolveNarrativeEnvironment(): NarrativeEnvironment {
  const fromGlobal = readGlobal('__NARRATIVE_ENV__');
  if (
    fromGlobal === 'development' ||
    fromGlobal === 'staging' ||
    fromGlobal === 'production'
  ) {
    return fromGlobal;
  }

  const fromEnv = NARRATIVE_ENV || readNodeLikeEnv('NARRATIVE_ENV');
  if (
    fromEnv === 'development' ||
    fromEnv === 'staging' ||
    fromEnv === 'production'
  ) {
    return fromEnv;
  }

  return __DEV__ ? 'development' : 'production';
}

export function resolveNarrativeSecrets(): RuntimeNarrativeSecrets {
  const globalSecrets = readGlobal('__NARRATIVE_SECRETS__');
  return {
    openAiApiKey:
      globalSecrets?.openAiApiKey ??
      OPENAI_API_KEY ??
      readNodeLikeEnv('OPENAI_API_KEY') ??
      '',
    customHttpApiKey:
      globalSecrets?.customHttpApiKey ??
      NARRATIVE_HTTP_API_KEY ??
      readNodeLikeEnv('NARRATIVE_HTTP_API_KEY') ??
      '',
  };
}

export function resolveNarrativeSettings(): RuntimeNarrativeSettings {
  return {
    openAiModel: OPENAI_MODEL || readNodeLikeEnv('OPENAI_MODEL') || '',
    customHttpEndpoint:
      NARRATIVE_HTTP_ENDPOINT || readNodeLikeEnv('NARRATIVE_HTTP_ENDPOINT') || '',
  };
}
