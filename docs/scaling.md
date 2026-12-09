# Hosting, backups and scale

## One application and one database

Use a generic Node 24 host with a reachable PostgreSQL 17 database. Build from the lockfile. Keep the database and its backups outside the application filesystem. Set `DATABASE_URL», a stable high-entropy `BETTER_AUTH_SECRET», and `BETTER_AUTH_URL» to the exact public HTTPS origin. Keep public enrollment closed and keep credentials in the host's secret store.

1. On a build host with development dependencies installed, run `npm ci» and `npm run build».
2. From the release directory with the same environment and dependencies, run `npm run db:migrate» then `npm run db:seed». Applied migrations are immutable. Take a backup before replacing an application version that changes the schema.
3. Start `npm start» behind an HTTPS reverse proxy with a request-size cap and rate limits. Send health probes to `/api/health». A migrated database with every current exercise version seeded returns 200. Missing migrations, missing exercise versions and database errors return 503. Keep the application and proxy logs free of request bodies, cookies and private URLs containing user inputs.
4. Enroll beta users with `npm run account:create». Give the database network access only to the app and operators. Make a test account, sign in, export an example project and verify a restore before accepting important user data.

Public guide pages and immutable assets can use a CDN. Private APIs and auth responses carry `Cache-Control: private, no-store». Configure the proxy to bypass caching for `/api/*». Route an entire request through a single consistent backend version during migration.

## Backup and restore drill

Use a protected directory on the operator's machine and an encrypted destination for retained backups. A PostgreSQL custom-format dump contains account records and private notes. Use a matching or compatible PostgreSQL client. The following PowerShell example uses password prompts or a local PostgreSQL password file. Create the restore database fresh and choose a unique name for every drill.

```powershell
pg_dump -h 127.0.0.1 -U founderlab -d founderlab -Fc -f founderlab-backup.dump
createdb -h 127.0.0.1 -U postgres -O founderlab founderlab_restore_drill
pg_restore -h 127.0.0.1 -U founderlab -d founderlab_restore_drill --no-owner --no-acl --exit-on-error founderlab-backup.dump
psql -h 127.0.0.1 -U founderlab -d founderlab_restore_drill -c "SELECT count(*) FROM projects"
```

Check a known export, including its observation and exercise version, in an isolated app instance pointed at the restored database. Record duration, backup age and data loss window. Use a retention schedule and restrict access to both dumps and configuration backups. Signing keys are held separately from the database. Restoring old sessions can revive previously revoked sessions; invalidate restored sessions before opening a recovered deployment to users. Project deletion removes live rows immediately. Older backups age out under the operator's retention policy. [PostgreSQL backup documentation](https://www.postgresql.org/docs/17/backup-dump.html)

## When to add capacity

| Signal to measure | First investigation | Change only if supported by the measurements |
| --- | --- | --- |
| Active sessions and authenticated requests per second | Endpoint latency, error rates, DB pool wait, total connections | Add app replicas and a connection pooler once the database budget is known. Share app-level throttling and quotas first. |
| Large projects or slow exports | Rows per project, response bytes and query plans, indexed owner and foreign-key lookups | Paginate project history and stream larger exports. Retain snapshot consistency. |
| Database growth or slow queries | Disk, I/O, index sizes and backup/restore time | Tune indexes and retention, then consider a larger database or read replicas with explicit consistency rules. |
| Public catalog traffic | CDN hits and origin traffic separately | Serve public content at the edge with versioned invalidation. Never mix a private response into a public cache key. |
| Long-running work | Queue depth and observed tail latency for an actual feature | Move only slow jobs to workers with bounded retries and idempotent writes. |
| Opt-in inference demand | Model memory, tokens per request, queue time and cost per active user | Use a separately budgeted inference service after the model has passed evaluation. |

The process-local write limiter is bounded and fits the single-instance design. Better Auth also uses its database limiter. Configure proxy-wide controls and trusted forwarding before adding replicas. A count of registered accounts does not establish concurrent demand. No large-scale capacity or free-hosting claim has been tested. The optional loopback probe sends ten sequential reads at most; it is not a throughput benchmark.
