# Story Book

Turn books into manga. Next.js 15 (App Router, JavaScript), Google sign-in, multi-model AI, Vercel.

## Run locally
1. `npm install`
2. Copy `.env.example` to `.env.local` and fill it in (see below)
3. `npm run dev`

## What you need
- **Google sign-in:** create OAuth credentials, add redirect URI `https://YOUR-DOMAIN/api/auth/callback/google` (and the localhost one).
- **AI keys:** at least one script model (Anthropic, OpenAI or Gemini) and one image model (OpenAI or Gemini). Each key you add shows up as a choice in the Create page.
- **Storage:** add Upstash Redis and Vercel Blob from the Vercel Marketplace. Without them everything lives in memory and images are kept as data URLs (local testing only).

## Deploy
Push to GitHub, import the repo in Vercel, add the env vars, deploy. Set `NEXTAUTH_URL` to your production URL.

## Behaviour
- Limit: 100 pages per user per day (UTC), refunded if script generation fails. Change `DAILY_LIMIT` in `lib/limits.js`.
- One page = 3 panels = 3 image calls. Image calls cost money, so watch your provider billing.
- Panels are drawn after the script is saved, 2 at a time. Leaving the reader and coming back resumes drawing.
- Long chapters are sampled (start, middle, end) to keep the prompt small.
- PDF upload limit is 4 MB (Vercel request limit). Scanned PDFs without text are not supported.
- Internet Archive search excludes lending-library items. Only adapt public-domain books or books you have rights to.

## Checklist status
Done in code: meta description and titles, favicon (`app/icon.svg`), clickable email/phone (set `NEXT_PUBLIC_CONTACT_EMAIL` and `NEXT_PUBLIC_CONTACT_PHONE`, hidden when empty), mobile menu, mobile overflow fix, empty states, error and success messages, 404 page, no placeholder text, no raster images to compress.
Still on you: test on a real phone, and check links after deploy.
