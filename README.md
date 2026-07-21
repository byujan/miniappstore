# Mini App Store

A personal "phone in the browser": an iPhone-style home screen at a URL, where
each icon opens a vibe-coded mini app. No Apple App Store required.

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:3000. Without Supabase configured, the app runs in
**local mode** — everything works, data stays in the browser's localStorage.

## Enable cloud sync (Supabase)

1. Create a free project at [supabase.com](https://supabase.com)
2. In the Supabase **SQL Editor**, run `supabase/schema.sql`
3. Copy `.env.local.example` to `.env.local` and fill in the URL + anon key
   from Project Settings → API
4. Restart the dev server — you'll get a magic-link login screen, and data
   syncs across devices. Any localStorage data migrates up on first sign-in.

## Adding a mini app

Every app is a folder under `src/apps/` following a small contract:

```
src/apps/my-app/
  manifest.ts   # default-exports { id, name, icon (emoji), tileColor }
  App.tsx       # default-exports a "use client" React component
```

Then register it with one line in `src/apps/registry.ts`.

Rules:

- Apps persist data **only** through the SDK — `useAppStorage(appId, key, defaultValue)`
  from `@/lib/app-sdk`. It's optimistic (instant UI), debounced, synced to
  Supabase when signed in, localStorage otherwise. No schema changes ever needed.
- `useAuth()` from the same module exposes account state if an app needs it.
- The component renders inside the phone shell; use flex column layouts
  (`flex-1`) and Tailwind. Dark theme, white text.

This contract is deliberately tiny so that, later, an in-browser AI builder can
generate `manifest.ts` + `App.tsx` from a prompt and install apps automatically.

## Deploy

```bash
vercel          # preview
vercel --prod   # production
```

Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` as Vercel
environment variables. After deploying, add your production URL to Supabase's
**Auth → URL Configuration → Redirect URLs** so magic links return correctly.
