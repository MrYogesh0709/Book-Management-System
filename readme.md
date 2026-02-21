# Book Management System – Interview Task

Node.js application demonstrating MongoDB ↔ PostgreSQL migration, seeding, querying across schemas.

## Features

- POST /api/books/seed – seeds 10 Authors, 8 hierarchical Categories, 50 Books into MongoDB (destructive reset)
- POST /api/books/migrate – migrates all data to PostgreSQL (transactional, preserves relationships)
- GET /api/books – paginated books from PostgreSQL with filtering, search, sorting
- Prisma (PostgreSQL) + Mongoose (MongoDB)
- Zod validation + error handling
- Dockerized full stack (app + Mongo + Postgres)

## Tech Stack

- Node.js + Express
- TypeScript
- Prisma (PostgreSQL)
- Mongoose (MongoDB)
- Zod (validation)
- Biome (lint/format)
- Docker + docker-compose

## Local Development (without Docker)

```bash
pnpm install
pnpm prisma generate
pnpm dev