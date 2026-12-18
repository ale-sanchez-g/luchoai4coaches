import type { AIProvider } from '@/types';
import type { IconName } from '@/lib/icons';

export interface ProviderDefinition {
  id: AIProvider;
  name: string;
  logo: IconName;
}

/** The AI companies LuchoAI4Coaches sends questions to: only Google, for the free trial. */
export const PROVIDERS: ProviderDefinition[] = [
  { id: 'gemini', name: 'Google Gemini', logo: 'sparkles' },
];

// The cheapest Gemini model: every free question and plan runs on it so the shared key lasts.
export const FREE_MODEL = 'gemini-3.5-flash-lite';

export function getProvider(id: AIProvider): ProviderDefinition {
  const p = PROVIDERS.find((x) => x.id === id);
  if (!p) throw new Error(`Unknown provider: ${id}`);
  return p;
}
