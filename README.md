# LibraryHub: Library Management System

A full-stack library management app. Patrons browse the catalog, request books and book study spaces. Librarians approve requests and review an audit log of their actions.

## Live Application

- Frontend (client): https://libraryhub-capstone.vercel.app/
- Backend (API): https://libraryhub-api-d708.onrender.com
- Health check: https://libraryhub-api-d708.onrender.com/health

> The API runs on Render's free plan, so it sleeps when idle. The first request after a pause can take about a minute to respond. Please wait and refresh.

### Test accounts

| Role | Email | Password |
|---|---|---|
| Librarian | librarian@example.com | Password123! |
| Patron | patron@example.com | Password123! |

These are demo accounts only. New registrations are always patrons.

## Features

- Book catalog with genres, search and filtering, and a book detail page
- Register and login with JWT authentication
- Role-based access control (patron and librarian)
- Borrow requests with an approve, reject and return flow
- Due dates and an overdue fine calculator
- Study space bookings
- Reading list for patrons
- **New in this version:** rate limiting on login (5 attempts per minute) and register (10 per minute), and 100 requests per minute overall
- **New in this version:** audit log that records each borrow request status change with the librarian who made it, available to librarians at `GET /audit-logs`

## Tech Stack

- **API:** NestJS, Prisma, PostgreSQL (Neon), JWT with Passport, class-validator, `@nestjs/throttler`
- **Client:** React, Vite, Tailwind CSS, React Router, Axios
- **Testing:** Jest and Supertest
- **Hosting:** Render (API), Vercel (client), Neon (database)

## Screenshots

![Home page](docs/screenshots/home.png)

![Home page, more books](docs/screenshots/home2.png)

![Librarian login](docs/screenshots/librarian-login.png)

![Librarian view](docs/screenshots/librarian-view.png)

## Local Setup

### API

1. `cd api`
2. `npm install`
3. Copy `.env.example` to `.env` and set `DATABASE_URL` (a PostgreSQL connection string) and `JWT_SECRET` (a long random string)
4. Apply the schema: `npx prisma migrate dev`
5. Generate the Prisma client: `npx prisma generate`
6. Seed the database: `npx prisma db seed`
7. Start the API: `npm run start:dev` (runs on port 3000)

### Client

1. `cd client`
2. `npm install`
3. Create `.env` with `VITE_API_URL=http://localhost:3000`
4. Start the client: `npm run dev`

### Tests

From the `api` folder: `npm test` for unit tests and `npm run test:e2e` for end-to-end tests.

## Documentation

- [DEPLOYMENT.md](DEPLOYMENT.md): deployment steps and issues resolved
- [CONTRIBUTIONS.md](CONTRIBUTIONS.md): what I built
- [docs/](docs): QA report and other notes

## Schema Decisions

**Why Book references Genre instead of embedding it.**
Each Book stores a `genreId` foreign key that points to a row in the Genre table, rather than holding a copy of the genre's details inside the book. I chose this for four reasons:

- **One source of truth.** A genre's name lives in one place. If "Sci-Fi" needs to be renamed, I update one Genre row and every book reflects it. Embedding would mean editing hundreds of books and risking inconsistent spellings.
- **No duplicated data.** Many books share a genre, so storing the genre once saves space and avoids drift.
- **Easy queries.** Finding all books in a genre, or counting books per genre, is a simple filter on `genreId` with an index on that column.
- **Data integrity.** The database enforces the relationship. A book cannot point to a genre that does not exist, and Genre names are unique.

**Role enum on User.** Roles are limited to `PATRON` and `LIBRARIAN`, so the database rejects invalid values and permissions can be built on a fixed set of roles later. New users default to `PATRON`.

**Unique title and author.** Book has a unique constraint on title plus author, which prevents duplicate entries and makes the seed script safe to run more than once.
