# LuchoAI ⚽

Football coaching help for parents and other volunteers who coach a youth team, often with no
football background. LuchoAI makes 4-week session plans that fit your squad size, session length
and kit, answers coaching questions, and suggests game ideas, powered by your choice of AI
provider. It is for the adult coach: nothing about an individual child is ever stored.

Live: **https://ale-sanchez-g.github.io/luchoai4coaches/**

![LuchoAI home page](public/screenshot-home.png)

The home page explains how LuchoAI works in four steps (switch on your AI assistant, tell us about
your team, get a plan you can run, ask when you are stuck), says which parts need an AI key, and
answers coaches' questions. It also has a short video tour recorded from the real app.

## Features

- **Session plans** — A 4-week block made for your players' age, your squad size, session length and kit. Every drill says how to organise the group. Save up to 5 plans
- **Ask the coach** — Ask what to run on Saturday, how to handle a child who will not join in, or how to share playing time fairly. It only talks football coaching, and points you to your club's welfare officer and safeguarding steps when you are worried about a child
- **Game ideas** — Four new games every Monday (everyone with a ball, pairs, the whole group and something new) plus a match-day mission, following what you want to work on (no AI key needed)
- **Your team** — One short form: age, squad size, level, how much you have coached, session length, kit and goals. There is no place for a child's name
- **Privacy** — A plain-language page on what is saved on the device, what is sent to the AI company and where, with a button that deletes everything LuchoAI saved
- **Multi-provider AI** — Choose from Anthropic Claude, OpenAI GPT, Google Gemini, or Hugging Face models

## Where it came from

