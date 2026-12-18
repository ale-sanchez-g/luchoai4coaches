# LuchoAI ⚽

Football coaching help for parents and other volunteers who coach a youth team, often with no
football background. LuchoAI makes 4-week session plans that fit your squad size, session length
and kit, answers coaching questions, and suggests game ideas. The AI runs on Google Gemini as a
free trial, with a coach subscription coming soon. It is for the adult coach: nothing about an
individual child is ever stored.

Live: **https://ale-sanchez-g.github.io/luchoai4coaches/**

![LuchoAI home page](public/screenshot-home.png)

The home page explains how LuchoAI works in four steps (switch on your AI assistant, tell us about
your team, get a plan you can run, ask when you are stuck), says which parts are free, and
answers coaches' questions. It also has a short video tour recorded from the real app.

## Features

- **Session plans** — A 4-week block made for your players' age, your squad size, session length and kit. Every drill says how to organise the group. Save up to 5 plans
- **Ask the coach** — Ask what to run on Saturday, how to handle a child who will not join in, or how to share playing time fairly. It only talks football coaching, and points you to your club's welfare officer and safeguarding steps when you are worried about a child
- **Game ideas** — Four new games every Monday (everyone with a ball, pairs, the whole group and something new) plus a match-day mission, following what you want to work on (always free)
- **Your team** — One short form: age, squad size, level, how much you have coached, session length, kit and goals. There is no place for a child's name
- **Privacy** — A plain-language page on what is saved on the device, what is sent to the AI company and where, with a button that deletes everything LuchoAI saved
- **Free trial** — 5 coach questions and 2 session plans per browser on Google Gemini, with no sign-up and no AI key
- **Subscriptions (coming soon)** — A page describing the coach subscription (more than 5 saved plans, longer chats). Nothing is on sale yet

## Where it came from

This app started as a branch of [luchoAI](https://github.com/ale-sanchez-g/luchoAI), the
single-player app for young footballers, and keeps its git history. Both sites are served from
`ale-sanchez-g.github.io`, so they share one browser storage: this app saves everything under its
own `luchoai4coaches_` keys and never reads or deletes what the single-player app saved.

![Free trial start screen](public/screenshot-coach.png)

## The AI

Coaches no longer bring their own AI key. Every question and plan goes to Google Gemini on the
cheapest model (`gemini-3.5-flash-lite`), using a key baked into the build from the `GEMINI_KEY`
secret, and each browser gets 5 questions and 2 plans. An AI key saved by an older version is
deleted the next time the coach opens. The Anthropic, OpenAI and Hugging Face code in
`src/lib/claude.ts` is kept for the coming subscription, but no screen reaches it.

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and tap **Start free**. The AI coach needs
`GEMINI_KEY` in `.env.local` (see below); without it the start screen says the coach is off.

### Try a change before you deploy it

```bash
npm run preview            # this computer: http://localhost:4173/luchoai4coaches/
npm run preview -- --host  # also prints an address for a phone on the same Wi-Fi
```

This builds the site exactly as the deploy does and serves it at the same addresses as GitHub
Pages, so you can click through a change before pushing to `main`. Nothing is published. The
AI coach only works if `GEMINI_KEY` is set when you run it.

### Re-record the home page video

```bash
NODE_ENV=production NEXT_PUBLIC_BASE_PATH= GEMINI_KEY=AIza-tour npm run build && npm run tour-video
```

The tour is recorded from the real app in a browser, with canned AI replies (a stand-in key, no
real AI calls). It needs [ffmpeg](https://ffmpeg.org) and writes `public/video/how-luchoai-works.mp4`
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
NODE_ENV=production NEXT_PUBLIC_BASE_PATH= GEMINI_KEY=AIza-tour npm run build && npm run tour-video
HF_HUB_DISABLE_XET=1 python scripts/tour-voice/check_speech.py --video public/video/how-luchoai-works.mp4
```

The downloads need `huggingface.co` and its file host `us.aws.cdn.hf.co`. Fix a word the voice
says wrongly with `SPOKEN` (a respelling, such as "IQ" read as "eye-Q") or `PHONEMES` in
`generate.py`; the captions keep the written form.

## Architecture

Fully static Next.js site — no server. All AI calls go directly from the browser to Google Gemini with the free-trial key baked into the build. The AI client lives in `src/lib/claude.ts`; provider and model definitions are in `src/lib/providers.ts`.

```
src/lib/
  claude.ts      # AI client: free-trial counting, guardrails, then the provider SDK
  providers.ts   # Provider + model definitions (name, logo, key hints)
  storage.ts     # localStorage helpers — free-trial setup, team profile, saved plans
```

## Environment Variables

No server-side secrets. For local development, create `.env.local` (gitignored):

```
GEMINI_KEY=AIza...                          # the free-trial key; without it the AI coach is off
NEXT_PUBLIC_BASE_PATH=                      # leave empty for local dev
```

## Deploy

This app is deployed as a static site on GitHub Pages. Enable GitHub Pages in repo **Settings → Pages → Source: GitHub Actions**, then push to `main`: the Deploy workflow runs after CI passes on `main` (or run it by hand from the Actions tab).

Live URL: `https://ale-sanchez-g.github.io/luchoai4coaches/`

The AI coach (5 questions and 2 session plans per browser, on the cheapest Gemini model) only
works when the build has a Gemini key: add it as the repository secret `GEMINI_KEY` (the older
name `GEMINI_FREE_API_KEY` still works) (**Settings → Secrets and variables → Actions**), restrict
the key to the `https://ale-sanchez-g.github.io/luchoai4coaches/*` referrer and give it a low
quota. Without it the plans and coach pages say the AI coach is off; game ideas still work.

## Dependency security (Project Sentinel)

A weekly workflow finds vulnerable dependencies, traces where they are used, applies patch/minor
fixes, runs the full validation (unit tests with per-test coverage attribution, lint, build, e2e
browser scripts, audits) and decides deterministically, without AI, whether the pull request can
auto-merge, needs review by the owners of the impacted files, or is blocked.
See [docs/sentinel](./docs/sentinel/README.md).

## Development

See [CLAUDE.md](./CLAUDE.md) for full architecture, conventions, and AI integration details.
