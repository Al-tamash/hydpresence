# HydPresence — Digital Presence Audit & Growth Analyzer for Small Businesses in Hyderabad

**BCA Semester VI Major Project (`ETMJ100`) — Amity University Online**  
**Student:** MD Altamash Kalim (`A9922524001743(el)`)  
**Project Guide:** Sambul, Founder, Edone Solutions, Hyderabad

HydPresence is a full-stack web application built to accompany the BCA Major Project report *"Impact of Digital Presence on Growth of Small Businesses in Hyderabad"*. It translates the study's five-pillar digital presence framework, Appendix D gap formulas, and Chapter 6 practical recommendations into a working diagnostic tool for local business owners.

## Key Features

- **Live Website & Local-SEO Inspector (`/api/inspect-url`):** Fetches public business websites server-side with strict SSRF protection (blocks localhost, private IPv4/IPv6 ranges, DNS rebinding, and non-HTTP schemes; 8-second timeout; 2 MB response cap) and checks HTTPS, mobile viewport, page title, meta description, H1 heading, Click-to-Call (`tel:`), WhatsApp links, `LocalBusiness` JSON-LD schema, and Hyderabad locality mentions.
- **100-Point Deterministic Scoring Engine (`src/lib/scoring.ts`):** Evaluates businesses across five weighted pillars — Website & Mobile Readiness (25), Google Business Profile (25), Local Search & NAP Consistency (15), Online Reviews & Reputation (20), and Social Presence & Response Speed (15) — with volume-weighted rating confidence and Appendix D customer-readiness gap calculations.
- **Prioritized 90-Day Action Roadmap (`src/lib/roadmap.ts`):** Generates a three-phase execution plan (`Week 1–2`, `Week 3–6`, `Week 7–12`) sorted by impact and effort, mapped directly to Chapter 6 of the report, with print-ready action sheet and JSON export.
- **Hyderabad Benchmark Explorer (`/benchmarks`):** Compares 12 pre-seeded anonymized Hyderabad small businesses across neighborhoods (Mehdipatnam, Banjara Hills, Madhapur, Kukatpally, Ameerpet, Tolichowki, Gachibowli, Secunderabad, etc.) alongside official MoSPI ASUSE (2022–25) adoption statistics.
- **Neon PostgreSQL Persistence (`src/db/schema.ts`):** Uses Drizzle ORM with `@neondatabase/serverless` over HTTPS when `DATABASE_URL` is configured, and gracefully falls back to a local JSON store for zero-config demos.

## Tech Stack

- **Framework:** Next.js 16 (App Router) & React 19
- **Language:** TypeScript (strict mode)
- **Styling:** Tailwind CSS v4 (CSS-first `@theme`)
- **Validation:** Zod
- **Database:** Neon PostgreSQL + Drizzle ORM (`drizzle-orm/neon-http`)
- **Visualization:** Recharts
- **Testing:** Vitest

## Running Locally

```bash
npm install
npm test
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Connecting Neon PostgreSQL & Deploying on Vercel

1. Create a free database on [neon.tech](https://neon.tech) and copy your connection string.
2. Copy `.env.example` to `.env.local` and set `DATABASE_URL`.
3. Push the Drizzle schema to Neon:
   ```bash
   npm run db:push
   ```
4. Push this repository to GitHub, import it in [vercel.com](https://vercel.com), add `DATABASE_URL` under Environment Variables, and deploy.