This app started as a branch of [luchoAI](https://github.com/ale-sanchez-g/luchoAI), the
single-player app for young footballers, and keeps its git history. Both sites are served from
`ale-sanchez-g.github.io`, so they share one browser storage: this app saves everything under its
own `luchoai4coaches_` keys and never reads or deletes what the single-player app saved.

![AI Coach setup screen](public/screenshot-coach.png)

## AI Providers

LuchoAI supports four AI providers. You choose your provider and model on first launch; your API key is stored only in your browser.

| Provider | Models | Get a key |
|---|---|---|
| Anthropic (Claude) | Claude Opus 4.8, Sonnet 4.6, Haiku 4.5 | [console.anthropic.com](https://console.anthropic.com) |
| OpenAI (GPT) | GPT-4o, GPT-4o mini, GPT-4 Turbo | [platform.openai.com](https://platform.openai.com) |
| Google Gemini | Gemini 2.0 Flash, 1.5 Pro, 1.5 Flash | [aistudio.google.com](https://aistudio.google.com) |
| Hugging Face | gpt-oss 120B, gpt-oss 20B, Llama 3.1 8B | [huggingface.co/settings/tokens](https://huggingface.co/settings/tokens) |

Hugging Face requests run on [Inference Providers](https://huggingface.co/docs/inference-providers), which bill against your account's monthly credits (free accounts get a small allowance). Llama 3.1 8B is gated: accept Meta's licence on its model page before using it.

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000), choose your AI provider, select a model, and enter your API key to start.

### Try a change before you deploy it

```bash
npm run preview            # this computer: http://localhost:4173/luchoai4coaches/
npm run preview -- --host  # also prints an address for a phone on the same Wi-Fi
```

This builds the site exactly as the deploy does and serves it at the same addresses as GitHub
Pages, so you can click through a change before pushing to `main`. Nothing is published. The
"Try it free" button only appears if `GEMINI_KEY` is set when you run it.

### Re-record the home page video

```bash
NODE_ENV=production NEXT_PUBLIC_BASE_PATH= npm run build && npm run tour-video
```

The tour is recorded from the real app in a browser, with canned AI replies (no key, no real AI
calls). It needs [ffmpeg](https://ffmpeg.org) and writes `public/video/how-luchoai-works.mp4`
plus its poster. Re-record it whenever a screen it shows changes. The recording then checks that
the voice-over and captions are in sync (`node e2e/tour-video-sync.mjs` runs that check alone).

**The voice-over.** Each caption is read out by an AI voice: Kokoro-82M, an open text-to-speech
model from Hugging Face (Apache-2.0), with its British `bf_emma` voice. The words live once, in
`scripts/tour-voice/lines.json` (one line = one caption = one recording), and the recordings are
committed in `scripts/tour-voice/clips/`, so re-recording the video after a screen change needs
no Python. After editing a line, record the voice again, check it, then re-record the video:

```bash
# Once per machine (Python 3.12): about 1.3 GB with the Whisper model, downloaded on first check
python3.12 -m venv ~/tour-voice && . ~/tour-voice/bin/activate
pip install kokoro-onnx==0.6.1 soundfile==0.14.0 faster-whisper==1.2.1
mkdir -p ~/kokoro/voices
B=https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/resolve/1939ad2a8e416c0acfeecc08a694d14ef25f2231
curl -fL -o ~/kokoro/model.onnx "$B/onnx/model.onnx"
curl -fL -o ~/kokoro/voices/bf_emma.bin "$B/voices/bf_emma.bin"

python scripts/tour-voice/generate.py --phonemes   # read how each line will be said
python scripts/tour-voice/generate.py              # one MP3 per line, and its length
HF_HUB_DISABLE_XET=1 python scripts/tour-voice/check_speech.py   # Whisper hears every word
NODE_ENV=production NEXT_PUBLIC_BASE_PATH= npm run build && npm run tour-video
HF_HUB_DISABLE_XET=1 python scripts/tour-voice/check_speech.py --video public/video/how-luchoai-works.mp4
```

The downloads need `huggingface.co` and its file host `us.aws.cdn.hf.co`. Fix a word the voice
says wrongly with `SPOKEN` (a respelling, such as "IQ" read as "eye-Q") or `PHONEMES` in
`generate.py`; the captions keep the written form.

## Architecture

Fully static Next.js site — no server. All AI calls go directly from the browser to the provider's API using the key you enter. The multi-provider routing lives in `src/lib/claude.ts`; provider definitions (models, key validation, hints) are in `src/lib/providers.ts`.

```
src/lib/
  claude.ts      # Unified AI client — dispatches to the right provider SDK
  providers.ts   # Provider + model definitions (name, logo, key hints)
  storage.ts     # localStorage helpers — provider config, team profile, saved plans
```

## Environment Variables

No server-side secrets. For local development, create `.env.local` (gitignored):

```
NEXT_PUBLIC_ANTHROPIC_API_KEY=sk-ant-...   # pre-fills the API key field for Anthropic
NEXT_PUBLIC_BASE_PATH=                      # leave empty for local dev
```

## Deploy

This app is deployed as a static site on GitHub Pages. Enable GitHub Pages in repo **Settings → Pages → Source: GitHub Actions**, then push to `main`: the Deploy workflow runs after CI passes on `main` (or run it by hand from the Actions tab).

Live URL: `https://ale-sanchez-g.github.io/luchoai4coaches/`

The "Try it free" button (5 questions and 2 session plans, all on the cheapest Gemini model) only
appears when the build has a Gemini key: add it as the repository secret `GEMINI_KEY` (the older
name `GEMINI_FREE_API_KEY` still works) (**Settings → Secrets and variables → Actions**), restrict
the key to the `https://ale-sanchez-g.github.io/luchoai4coaches/*` referrer and give it a low
quota. Without it the site works with each coach's own AI key.

## Dependency security (Project Sentinel)

A weekly workflow finds vulnerable dependencies, traces where they are used, applies patch/minor
fixes, runs the full validation (unit tests with per-test coverage attribution, lint, build, e2e
browser scripts, audits) and decides deterministically, without AI, whether the pull request can
auto-merge, needs review by the owners of the impacted files, or is blocked.
See [docs/sentinel](./docs/sentinel/README.md).

## Development

See [CLAUDE.md](./CLAUDE.md) for full architecture, conventions, and AI integration details.
