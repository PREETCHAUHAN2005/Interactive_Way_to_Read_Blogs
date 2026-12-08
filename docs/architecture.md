# Architecture

FounderLab uses one Next.js application and one PostgreSQL database. Public guides are checked into the repository. Private reads and writes run server-side. The browser never receives database credentials or an inference endpoint.

```mermaid
flowchart TD
  Reader[Browser] --> Public[Public guides and calculators]
  Reader --> Private[Private JSON routes]
  Public --> Catalog[Versioned editorial registry]
  Private --> Session[Better Auth session]
  Session --> Services[Project and experiment services]
  Services --> DB[(PostgreSQL)]
  Catalog --> Seed[Idempotent seed]
  Seed --> DB
```

| Boundary | Implementation and invariant |
| --- | --- |
| Editorial content | `lib/catalog.ts» defines reviewed source metadata, original questions and activities. Site requests use local content. `scripts/seed.ts» freezes each definition by slug and integer version. |
| Recommendations | A selected difficulty match contributes 4 points, a stage match contributes 2. Ties prefer the shorter activity and then slug order. Each match has a displayed reason. Readers can select any guide. |
| Domain computations | `lib/calculations.ts» works in minutes, unions overlapping commitments, and handles budget deficits. Input and completion rules live in `lib/validation.ts». |
| Auth | Better Auth's supported PostgreSQL adapter owns users, accounts, sessions and rate-limiting storage. Only the operator's enrollment CLI enables signup. The HTTP router exposes email sign-in, sign-out and session lookup. |
| Application data | Drizzle parameterized SQL over a six-connection pg pool. Migrations use an advisory lock, a checksum ledger and transactions. The same database contains Better Auth's schema and app migrations. |
| User interface | React and strict TypeScript. Plain CSS and native controls keep the small component set accessible with system fonts. This avoids a separate style build pipeline. |
| AI | A server-side evaluation boundary is available to developers. The application always uses the deterministic path. |

## Ownership and history

A project references its owner's authenticated user ID. Attempts reference the project and a fixed exercise definition. Experiments reference an attempt through a composite foreign key. Observations reference their experiment. Preferences belong to a user and carry a revision. Evidence, assumptions and questions have distinct keys in the versioned worksheet. An empty evidence field stays empty.

All nested operations first verify the project owner. An observation write also verifies that the experiment belongs to that project. Private responses use `private, no-store». Writes compare the request origin and enforce a bounded JSON body. Never log note bodies, passwords or tokens.

A project row lock serializes nested writes and deletion. Project brief and worksheet revisions reject stale edits with HTTP 409. New project, experiment and observation submissions keep a stable UUID across retries. Experiments preserve their original hypothesis, action and expected signal. Observations append a separate actual result and next question. JSON export uses a repeatable-read snapshot. Deletion requires the project name and its current version and cascades through its children.

## Initial operating bounds

One personal workspace can contain 40 projects. A project can contain 40 experiments, each with up to 20 observations. An experiment listing returns at most 20 records plus a next-page indicator. One project detail or export loads that bounded project. User text fields and request bodies have separate limits. See [deployment and scaling](scaling.md) before increasing the bounds or the number of app processes.
