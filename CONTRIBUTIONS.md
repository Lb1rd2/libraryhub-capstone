# Contributions

## Juliana Joseph (individual submission)

This repository started as a copy of my own earlier Library Management System project, which already had the catalog, authentication, borrow requests, fines, bookings and the React client. For this capstone I added a new feature, tested it and deployed the whole stack.

### New feature: login rate limiting and admin audit log

- Added rate limiting with `@nestjs/throttler`: 5 login attempts and 10 registrations per minute per IP, and 100 requests per minute overall
- Added an `AuditLog` model and a database migration
- Built an audit service that records who changed the status of a borrow request (approved, rejected or returned), and connected it to the borrow request flow
- Added a librarian-only endpoint, `GET /audit-logs`, protected by JWT and role guards

### Deployment

- Deployed the database on Neon, the API on Render and the client on Vercel
- Documented the steps and the problems I solved in DEPLOYMENT.md

### Testing and QA

- Tested rate limiting: five 401 responses, then 429 on further attempts
- Tested the audit log: approving and returning a borrow request created two audit entries linked to the librarian
- Tested access control: a patron calling `/audit-logs` gets 403

### Documentation

- Wrote README.md, DEPLOYMENT.md and this file
