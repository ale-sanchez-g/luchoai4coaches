'use client';

import { useStoredState } from '@/lib/use-stored-state';
import { getProviderConfig, getTeamProfile } from '@/lib/storage';
import { SKILL_LEVEL_LABELS } from '@/lib/team-profile';
import type { TeamProfile, AIProviderConfig } from '@/types';
import CoachChat from '@/components/CoachChat';
import FreeTrialStart from '@/components/FreeTrialStart';
import Header from '@/components/Header';
import Icon from '@/components/Icon';
import { getProvider } from '@/lib/providers';
import { useVisualViewportHeight } from '@/lib/use-visual-viewport-height';

export default function CoachPage() {
  const [providerConfig, setProviderConfig, ready] = useStoredState<AIProviderConfig | null>(
    getProviderConfig,
    null,
  );
  const [teamProfile] = useStoredState<TeamProfile | null>(
    getTeamProfile,
    null,
  );
  useVisualViewportHeight();

  if (!ready) return <div className="min-h-screen bg-gray-50" />;

  if (!providerConfig) {
    return <FreeTrialStart onStart={() => setProviderConfig(getProviderConfig())} />;
  }

  const providerDef = getProvider(providerConfig.provider);

  return (
    <div className="flex h-[var(--app-height,100dvh)] flex-col overflow-hidden bg-gray-50">
      <Header />
      <main className="mx-auto flex min-h-0 w-full max-w-2xl flex-1 flex-col bg-white shadow-sm">
        {/* Visually hidden: on screen the chat explains itself, but this and <main> give screen
            reader users somewhere to jump to past the header links (WCAG 2.4.1). */}
        <h1 className="sr-only">Chat with your coaching assistant</h1>
        <div className="flex flex-shrink-0 items-center justify-between gap-2 border-b bg-pitch-green/10 px-4 py-1.5">
          <p className="min-w-0 truncate text-xs font-medium text-pitch-dark">
            {teamProfile
              ? [
                  teamProfile.teamName || 'Your team',
                  `${teamProfile.squadSize} players, about ${teamProfile.age}`,
                  SKILL_LEVEL_LABELS[teamProfile.skillLevel].title,
                ].join(' · ')
              : 'Chatting with LuchoAI4Coaches'}
          </p>
          <span className="flex flex-shrink-0 items-center gap-1 text-xs text-pitch-dark">
            <Icon name={providerDef.logo} />
            <span className="sr-only sm:not-sr-only">Free trial · {providerDef.name}</span>
          </span>
        </div>
        <CoachChat providerConfig={providerConfig} teamProfile={teamProfile} />
      </main>
    </div>
  );
}
