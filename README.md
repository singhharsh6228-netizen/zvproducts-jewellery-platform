# ZVPRODUCTS Jewellery Platform

Public Next.js jewellery website for ZVPRODUCTS.

## Local development

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env.local` and set `DATABASE_URL` and `SESSION_SECRET`.
3. Start the development server:

   ```bash
   npm run dev
   ```

## Production

The application uses Next.js server routes and PostgreSQL, so deploy it to a platform that supports Next.js server functions and persistent PostgreSQL. Configure:

- `DATABASE_URL`
- `SESSION_SECRET`
- `GEMINI_API_KEY` for the optional AI expert
- `GEMINI_MODEL` if a model other than `gemini-2.5-flash` is required

Run `npm run build` before deployment.

