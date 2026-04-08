declare module '@env' {
  export const NARRATIVE_ENV: 'development' | 'staging' | 'production' | '';
  export const OPENAI_API_KEY: string;
  export const OPENAI_MODEL: string;
  export const NARRATIVE_HTTP_ENDPOINT: string;
  export const NARRATIVE_HTTP_API_KEY: string;
}
