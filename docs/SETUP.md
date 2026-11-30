# First-time setup guide

This guide gets Coy Discover running on a computer that has never seen it. Run each command one at a time and wait for it to finish.

You need three things:

1. **Node.js 20 or newer.** Check with `node -v`. Download from https://nodejs.org if needed.
2. **PostgreSQL 15 or newer**, either installed directly (Option B) or through Docker (Option A).
3. **Git**, only if you are cloning from GitHub.

---

## Step 1: Get the code and install packages

```bash
git clone <your-repo-url>
cd coy-discover
npm install
```

No git? Download the project folder, open a terminal inside it and run `npm install`.

## Step 2: Create your settings file

```bash
npm run setup:env
```

This creates `.env` from `.env.example`. The defaults match the database commands below, so you do not need to edit anything.

## Step 3: Create the database

Pick **one** option.

### Option A: Docker (easiest)

Install Docker Desktop and make sure it is running, then:

```bash
docker compose up -d
docker compose exec postgres createdb -U coy_user coy_discover_test
```

Wait about 15 seconds after the first command before running the second.

### Option B: PostgreSQL installed on your computer

During the PostgreSQL install, remember the password you give the `postgres` user and keep the default port `5432`.

Then create the login and the two databases. Replace the path with your own PostgreSQL version folder if it is not `18`.

**Windows (Command Prompt):**

```bat
"C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -c "CREATE USER coy_user WITH PASSWORD 'coy_password' CREATEDB;"
"C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -c "CREATE DATABASE coy_discover OWNER coy_user;"
"C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -c "CREATE DATABASE coy_discover_test OWNER coy_user;"
```

**Windows (PowerShell):** the same lines, but put `& ` in front of each one:

```powershell
& "C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -c "CREATE USER coy_user WITH PASSWORD 'coy_password' CREATEDB;"
```

**macOS / Linux:**

```bash
psql -U postgres -c "CREATE USER coy_user WITH PASSWORD 'coy_password' CREATEDB;"
psql -U postgres -c "CREATE DATABASE coy_discover OWNER coy_user;"
psql -U postgres -c "CREATE DATABASE coy_discover_test OWNER coy_user;"
```

Each command asks for the `postgres` password. Nothing appears on screen while you type it. That is normal.

## Step 4: Create the tables and sample data

```bash
npm run db:setup
```

This runs three things in order: generate the database client, create the tables, and load 33 sample profiles.

## Step 5: Start the app

```bash
npm run dev
```

Open **http://localhost:3000**. Always use exactly `localhost`, not an IP address. Stop the app with `Ctrl+C`.

The first page load takes 10 to 15 seconds while the website compiles. After that it is fast.

---

## Starting again later

```bash
cd coy-discover
npm run dev
```

To start the demo from a clean slate (clears swipes, matches, chats, blocks and reports):

```bash
npm run db:reset
```

---

## Check that everything works (optional)

```bash
npm run typecheck
npm run test:api      # needs the test database from Step 3
npm run test:web
```

You should see all tests pass.

---

## Troubleshooting

| You see                                                                            | Why                                                   | Fix                                                                                                                           |
| ---------------------------------------------------------------------------------- | ----------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `npm : File ... cannot be loaded because running scripts is disabled` (PowerShell) | PowerShell blocks script files                        | Run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`, answer `Y`, then retry. Or use Command Prompt instead.             |
| `& was unexpected at this time`                                                    | You pasted a PowerShell line into Command Prompt      | Remove the leading `& ` or switch to PowerShell                                                                               |
| `psql is not recognized`                                                           | PostgreSQL's `bin` folder is not on your PATH         | Use the full path as shown in Step 3                                                                                          |
| `password authentication failed for user "postgres"`                               | Wrong `postgres` password                             | Use the password you set during the install. If you forgot it, see "Forgot the postgres password" below                       |
| `password authentication failed for user "coy_user"`                               | The user has a different password than `.env` expects | Run `ALTER USER coy_user WITH PASSWORD 'coy_password';` through `psql` as `postgres`                                          |
| `role "coy_user" already exists`                                                   | You already created it                                | Skip that command and continue                                                                                                |
| `docker is not recognized`                                                         | Docker is not installed                               | Use Option B instead                                                                                                          |
| Port `5432` already in use                                                         | Another PostgreSQL is running                         | Use that one with Option B, or stop it                                                                                        |
| Port `3000` or `4000` already in use                                               | Another program uses the port                         | Close it, or change `PORT` and the matching URL variables in `.env`                                                           |
| Page shows "Something went wrong. Could not load profiles"                         | The website cannot reach the API                      | Check http://localhost:4000/api/v1/health opens. Make sure you used `http://localhost:3000`, then hard-refresh with `Ctrl+F5` |
| `Missing NEXT_PUBLIC_API_URL`                                                      | `.env` is missing or incomplete                       | Run `npm run setup:env` or copy the missing lines from `.env.example`, then restart `npm run dev`                             |
| `Cannot find module '@coy/shared'`                                                 | The shared package is not built yet                   | Run `npm run build:shared`                                                                                                    |
| `TEST_DATABASE_URL must be set`                                                    | The tests need their own database                     | Add `TEST_DATABASE_URL` to `.env` (see `.env.example`) and create `coy_discover_test`                                         |
| Fonts fail to load during `npm run build`                                          | The build downloads the Inter font                    | Check your internet connection                                                                                                |

### Forgot the postgres password (Windows)

1. Open PowerShell as Administrator.
2. Find your service name with `Get-Service *postgres*` (for example `postgresql-x64-18`).
3. Back up and relax the password check, then restart the service:

```powershell
cd "C:\Program Files\PostgreSQL\18\data"
Copy-Item pg_hba.conf pg_hba.conf.bak
(Get-Content pg_hba.conf) -replace 'scram-sha-256','trust' | Set-Content pg_hba.conf
Restart-Service postgresql-x64-18
```

4. Create the user and databases (Step 3, Option B). No password is asked now.
5. Put the security setting back and restart again:

```powershell
Copy-Item pg_hba.conf.bak pg_hba.conf -Force
Restart-Service postgresql-x64-18
```

Do not skip step 5. Until it is done, PostgreSQL accepts logins without a password.
