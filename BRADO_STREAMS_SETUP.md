# BRADO STREAMS — Project setup

BRADO STREAMS is a Kenya-first streaming platform concept under BRADO FOCUS STUDIO. The planned product spans music, live broadcasts, video, podcasts, radio, events and creator community.

## Initial architecture
- Web: Next.js App Router + TypeScript
- Android: Expo / React Native
- Shared types: TypeScript workspace package
- Backend: Supabase (PostgreSQL, Auth, Realtime, Row Level Security)
- Media delivery: Cloudflare R2 plus Mux for video/live workflows
- Interactive rooms: LiveKit
- Payments: M-Pesa Daraja
- Web hosting: Vercel

## Product decisions
- Launch geography: Kenya first, then Africa and global
- Access: free and premium listener tiers
- Live access: approved artists, creators and ordinary users
- Platforms: responsive website and Android app
- Platform owner: Founder / Super Administrator

## Important implementation status
This branch is a setup branch. It does not yet contain the complete production application. Before public launch, implement and test authentication, creator onboarding and verification, private media upload, transcoding, live broadcasting, moderation, payments, subscriptions, royalties, reporting and administrative controls.

## Local setup
The initial starter archive prepared for this project contains the web/mobile monorepo and Supabase schema. Extract it into a clean working directory, review the existing repository files, then merge the starter files into this branch.

Install dependencies with npm install, then start the web workspace with npm run dev:web.

Configure the public Supabase URL and anon/publishable key in apps/web/.env.local. Keep service-role keys, payment credentials, media signing keys and webhook secrets server-side only.

## Deployment
Connect this repository to Vercel after the application files have been added. Use preview deployments first. Create a Supabase project and apply the migration only after reviewing its RLS policies. Do not store production secrets in Git.
