# Deployment

The app is deployed as three parts: a PostgreSQL database on Neon, the API on Render, and the client on Vercel.

- Client: https://libraryhub-capstone.vercel.app/
- API: https://libraryhub-api-d708.onrender.com
- Health check: https://libraryhub-api-d708.onrender.com/health

## 1. Database (Neon)

I reused my existing Neon PostgreSQL database. It already had the tables and seed data, and the new `AuditLog` table was added with `npx prisma migrate dev --name add_audit_log`. The connection string is stored only in environment variables, never in the repository.

## 2. API (Render)

Settings for the Render Web Service:

- Repository: this repo, branch `main`
- Root Directory: `api`
- Runtime: Node
- Build Command: `npm ci --include=dev && npx prisma generate && npm run build`
- Start Command: `npx prisma migrate deploy && npm run start:prod`
- Instance type: Free

Environment variables:

| Key | Value |
|---|---|
| DATABASE_URL | the Neon connection string |
| JWT_SECRET | a new random 64-character value, different from my local one |
| NODE_VERSION | 22 |

The API reads its port from the `PORT` variable, which Render sets automatically. On every start, `prisma migrate deploy` applies any pending migrations.

## 3. Client (Vercel)

- Repository: this repo
- Root Directory: `client`
- Framework preset: Vite
- Environment variable: `VITE_API_URL` set to the Render API address, with no trailing slash
- `client/vercel.json` rewrites every path to `index.html` so that refreshing a page such as `/login` works with React Router.

## Issues and how I resolved them

1. **API crashed on first start with `Configuration key "JWT_SECRET" does not exist`.** The `.env` file is not in Git, so the copy of the project had none. I copied `.env.example` to `.env` and filled in `DATABASE_URL` and a new `JWT_SECRET`.
2. **Rate limiting did not work at first (seven 401 responses and no 429).** My edits had not been saved to the files on disk. I checked the files with `type`, rewrote them from the terminal and confirmed with `findstr`. After a restart, five 401 responses were followed by 429.
3. **Page refresh gave a 404 on Vercel.** React Router handles paths in the browser, so I added `client/vercel.json` with a rewrite to `index.html`.
4. **Client could not reach the API.** The client reads `VITE_API_URL`, so I set it in Vercel to the Render address.

## Known limitations

- Render's free plan sleeps when idle, so the first request after a pause can take about a minute.
- The seeded demo accounts (`librarian@example.com` and `patron@example.com`) are public. Their password is only for this demo and is not used anywhere else.
- CORS currently allows any origin, which is acceptable for this demo but should be restricted to the client's address in production.
- `npm audit` reports vulnerabilities in dependencies. I did not run `npm audit fix --force` because it can break the project.
