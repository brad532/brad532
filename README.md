# BRADO STREAMS

A Kenya-first streaming platform by BRADO FOCUS STUDIO.

## Project status
The repository contains a Next.js web experience and the first backend integration foundation. The homepage currently uses demo stream cards, not real broadcasts. Authentication, persistent chat, creator onboarding, subscriptions, moderation workflows and payments require further implementation and connected service credentials.

## Stack
- Next.js 15, React 19, TypeScript
- Supabase Auth, PostgreSQL and Row Level Security
- LiveKit WebRTC for live audio/video
- Vercel hosting
- Planned: Cloudflare R2/Mux media storage and M-Pesa Daraja payments

## Local setup
1. Install Node.js 20 or newer.
2. From the repository root run `npm install`.
3. Copy `apps/web/.env.example` to `apps/web/.env.local`.
4. Create a Supabase project and set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
5. Apply `supabase/migrations/202612080001_initial_schema.sql` in the Supabase SQL editor.
6. Create a LiveKit project and set `LIVEKIT_URL`, `LIVEKIT_API_KEY` and `LIVEKIT_API_SECRET`.
7. Run `npm run dev` and open http://localhost:3000.

## Vercel deployment
Import this GitHub repository into Vercel. Set Root Directory to `apps/web`, Framework to Next.js, and Node.js to 20.x. Add the environment variables from `apps/web/.env.example` using values from your own Supabase and LiveKit projects. Deploy a Preview first and test sign-up, role permissions and live-token issuance before Production.

## Security
- RLS is enabled on the initial database tables.
- LiveKit tokens are issued server-side only to authenticated users.
- Publishing is limited to approved creators and staff.
- Promote the founder account manually using the SQL comment in the migration.
- Enable MFA for founder/admin accounts before public launch.
- Do not commit `.env.local`, service-role keys, LiveKit secrets or payment credentials.
- This is a foundation, not a complete production security/compliance review.
