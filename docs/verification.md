# Verification

GitHub Actions builds the production app and exercises it against a fresh PostgreSQL database. The private workflow first passed at [the initial acceptance gate](https://github.com/PREETCHAUHAN2005/Interactive_Way_to_Read_Blogs/actions/runs/47888034804). The [full application run](https://github.com/PREETCHAUHAN2005/Interactive_Way_to_Read_Blogs/actions/runs/48162395845) passed strict type checking, ESLint, all 20 domain/provider tests, all five Linux browser/API journeys and the core journey on Windows Server 2025 with native PostgreSQL 17. A custom-format database dump restored successfully. The source and restored project, attempt, experiment, observation and guide-version records produced matching digests. The [license review](https://github.com/PREETCHAUHAN2005/Interactive_Way_to_Read_Blogs/actions/runs/48162396083) verified 17 direct dependencies.

## What the suites cover

| Check | Evidence produced |
| --- | --- |
| Domain and provider | Recommendations and their reasons, draft vs complete answers, time arithmetic, invalid inputs, overlapping commitments, and mocked/disabled model behavior. |
| Migrations and seeding | Schema created on an empty database; migrations and seeds run twice with no duplicate guides or reinterpreted answers. |
| Private browser journey | A real enrolled account signs in, creates a project, saves and resumes a draft, completes an exercise, saves a plan and records an observation. The test simulates a connection loss, retries the draft, preserves the editable plan through a worksheet save, reloads, and compares actual and expected results. |
| Remaining exercises | Schedule edits use ordinary keyboard-accessible controls. Timezone, longest block and the other three completed activities survive persistence checks. |
| Discovery | Title and content search, compound filters, all five canonical source links, keyboard skip link, 390-pixel layout, sample calculator, light-theme persistence. |
| Version history | Two synthetic revisions of one exercise retain different questions, answers, statuses, counts and exported definitions. |
| Authorization | Two authenticated contexts and a guest exercise nested operations, export, deletion and sign-out. The same test checks CSRF rejection, body-size enforcement, cross-project experiment identity, concurrent edits, idempotent append and private response headers. |

## Run the checks locally

From the project root, run `npm run typecheck», `npm run lint», `npm test» and `npm run build». The browser suite uses a separate PostgreSQL database whose name ends in `_test» and two disposable enrolled accounts. It creates and deletes fixture records and should be run on a dedicated test instance.

1. Set `DATABASE_URL», `BETTER_AUTH_URL=http://127.0.0.1:3000» and a temporary `BETTER_AUTH_SECRET» in the PowerShell environment. Use a fresh database such as `founderlab_test». CLI setup also reads `.env», but Playwright and its test credentials use process environment variables.
2. Run `npm run db:migrate» and `npm run db:seed». Set `FOUNDERLAB_ENROLL_EMAIL=builder@example.test», `FOUNDERLAB_ENROLL_NAME=Test builder» and a temporary `FOUNDERLAB_ENROLL_PASSWORD» in the shell. Run `npm run account:create».
3. Set `FOUNDERLAB_SECOND_PASSWORD» to a different temporary password. Enroll a second account with email `observer@example.test» and that password. Restore the original enrollment email and password variables in the test process before running Playwright.
4. Run `npm run build», `npx playwright install chromium» and `npm run test:e2e». Linux hosts may need `npx playwright install --with-deps chromium». Playwright starts the production server automatically. The CI workflow shows the exact noninteractive setup.

Public layout screenshots are available in the workflow's `public-layout» artifact. The managed local shell could not start in this session. Native Windows checks used a hosted Windows runner. Manual password entry and performance on the intended Windows 11 laptop were not measured. Live AI latency, model quality, hardware-specific performance and large-load throughput remain unmeasured.
