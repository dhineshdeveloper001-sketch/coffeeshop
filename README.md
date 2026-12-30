# BREWHAUS — Cinematic Coffee Shop Website

> **Every Cup Tells a Story.**  
> A fictional demonstration specialty coffee website built with Next.js App Router, TypeScript, Tailwind CSS, GSAP + ScrollTrigger, Framer Motion, Prisma ORM, and Neon PostgreSQL.

## Features

- **Cinematic Editorial Homepage**: Full-screen espresso hero, restrained ambient steam animation, scroll indicator, and dark espresso-amber palette (`#17110E`, `#241812`, `#332017`, `#C18A52`, `#F2E9D8`, `#B8A795`).
- **Coffee Storytelling**: Five-stage GSAP ScrollTrigger narrative (Beans → Grinding → Brewing → Espresso Extraction → Pouring), simplified on mobile and respecting `prefers-reduced-motion`.
- **Signature Menu & Customization**: Six house pours (Espresso ₹100, Cappuccino ₹140, Caramel Latte ₹170, Spanish Latte ₹180, Cold Brew ₹160, Mocha ₹190) with Small (`+₹0`), Medium (`+₹20`), and Large (`+₹40`) size selection.
- **Persistent Cart & Billing**: `localStorage`-persisted cart drawer and dedicated `/order` checkout page. All billing uses integer paise arithmetic with configurable GST and discount rates.
- **Server-Verified Demo Ordering**: Validates customer details and cart items with Zod, recalculates totals strictly from database prices, applies rate limiting and idempotency keys to prevent duplicate orders, stores orders in PostgreSQL, and displays a print-ready demo receipt.
- **Guest Feedback**: Server-validated feedback form with star ratings, rate limiting, and honeypot spam protection. Stores entries in PostgreSQL and displays only approved reviews — zero fabricated testimonials.

## Tech Stack

- Next.js 15 (App Router) + React 19 + TypeScript
- Tailwind CSS v4
- GSAP + ScrollTrigger (dynamically loaded on client)
- Framer Motion
- Lucide React
- Zod
- Prisma ORM + Neon PostgreSQL

## Local Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env` and fill in your Neon PostgreSQL URLs:
   ```env
   DATABASE_URL="postgresql://..."
   DIRECT_URL="postgresql://..."
   NEXT_PUBLIC_APP_URL="http://localhost:3000"
   GST_RATE_BPS="500"
   DISCOUNT_RATE_BPS="0"
   DISCOUNT_FLAT_PAISE="0"
   AUTO_APPROVE_FEEDBACK="true"
   ```

3. **Generate Prisma client, run migrations, and seed:**
   ```bash
   npm run db:generate
   npm run db:migrate
   npm run db:seed
   ```

4. **Run the development server:**
   ```bash
   npm run dev
   ```

## Deploying to Vercel

1. Push this repository to GitHub.
2. Import the project in **Vercel**.
3. Add `DATABASE_URL`, `DIRECT_URL`, `NEXT_PUBLIC_APP_URL`, and optional billing environment variables (`GST_RATE_BPS`, `DISCOUNT_RATE_BPS`, `DISCOUNT_FLAT_PAISE`, `AUTO_APPROVE_FEEDBACK`).
4. Run production migrations against Neon once:
   ```bash
   npm run db:migrate:deploy
   npm run db:seed
   ```
5. Vercel runs `npm run build` (`prisma generate && next build`) automatically on every deployment.

## Demo Notice

This project is a demonstration website for a fictional specialty coffee brand. No real payments are processed, and no payment is claimed as received.
