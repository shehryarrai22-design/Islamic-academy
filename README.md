# Islamic Academy

A custom Islamic Academy management platform built with React, TypeScript, Vite and Supabase.

## Development

```bash
npm install
npm run dev
```

## Environment variables

Copy `.env.example` to `.env.local` and set:

- `VITE_SUPABASE_URL`: your Supabase project URL (without `/rest/v1`)
- `VITE_SUPABASE_ANON_KEY`: your Supabase publishable key

Never place a Supabase secret/service-role key in frontend code.