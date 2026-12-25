# TuitionSetu

**Turn a private tutor's class notes into WhatsApp updates for parents — written by an open-weight model on the tutor's own laptop, and checked by code before anything is sent.**

![A typed note about five students becomes WhatsApp updates: Riya's in Bengali streams in, a wrong number is flagged, and the tutor approves and sends](docs/demo.gif)

Mita teaches Maths to 30 children from home. After each batch she jots shorthand like `Riya ch5 test 14/20 careless in algebra, missed HW twice; Arjun absent`. On Sunday evening she spends two hours turning a week of those notes into a message for every parent, in English, Bengali or Hindi.

TuitionSetu does the Sunday part:

1. **She types the note as she always does**, on her phone or laptop, right after class.
2. **The laptop reads it** with a local model: who each line is about, scores, homework, attendance. Anything it isn't sure of (a name it doesn't know, a score without a total) waits in **Needs you**; it never guesses.
3. **On report day it writes each parent's update** in the parent's language and checks it against her notes: every number must come from them, no other child may be named, and the language must be right. A number the model made up is highlighted and blocks approval until she edits the update (the check runs again) or, if it's right after all, dismisses the warning. A dismissal is recorded and can be undone.
4. **She reads, approves and taps Send on WhatsApp.** WhatsApp opens with the message ready; she presses Send herself.

Children's details never leave the laptop. There is no cloud account, no API key and no per-message cost, unless you [choose OpenAI or Anthropic](#use-openai-or-anthropic-instead) as the AI.

## Quick start (macOS or Linux)

