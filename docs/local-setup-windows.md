# Native Windows setup

Use PowerShell and a local PostgreSQL service. The development server binds to loopback. A GPU, Python and Docker are optional.

## 1. Install the tools and open the branch

Install Git for Windows, Node 24.22.3 x64 with npm 11.19.1, and PostgreSQL 17 with the command-line tools. Keep the administrator password you choose during PostgreSQL installation. Open a fresh PowerShell window.

```powershell
git clone --branch feature/founderlab https://github.com/PREETCHAUHAN2005/Interactive_Way_to_Read_Blogs.git
Set-Location Interactive_Way_to_Read_Blogs
node -v
npm.cmd -v
$env:Path += ";C:\Program Files\PostgreSQL\17\bin"
psql --version
```

For a checkout after merge, cloning the default branch also works. To inspect your laptop's capacity, use `Get-CimInstance Win32_ComputerSystem | Select-Object TotalPhysicalMemory» and `Get-PSDrive -PSProvider FileSystem». The core app runs independently of a model.

## 2. Create the database and its owner

```powershell
psql -h 127.0.0.1 -U postgres -d postgres
```

Inside `psql», execute each line. The password prompt masks input. Use a new, strong password for the application role.

```sql
CREATE ROLE founderlab LOGIN;
\password founderlab
CREATE DATABASE founderlab OWNER founderlab;
\q
```

On subsequent setups reuse the existing role and database. To test the connection, run `psql -h 127.0.0.1 -U founderlab -d founderlab -c "SELECT current_database()"».

## 3. Configure the app

```powershell
npm.cmd ci
Copy-Item .env.example .env
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
notepad .env
```

Set `DATABASE_URL» with your role, password, host, port and database. Percent-encode URL punctuation in the password. Paste the random hex output into `BETTER_AUTH_SECRET» and keep that secret stable across restarts. Set `BETTER_AUTH_URL=http://127.0.0.1:3000». The command-line tools read the repository's `.env». Use the same hostname in your browser.

## 4. Initialize, enroll and start

```powershell
npm.cmd run db:migrate
npm.cmd run db:seed
npm.cmd run account:create
npm.cmd run dev
```

Enter your email, display name and a password of 12–128 characters when prompted. Open [the local workspace](http://127.0.0.1:3000/workspace). Stop the server with Ctrl+C. Restart with `npm.cmd run dev». The database preserves saved work. For a production-mode check, stop the dev server, run `npm.cmd run build», then `npm.cmd run start -- --hostname 127.0.0.1».

## Private beta enrollment and recovery

Run `npm.cmd run account:create» once per user with operator access to that deployment's environment. Pick a distinct email and deliver credentials through your existing private channel. Public HTTP registration is closed. There is no email service or self-service password recovery in this release. Preserve operator backups and account credentials. Creating a new identity gives it a separate workspace. Deleting sessions for an account in the Better Auth session table invalidates active logins on the next request. Signing out revokes the current session.

## Troubleshooting

| Symptom | Check |
| --- | --- |
| PowerShell refuses to execute npm.ps1 | Use the `npm.cmd» commands above. |
| `psql» is unavailable | Add the installed PostgreSQL `bin» directory to the current session's path. |
| Connection refused | Inspect `Get-Service *postgres*», check its port, and use the same host in `DATABASE_URL». |
| Sign-in fails after changing host | Match the browser origin and `BETTER_AUTH_URL» exactly, restart the app, then sign in again. |
| Permission denied creating a table | Run migrations as the owner of the fresh application database. |
| Seed reports a changed exercise version | Preserve the old definition and increment the guide version for editorial changes. |
| A save reports a conflict | Copy any edits you want to keep. Reload the saved version, reconcile the text and save again. |
