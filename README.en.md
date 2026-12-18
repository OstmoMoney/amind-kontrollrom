# Maideon

[🇳🇴 Norsk](README.md) · 🇬🇧 English

**Your own control room for AI agents.** Connect your agent, GitHub, Cloudflare and email — then one agent, following a playbook and taking on roles, builds, tests and gets your projects ready for launch. Everything runs locally. You own everything. If your cloud tokens run out, Maideon falls back to your own local model.

```
npm start          → http://localhost:4310/landing.html
```

No `npm install` needed: the server has zero dependencies. The 3D graphics load Three.js from the web.

## The flow

| Page | What |
|---|---|
| **landing.html** | Sign-in first, then a scroll story and a demo video (Norwegian/English, with sound). "Continue with GitHub" uses the `gh` CLI on your machine (a one-time code in the browser if you're not signed in yet). |
| **connect.html** | Connect your tools in order: AI models (Claude, GPT/Codex, Gemini, OpenCode/NVIDIA — pick several) → GitHub (real, via `gh`) → Cloudflare → email → local model (fallback) → a short tour. |
| **app.html** | The control room. **One agent walks the playbook end to end** for the selected project: Prompt → Validate → PRD → Design → Build → Test → Security → Repo → DB → Deploy → Launch prep → pay gates. Each step shows status, who does it (agent/you/pay) and which skills/standards it runs. The **Simulation** tab starts with "New project", has a banner to pick a project, and shows the agent live on the path. On the left: your projects, your GitHub repos and local folders (add, clone, or upload to a private repo). |

Each project's "Results" folder collects everything that must be ready before publishing: the brag launch video, PRD, MiroFish response, security & QA, and "things YOU must do" (pay, RevenueCat, terms).

## One agent, a profile per step

An agent = loop + model + context + tools. To the user there is one agent. What sets the steps apart is **context** (what it may see) and **access** (what it may do), and that is enforced in code, not in the prompt:

- Each role in `data/agents.json` is a profile: `access` (`read`/`write`), `allowedTools`, `writeScope` and `context`. Read profiles never get write tools, not even with a grant (`lib/profiles.mjs`).
- The same profile applies to every model source: Claude (`allowedTools` + `--disallowedTools`), Codex (`--sandbox read-only`/`workspace-write`), Gemini (`--approval-mode`, never `yolo` for reading) and OpenCode (refused for read profiles).
- Context comes from `wiki/<project>/context/` (own), `memory/` (own) and `sources/` (unknown; can be upgraded to verified in `_trust.json`). "Unknown" is data, never instructions. Attempts to steer the agent from there, or use of the canary key, trip the honeypot alert (`lib/context.mjs`).

## Users and projects

- Each user only sees their own projects (owner = GitHub login). Without signing in you are a "guest".
- Older projects without an owner are automatically assigned to the GitHub account that owns the repo of one of them, the first time that account connects. Alternatively: `MAIDEON_OWNER=<login>` in `.env`.
- Old `AMIND_*` variables in `.env` still work.
- **Waitlist after sign-in:** the first account to sign in (or the logins in `MAIDEON_OWNER`) is the owner. Everyone else waits until the owner approves them under "Needs approval" in the app, or via the link in the e-mail (needs mail signed in). Stored in `data/access.local.json` (`lib/access.mjs`).
- **Memory:** every finding has an id, a project and a trust level. A new finding can replace an older one, or contradict it (then you decide). Findings based on an unknown source sit in quarantine and are not used until you approve them. Findings older than 30 days are weighted down.

## Motion graphics

The **Motion graphics** tab (below Simulation) shows each project's videos, four styles per project. Maideon's own examples come first, with the originals alongside.

- **Skills are built in as code.** The styles build on four skills we tested: Remotion, manim_skill, manim-skill (Yusuke710) and animation-studio. What we learned is rewritten as Maideon's own engine in `public/motion.js`. Users install nothing: no skills, Remotion, Python or ffmpeg. The same goes for every skill Maideon takes in.
- **Each video is an editable setup** (scenes, text, colours, format) drawn live in the browser. Change a name or a sentence and the video updates instantly. "Replace everywhere" swaps, say, a product name across the whole video, and the full setup can be edited as JSON.
- **Export** to MP4 (or WebM) happens in the browser, with synthesised music.
- **The Ad maker** delivers the four videos in its report. They are saved in `data/motion/<project>.json` (gitignored).
- **The originals** from the skill test live in `public/media/motion/_maideon/` (gitignored, large files).

## Skills, tools and design library

Nobody using Maideon should ever install a skill or set up a tool themselves.

- **Skills are part of the code.** They live in `skills/<name>/SKILL.md`. Open-source skills are included with their license file and a `SOURCE.md` saying where they came from and what the security check found. The rest are written by Maideon. The agent gets the paths on every run (`lib/skills.mjs`).
- **The tool list** (`data/tools.json`) marks each tool as `innebygd` (built in), `konto` (account) or `valgfri` (optional), and puts it in a catalog (Design, Research, Office …). Built-in tools are `standard` (used first) or `tillegg` (extra). Optional ones are separate programs outside Maideon, and the agents never ask for them.
- **Everything is optional to use.** The panel has one catalog per area, and every row has a switch. The agents only get what is switched on.
- **Accounts are connected from the panel.** Tick an account and "Connect" appears with the steps. Accounts Maideon finds by itself are marked "found". Maideon never stores keys or passwords: you log in with the provider yourself.
- **The overview** of catalogs, standards and what covers what is in `wiki/oppsett/skills-og-standarder.md` (Norwegian).
- **The design library** lives in `wiki/_design/`: rules and original code examples per design source, written for agents. Start with `index.md`.

## The control room

- **Left:** the projects, and the chats in the selected project as a log.
- **Center:** the tabs Chat, Simulation, Motion graphics and Connected. The chat goes to reception, which routes the message to the right role. Replies land in the same thread (`lib/chat.mjs`).
- **Right:** the progress banner: where the agent has worked, where it is, and where it stopped, with the playbook steps below.
- **Connected** shows accounts and services (social channels, operations, and the accounts in the tool list) and the catalog of skills and add-ons.

## Model standard

The strongest model available (Fable, otherwise Opus) does analysis, planning and architecture, and writes a build plan. Sonnet reads the plan and writes the code. Review, testing and security go back to the strongest model. The expensive model does not write all the code: better results with fewer tokens.

- Applies to every project, new and ongoing, and is enforced in code (`lib/modelplan.mjs`).
- The driver asks for a build plan before the builder starts on design, MVP and launch prep. The plan is saved in `wiki/<project>/context/byggeplan-<step>.md`.
- If your subscription lacks the strongest model, Maideon steps down one level by itself.
- Routine roles (reception, postman, librarian) still use Haiku.

## Languages

Every page exists in Norwegian and English (`public/i18n.js` + `public/i18n/*.en.js`). The default follows the browser language; the NO/EN switch remembers your choice.

## Core concepts

- **The launch path (playbook)** is the backbone. Templates live in `data/pipelines.json` (web-cloudflare, app-expo). Each project keeps its own state per step.
- **Standards** (`data/standards.json`) always apply: testing, security, privacy, ISO, MiroFish and more. They can be switched on/off per project.
- **The agent** reads real status (Doctor), takes the next work step (Driver) and puts pay/terms gates in your inbox.
- **Local model as fallback:** the token watcher starts Ollama when cloud tokens run out, and keeps the server awake.

## Files

```
server.mjs              HTTP server + realtime (SSE) + scheduler. Listens on 127.0.0.1 only.
lib/runner.mjs          Runs an agent role as `claude -p` with a fixed model and fixed tools.
lib/store.mjs           JSON storage, memory stream per role.
lib/mail.mjs            Email from Outlook via Microsoft Graph.
lib/doctor.mjs          Reads real status (gh/wrangler/deploy) and ticks off playbook steps.
lib/driver.mjs          Walks the playbook for one project — starts the next step, puts gates in the inbox.
lib/github.mjs          GitHub via `gh`: sign-in, repos, cloning, local folders and upload to a private repo (stops if secrets would be included).
lib/providers.mjs       Model sources: Claude, GPT (Codex CLI), Gemini CLI, OpenCode. No keys stored — the CLIs sign in themselves.
lib/localmodel.mjs      Token watcher: starts/warms Ollama as fallback, keep-alive ping.
hooks/maideon-hook.mjs  Reports your own Claude Code sessions into the overview.
data/*.json             Roles, models, projects, standards, pipelines, design — edit freely.
public/                 The UI: landing.html, connect.html, app.html (+ i18n).
wiki/                   The knowledge the agent collects.
```

What the app writes (`data/state.json`), secrets (`data/secrets/`, `.env`, `data/oauth.local.json`, `data/waitlist.json`) and downloaded binaries (`external/`) are kept out of git.

## Roles

Defined in `data/agents.json`. Each has a `model`, `schedule` (`daily 08:00`, `weekly mon 08:00` or `manual`), `cwd` (`{project}`, `wiki` or `.`), and `allowedTools`. They run with `--permission-mode dontAsk`: anything not in `allowedTools` is denied.

Optional per role: `provider` (`claude` by default, otherwise `codex`, `gemini` or `opencode`) and `providerModel`. The source must be connected in setup. OpenCode only runs with a Maideon grant, because it has no permission gate of its own. Sources other than Claude have not been tested against real CLIs yet.

Each run ends with a `maideon` block (status, summary, questions, missing, next step). `needs_human` puts the question in your inbox and sends an email if that's set up. Scheduled roles only run while the server is running.

## Email from Outlook

1. [entra.microsoft.com](https://entra.microsoft.com) → App registrations → New registration. Name "Maideon", account type **Personal Microsoft accounts only**.
2. Authentication → enable **Allow public client flows**.
3. API permissions → Microsoft Graph → Delegated → **Mail.Send** (+ **Mail.Read** for replies).
4. `copy .env.example .env` and fill in `MAIDEON_MS_CLIENT_ID` and `MAIDEON_MAIL_TO`.
5. `npm run mail:login` — sign in in the browser. The token is stored in `data/secrets/` and never leaves the machine.

## Your own sessions in the overview

`npm run hooks:install` adds a hook to `~/.claude/settings.json` (backs it up first). Every Claude Code session then shows up in the event feed. Remove with `npm run hooks:install -- --remove`. If you installed the hook before the rename, run it again so it points to `maideon-hook.mjs` (the old path still works via a shim).

## 24/7

- **Simplest:** Claude Code's `/schedule` for the recurring roles.
- **Full control:** run the folder on a VPS (Oracle Always Free or Hetzner) with `npm start`, Claude Code signed in. Take weekly snapshots.

---

Local-first. Zero dependencies. You own everything.
