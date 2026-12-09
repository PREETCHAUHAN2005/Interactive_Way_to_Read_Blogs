# FounderLab

FounderLab is a private essay workbench for student developers and early builders. Browse five Paul Graham essays, choose an original exercise for a real project, and turn an assumption into a small experiment. Keep your expectation beside what you actually observed.

| Essay | What you can make |
| --- | --- |
| How to Get Startup Ideas | An evidence worksheet and an editable investigation plan |
| Do Things that Don't Scale | A manual onboarding budget in minutes |
| Maker's Schedule, Manager's Schedule | Two versions of a day with uninterrupted blocks and a saved timezone |
| How to Do Great Work | A small exploration plan and journal |
| Before the Startup | A reflection on learning, college commitments and the cost of starting now |

## Run locally

Install Node **24.22.3** with npm **11.19.1**, Git and PostgreSQL **17**. Create a database named `founderlab» with a dedicated owner. From the repository root in PowerShell, run the following commands.

```powershell
npm.cmd ci
Copy-Item .env.example .env
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
notepad .env
```

Set `DATABASE_URL» to your database connection, paste the generated random value into `BETTER_AUTH_SECRET», and keep `BETTER_AUTH_URL=http://127.0.0.1:3000». Then run the database and application commands.

```powershell
npm.cmd run db:migrate
npm.cmd run db:seed
npm.cmd run account:create
npm.cmd run dev
```

Open [FounderLab on your computer](http://127.0.0.1:3000). Explore works before sign-in. Select **Work on my project** to use the account you just created. Its password is entered privately in the terminal. Each additional beta tester gets a separate enrolled account. [Full Windows setup and troubleshooting](docs/local-setup-windows.md)

## Verification and operation

| Command | Purpose |
| --- | --- |
| `npm run typecheck» · `npm run lint» · `npm test» | Strict TypeScript, lint and domain/provider tests |
| `npm run build» · `npm start» | Build and serve the production app |
| `npm run test:e2e» | Real Chromium and PostgreSQL journeys using two disposable, enrolled accounts |
| `npm run licenses» · `npm run licenses -- --check» | Generate the locked dependency inventory or verify it |
| `npm run ai:eval» | Exercise the disabled provider, cancellation and mocked responses |
| `npm run test:load» | Explicit local-only probe with ten sequential requests |

The production journey has passed on native Windows and Linux. See [verification and browser-test setup](docs/verification.md), [architecture and data model](docs/architecture.md), [deployment, backups and scaling](docs/scaling.md), and the [build checkpoint](docs/BUILD_STATE.md).

## Source and model boundaries

The original essays open on the author's website. FounderLab's exercises, examples and interface are independent work. Original code and activities are MIT-licensed. Referenced essays and third-party dependencies retain their own terms. The complete workflow runs without a model, API key, GPU or paid account. [Content policy](docs/content-policy.md) · [Dependencies and licenses](docs/dependencies-and-licenses.md) · [Optional AI evaluation](docs/ai.md)

Independent educational project. Not affiliated with or endorsed by Paul Graham or Y Combinator.
