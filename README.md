# FUNNYTHINGZZZ07 — Official Creator Website

Tamil AI storytelling & entertainment portfolio for **FUNNYTHINGZZZ07** (`@funny_thingzzz_07`).

## Structure
- `brand-assets/` — Standalone vector & PNG logos, icon, favicon, and 16:9 / 4:5 abstract series cover placeholders.
- `supabase/migrations/` — PostgreSQL schema (`001_initial_schema.sql`) and seed data.
- `backend/` — Java 21 + Spring Boot 3 REST API (JWT admin auth, public portfolio endpoints, rate-limited collaboration enquiry endpoint).
- `frontend/` — React + Vite + TypeScript + Tailwind CSS creator showcase, Media Kit with PDF print/export, Collaborate form, and Admin portal.

## Quick Start

### 1. Backend (Java 21 + Spring Boot)
Copy `backend/.env.example` values into environment variables (or configure an external PostgreSQL / Supabase connection), then run:
```bash
cd backend
./mvnw spring-boot:run
```
For local quick verification without PostgreSQL, activate the `local` Spring profile (`SPRING_PROFILES_ACTIVE=local`) which runs against an in-memory H2 PostgreSQL-compatible database and seeds the initial data.

### 2. Frontend (React + Vite + TypeScript)
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

## Security & Content Rules
- Never commit `.env` files or expose Supabase service-role keys to the browser.
- Historical channel statistics (`8,761` followers, `~11 lakh` views for `Dec 1–7, 2026`) are editable in Admin and always display their date window.
- Replace placeholder Reel thumbnails and `instagram_url` fields via the Admin dashboard once official Reel assets and links are supplied.
