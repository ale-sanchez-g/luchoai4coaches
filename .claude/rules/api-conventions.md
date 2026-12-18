# API Conventions

## Architecture Note

LuchoAI is a fully static site (Next.js static export for GitHub Pages). There are **no server-side API routes**. All AI calls go directly from the browser to Google Gemini, on the free-trial key baked into the build.

## AI Usage

- All AI calls live in `src/lib/claude.ts`. Coaches can no longer bring their own key: every
  call is a free-trial call (`withFreeAllowance`), on Gemini with the baked-in key
- Model: `FREE_MODEL` in `src/lib/providers.ts` — change it there only, not scattered across files
- The Anthropic, OpenAI and Hugging Face paths in `claude.ts` stay for the coming subscription;
  no screen reaches them (`dangerouslyAllowBrowser: true` still applies to the Anthropic client)
- Always handle errors with user-friendly messages; never leak raw API errors to the UI
- Max tokens: 1024 for chat, 2048 for training plan generation

## Data Flow

```
User input → Component state → lib/claude.ts → guardrails screen → AI provider
           → guardrails screen → Component state → UI
```

A message the guardrails screen blocks never reaches the provider: `sendMessage` returns the
coach's redirect instead (see `src/lib/guardrails.ts`).

## localStorage Schema

All persistence is via `localStorage` through `src/lib/storage.ts`. Every key starts with
`luchoai4coaches_` (`STORAGE_PREFIX`): the single-player LuchoAI app is served from the same
`ale-sanchez-g.github.io` origin and owns the `luchoai_*` keys, so this app never touches them.

| Key | Type | Purpose |
|-----|------|---------|
| `luchoai4coaches_api_key` | `string` | Legacy: an Anthropic key saved by older versions. Never written now; deleted when read |
| `luchoai4coaches_provider_config` | `JSON` | `AIProviderConfig` with `free: true` and no key, saved by "Start free". An older own-key setup is deleted when read |
| `luchoai4coaches_team_profile` | `JSON` | Serialised `TeamProfile`: team name (optional), age, squad size, level, coach experience, session minutes, equipment, goals. No child names |
| `luchoai4coaches_saved_plans` | `JSON` | `SavedPlan[]`, newest first, max 5. A sixth save is refused until the player removes one |
| `luchoai4coaches_free_questions_used` | `number` | Free Gemini questions spent (limit 5) |
| `luchoai4coaches_free_plans_used` | `number` | Free training plans spent (limit 2) |

Every key must be described on the privacy page (`src/lib/privacy.ts`, checked by
`privacy.test.ts`). "Delete my LuchoAI data" (`clearCoachData`) removes them all except the
two free-trial counts, which say nothing about the player and keep the free trial fair.

## Error Handling

- Wrap all `claude.ts` calls in try/catch at the component level
- Show inline error messages in the UI — never `alert()` or `console.error` only
- When the free trial is used up, the error links to `/subscribe` (`SUBSCRIBE_LINK`)
