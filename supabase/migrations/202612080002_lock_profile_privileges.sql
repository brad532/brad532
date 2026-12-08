-- Remove broad self-update access until a column-restricted profile update path exists.
-- This prevents users from changing creator approval or moderation fields through the client.
drop policy if exists "Users update own safe profile fields" on public.profiles;
drop policy if exists "Users update own profile" on public.profiles;
