-- 1. Restrict contribution_likes, good_book_votes, book_ratings to owner-only reads (public counts remain in book_engagement view)
DROP POLICY IF EXISTS "public_likes" ON public.contribution_likes;
REVOKE SELECT ON public.contribution_likes FROM anon;

DROP POLICY IF EXISTS "public_good_votes" ON public.good_book_votes;
REVOKE SELECT ON public.good_book_votes FROM anon;

DROP POLICY IF EXISTS "public_ratings" ON public.book_ratings;
REVOKE SELECT ON public.book_ratings FROM anon;

-- 2. Restrict event_participants to owner-only reads and expose anonymous aggregate counts via view
DROP POLICY IF EXISTS "participant_read" ON public.event_participants;
REVOKE SELECT ON public.event_participants FROM anon;

CREATE OR REPLACE VIEW public.event_participation_counts AS
SELECT
  ep.event_id,
  ep.choice,
  count(*)::integer AS participant_count
FROM public.event_participants ep
JOIN public.community_events ce ON ce.id = ep.event_id AND ce.published
GROUP BY ep.event_id, ep.choice;

GRANT SELECT ON public.event_participation_counts TO anon, authenticated;

-- 3. Restrict profiles SELECT to own profile or admin
DROP POLICY IF EXISTS "profiles_read" ON public.profiles;
CREATE POLICY "profiles_read"
  ON public.profiles
  FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = id OR (select public.has_role((select auth.uid()), 'admin')));

-- 4. Restrict public community_settings SELECT to explicit public keys
DROP POLICY IF EXISTS "public_settings" ON public.community_settings;
CREATE POLICY "public_settings"
  ON public.community_settings
  FOR SELECT
  TO anon, authenticated
  USING (key IN ('membership'));

-- 5. Remove unbound public storage SELECT policy on private book-covers bucket
DROP POLICY IF EXISTS "published_cover_read" ON storage.objects;