You need **[Node.js](https://nodejs.org/en/download) 22 or newer** and **[Ollama](https://ollama.com/download)**. Then:

```bash
git clone https://github.com/souptik4572/tuition-setu.git && cd tuition-setu && ./setup.sh
./start.sh
```

Open **http://localhost:3000** and the setup wizard walks you through your name, a PIN, a check of the AI engine and your students.

`./setup.sh` checks Node and Ollama, installs packages, creates `.env.local`, downloads the AI model (about 6.6 GB, once), creates the database and builds the app. It asks whether to add six fictional sample students to try things out. It's safe to run again, and running it after `git pull` applies the update. Flags: `--yes` (no questions), `--skip-models`, `--lan`.

![./setup.sh on a fresh clone, 17 seconds with the model already downloaded](docs/setup.gif)

### Use it from your phone

```bash
./start.sh --lan
```

It prints an address such as `http://192.168.1.20:3000`. Open it on a phone on the same Wi-Fi and sign in with your PIN. The phone talks only to the laptop; the laptop talks only to Ollama on itself.

The **Phone** page in the app walks through it step by step for iPhone and Android: it shows this laptop's exact address, says whether phones can reach it yet, and covers adding it to the home screen and what to do if it doesn't open.

### The phone app (Android and iPhone)

`mobile/` is a React Native app that uses the same server and database as the web app. On top of what the web app does, it can take spoken notes, read a photo of your register, pick a parent from your contacts, remind you after class, lock with your fingerprint, and save a backup. The AI still runs on the laptop.

You need Node 22+ and, for Android, the Android SDK (`ANDROID_HOME`) and Java 17 or later; for iPhone, a Mac with Xcode. Install the root packages first (`./setup.sh`), because the app shares code from `lib/`.

```bash
./start.sh --lan            # on the laptop: serves the phone
cd mobile
npm install
npm run android             # or: npm run ios
```

Open the app, type the address the laptop shows, and enter your PIN. In the Android emulator the laptop is `10.0.2.2:3000`. Checks: `npm run typecheck` and `npm test` in `mobile/`.

Two limits: over your Wi-Fi the app talks to the laptop with plain HTTP, like the browser does, so use a network you trust; and "Say it" listens only where the phone can understand speech by itself (Android 13 or later with that language downloaded, or a recent iPhone). Otherwise it says so and never sends your voice anywhere.

### Put a backup back

A backup is a full copy of the database. Stop TuitionSetu, keep a copy of the current `data/tuition-setu.db`, delete `data/tuition-setu.db-wal` and `data/tuition-setu.db-shm` if they are there, save the backup as `data/tuition-setu.db`, and run `./start.sh`.

### Choose the AI models

Models are set in `.env.local`. Edit it and restart TuitionSetu; no rebuild is needed. Pull a model first with `ollama pull <name>`.

```bash
MODEL_EXTRACT=qwen3.5:9b                 # reads your notes (default gemma4:latest)
MODEL_DRAFT=gemma4:latest                # writes the parent updates (default gemma4:latest)
MODEL_QUALITY_DRAFT=gemma4:12b           # the larger writing model offered by quality mode
MODEL_ALTERNATES=qwen3.5:9b,gemma4:e4b   # "Try the other model" for a note that couldn't be read
```

If a named model isn't installed, the setup wizard and the note show the exact `ollama pull` command, and the note is read as soon as the model is there.

### Use OpenAI or Anthropic instead

The AI can run at OpenAI or Anthropic instead of on the laptop, for a slow laptop or better writing. **This changes the privacy promise:** your class notes and register photos are sent to that company, with students' names, classes, marks and your notes for messages. The database stays on the laptop, and parents' names and phone numbers aren't sent unless you write them in a note. The web app and the phone app both say so while it's on.

Get a key from [OpenAI](https://platform.openai.com/api-keys) or [Anthropic](https://platform.claude.com/keys/api-keys), then set these in `.env.local` and restart. On a new install, run `cp .env.example .env.local` first, then `./setup.sh`. Ollama isn't needed.

```bash
AI_PROVIDER=openai                       # or anthropic
OPENAI_API_KEY=...                       # or ANTHROPIC_API_KEY
OPENAI_MODEL=gpt-6-luna                  # or ANTHROPIC_MODEL=claude-haiku-5-5
```

Those two are the defaults, each company's cheapest current model. The model does every task, so it must read images, and an OpenAI one must be a reasoning model. `MODEL_EXTRACT`, `MODEL_DRAFT` and `MODEL_VISION` choose a different one for a single task; clear any Ollama names there first. `npm run eval` scores whichever provider is set.

## How it works

```mermaid
flowchart LR
  A[Typed note] --> B["S4 Extract 🤖<br/>who · scores · homework"]
  B --> C["S5 Validate (code)<br/>every number is in the note"]
  C --> D["S6 Resolve names (code)<br/>exact · nickname · close spelling"]
  D -->|unsure| N[Needs you]
  N --> D
  D --> E["S7 Facts (code)<br/>scores · % · trend"]
  E --> F["S8 Draft 🤖<br/>body only, parent's language"]
  F --> G["S9 Guard (code)<br/>numbers · names · language"]
  G --> H["S10 Assemble (code)<br/>title · greeting · sign-off"]
  H --> I["Tutor reviews<br/>edit · dismiss a flag · approve"] --> J[WhatsApp]
```

**The model writes; code checks.** Two model calls do the language work: reading shorthand and writing a warm paragraph in Bengali. Everything a parent could act on is code: the numbers, the names, the percentages and the trend are worked out from the notes, and the guard compares every number in the draft with them, including Bengali and Devanagari digits. The greeting, fee reminder and sign-off come from templates, never from the model.

```
 Phone (browser, same Wi-Fi)          Laptop
 ┌─────────────────────────┐   LAN   ┌──────────────────────────────────────┐
 │ Type a note             │ ──────▶ │ Next.js server                       │
 │ Review · Send on WhatsApp│        │  ├─ pipeline (lib/pipeline)          │
 └───────────┬─────────────┘        │  ├─ SQLite  data/tuition-setu.db     │
             │ wa.me link            │  └─ Ollama at 127.0.0.1:11434        │
             ▼                       │      (open-weight models)            │
        WhatsApp app                 └──────────────────────────────────────┘
```

**Choosing the model by measurement.** `npm run eval` runs the real extract, validate and resolve code over ten sample notes (Hinglish, Bengali in English letters, nicknames, misspelt names, a date that looks like a score, an unknown student):

| Model | Students | Scores | Names copied as written | Median time |
|---|---|---|---|---|
| `gemma4:latest` (default) | 100% | 100% | 91.3% | 7.8 s |
| `qwen3.5:9b` | 100% | 100% | 82.6% | 23.7 s |

Both with extract prompt v2, on a 16 GB Mac. Every run is in [evals/results](./evals/results/summary.md).

- **Privacy:** the server listens on `127.0.0.1` unless you start it with `--lan`; every page needs the PIN; with Ollama, the app makes no internet requests at runtime (fonts are bundled at build time); AI runs log timings and token counts, never note or message text. If the AI engine is ever pointed at another machine, the home screen shows a red warning.
- **If the AI engine is off,** notes still save instantly and are read automatically once it's back.
- **Stack:** Next.js 16, React 19, TypeScript, Tailwind CSS, Drizzle ORM with SQLite, Zod, Ollama.

## Everyday commands

| Command | Does |
|---|---|
| `./start.sh` / `./start.sh --lan` | Start TuitionSetu (and Ollama, if it isn't running), reinstalling packages and rebuilding first if they changed |
| `npm run reset-pin` | Choose a new PIN or passphrase on the laptop; every device is signed out |
| `npm test` | Run the tests |
| `npm run eval -- --model <name>` | Score how well a model reads the sample notes in `evals/fixtures` ([results](./evals/results/summary.md)) |
| `npm run dev` | Development server |

## Status

Built for DEV's Hacktoberfest 2026 Open-Source AI Challenge (Week 2, "Side Hustle"). This is the local version's MVP: setup, students, typed notes, Needs you, drafting with the guard, the weekly review and WhatsApp sending. Not built yet: photos of the register, a settings page and Windows scripts. The hosted version is being built: `APP_MODE=hosted` already has email sign-in and an online database, but it isn't ready to go online. The Bengali and Hindi message templates still need a native speaker's review.

The latest QA pass is in [docs/qa-2026-10-17.md](./docs/qa-2026-10-17.md).

[SPEC.md](./SPEC.md) describes the full product: the pipeline rules, prompts, data model and the hosted design.

## License

[Apache 2.0](./LICENSE)
