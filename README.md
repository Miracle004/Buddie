# Buddie 🪙

> Your personal money companion — expense tracker + savings goals in one.

Built with **Next.js 15**, **TypeScript**, **Prisma**, **PostgreSQL**, and **Framer Motion**.

---

## Getting Started (Local Dev)

### Prerequisites
- Node.js 18+
- Docker Desktop (for the local database)

### 1. Clone & install
```bash
git clone <your-repo>
cd buddie
npm install
```

### 2. Set up environment variables
```bash
cp .env.example .env.local
# Edit .env.local — the defaults work with docker-compose
```

### 3. Start the database
```bash
docker compose up db -d
```

### 4. Run DB migrations
```bash
npm run db:migrate
```

### 5. Start the dev server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Project Structure

```
buddie/
├── app/                   # Next.js App Router
│   ├── (app)/             # Protected app routes (dashboard, expenses, savings)
│   ├── (auth)/            # Auth routes (login, register)
│   └── api/               # API route handlers
├── components/
│   ├── dashboard/         # Dashboard-specific components
│   ├── expenses/          # Expense form, list, FAB
│   ├── layout/            # Sidebar, bottom nav
│   ├── mascot/            # Buddie SVG + speech bubble
│   ├── savings/           # Goals list, forms
│   └── ui/                # Shared UI (Toaster, etc.)
├── lib/
│   ├── actions/           # Server Actions (mutations)
│   ├── constants/         # Static data (default categories)
│   ├── queries/           # DB query functions (reads)
│   ├── utils/             # Finance calculations, helpers
│   ├── validations/       # Zod schemas
│   ├── auth.ts            # Auth.js config
│   ├── db.ts              # Prisma client singleton
│   └── types.ts           # Shared TypeScript types
├── prisma/
│   └── schema.prisma      # Database schema
├── .env.example           # Environment variable template
├── docker-compose.yml     # Local dev environment
├── Dockerfile             # Production multi-stage image
└── .github/workflows/     # CI/CD pipeline
    └── deploy.yml
```

---

## NPM Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start dev server with hot reload |
| `npm run build` | Type-check + build for production |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | TypeScript type check only |
| `npm run db:migrate` | Run pending Prisma migrations |
| `npm run db:studio` | Open Prisma Studio (DB GUI) |

---

## Deployment

See the [Master Plan](../MASTER_PLAN.md) for the full DevOps pipeline.

**Quick summary:**
1. Push to `main` → GitHub Actions runs tests + builds Docker image
2. Image pushed to `ghcr.io/<your-username>/buddie:latest`
3. Coolify on Hetzner VPS detects new image → deploys automatically
4. HTTPS via Caddy (auto Let's Encrypt)
