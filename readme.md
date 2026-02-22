# Book Management System – Task

Node.js application demonstrating data seeding, transactional migration, and advanced querying across MongoDB and PostgreSQL.

---

## Tech Stack

* Node.js 20+
* Express 5
* TypeScript
* MongoDB + Mongoose
* PostgreSQL + Prisma
* Zod (validation)
* Biome (lint/format)
* Docker + docker-compose

---

# Environment Setup

Create `.env` file:

```env
PORT=3000
DATABASE_URL=postgresql://postgres:password@localhost:5432/bookdb
MONGO_URL=mongodb://localhost:27017/bookdb
```

---

# 1️⃣ Local Development (No Docker)

## Step 1 — Install dependencies

```bash
pnpm install
```

`postinstall` automatically runs:

```bash
prisma generate
```

---

## Step 2 — Run Prisma Migration (REQUIRED)

If this is a new database:

```bash
pnpm prisma:migrate
```

This will:

* Create tables
* Apply schema
* Sync DB structure

If you already have migrations and only need to apply:

```bash
pnpm prisma:deploy
```

---

## Step 3 — Start App

```bash
pnpm dev
```

App runs at:

```
http://localhost:3000
```

---

# 2️⃣ Database Initialization Flow

After server starts:

### Seed MongoDB

```bash
POST /api/v1/books/seed
```

### Migrate Mongo → PostgreSQL (Transactional)

```bash
POST /api/v1/books/migrate
```

---

# 3️⃣ API Examples

### Get All Books

```bash
GET /api/v1/books?page=1&limit=10&search=Fantasy&minRating=3
```

### Get Single Book

```bash
GET /api/v1/books/:id
```

---

# Query Parameters

| Param      | Type   | Description                            |
| ---------- | ------ | -------------------------------------- |
| page       | number | Page number (default: 1)               |
| limit      | number | Items per page (default: 10, max: 100) |
| authorId   | uuid   | Filter by author                       |
| categoryId | uuid   | Filter by category                     |
| minPrice   | number | Minimum price                          |
| maxPrice   | number | Maximum price                          |
| minRating  | number | Minimum rating (1–5)                   |
| maxRating  | number | Maximum rating (1–5)                   |
| search     | string | Search by title                        |
| sortBy     | enum   | `price`, `rating`, `publishedDate`     |
| sortOrder  | enum   | `asc`, `desc`                          |

---

# 4️⃣ Docker Setup (Isolated Stack)

Build and start:

```bash
docker compose up --build
```

After containers are healthy, apply migrations inside container:

```bash
docker compose exec app pnpm prisma:deploy
```

Then seed + migrate:

```bash
curl -X POST http://localhost:3000/api/v1/books/seed
curl -X POST http://localhost:3000/api/v1/books/migrate
```

---

## Reset Everything

```bash
docker compose down -v
```

⚠ This deletes PostgreSQL + MongoDB data.

You must rerun:

```bash
docker compose up --build
docker compose exec app pnpm prisma:deploy
```

---

# Features

* Transaction-safe migration
* Hierarchical category insertion
* Advanced filtering + search + sorting
* Zod validation
* Clean layered architecture (controller → service → repository)
* Fully Dockerized
* Idempotent seed
* Production-grade error handling

---


