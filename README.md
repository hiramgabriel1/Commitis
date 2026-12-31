<p align="center">
  <img src="docs/banner-en.svg" alt="Commitis: your year in GitHub, diagnosed" width="100%">
</p>

<p align="center"><b>English</b> · <a href="README.es.md">Español</a></p>

**Type any GitHub username. Get their 2026 back as a medical record:** blood type, electrocardiogram, emergency admissions, a diagnosis and a prescription nobody will follow.

No login. No database. Public data only.

**[Get your diagnosis at commitiss.vercel.app](https://commitiss.vercel.app/en)**

![Eight pages from the medical record of @hiramgabriel1](docs/story-en.png)

<p align="center"><i>A real patient. The author, in fact.</i></p>

## What the exam covers

| Test | What it finds |
|---|---|
| **Blood test** | Your type is your main language. TypeScript+ is very common. |
| **Medical history** | Repos you opened this year, and the ones that never got a push after day one. |
| **Electrocardiogram** | 365 days of contributions, including the days without a pulse. |
| **Emergency admission** | Your worst 3 hours of commits, minute by minute. |
| **Body clock** | The hour when you should not be committing, and are. |
| **Weekly rhythm** | The day your symptoms get worse. |
| **Writing test** | Your commit messages, graded in red pen. |
| **Diagnosis** | One of 15 conditions, with a prescription. Download it as a PNG. |

Every record has at least 8 pages. The commit pages appear when there are enough public commits to examine.

## It's contagious

![A dotted planet with outbreak hotspots in 12 cities](docs/outbreak-en.png)

The landing page has a planet you can spin. Its cases are sample data; none of them is a real person.

## Run it

You need Node 22.18 or newer and [pnpm](https://pnpm.io). From the project folder:

```bash
pnpm install
pnpm dev
```

Open [localhost:3000](http://localhost:3000) for Spanish, or [localhost:3000/en](http://localhost:3000/en) for English. To go straight to a record, use `/en/u/<username>`.

### Add a token (optional, recommended)

Without a token, GitHub allows 60 requests per hour per IP: about 30 new patients. A token raises that limit and lets the app read 300 recent commits instead of 100.

1. Create a GitHub token with no special permissions.
2. Copy `.env.example` to `.env.local`.
3. Set `GITHUB_TOKEN` in `.env.local`. Git ignores that file.

## How it works

1. **Read.** The server asks GitHub for the profile, the repos, the contribution calendar and the latest public commits. Responses are cached for 6 hours.
2. **Measure.** [`lib/exam.ts`](lib/exam.ts) finds streaks, gaps, bursts, repeated messages and typos.
3. **Diagnose.** [`lib/diagnose.ts`](lib/diagnose.ts) scores each condition. The highest score wins. No AI involved, only thresholds and bad jokes.

Built with Next.js, React, TypeScript and [Motion](https://motion.dev). The planet and the heartbeat are plain canvas.

### Patient confidentiality

- Commit messages that look like they contain secrets, links, emails or IP addresses are never shown.
- Nothing from private repos is shown.
- Records ask search engines not to index them.

### Known side effects

- It only covers 2026.
- The calendar comes from GitHub's public page, not its API. If that page changes, the parser needs a fix.
- When GitHub limits commit search, the record comes out without its commit pages.

## Contribute

New conditions, better jokes and more languages are welcome.

- **Jokes and copy:** [`lib/copy/en.ts`](lib/copy/en.ts) and [`lib/copy/es.ts`](lib/copy/es.ts). TypeScript complains if one language is missing a line.
- **New condition:** add its key in [`lib/copy/types.ts`](lib/copy/types.ts), its text in both languages, and its rule in [`lib/diagnose.ts`](lib/diagnose.ts).

Before you open a pull request:

```bash
pnpm typecheck
```

```bash
node scripts/check.mjs
```

## License

[MIT](LICENSE) © [hiramgabriel1](https://github.com/hiramgabriel1). Use it, change it, share it. Just keep the copyright notice.

---

<p align="center"><sub>Satire made with public data. Not affiliated with GitHub. Not medical advice.<br>If symptoms persist, close the laptop.</sub></p>
