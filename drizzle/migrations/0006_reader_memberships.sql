CREATE TABLE public.reader_memberships (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id),
  amount integer NOT NULL DEFAULT 50 CHECK (amount = 50),
  request_status text NOT NULL DEFAULT 'pending' CHECK (request_status IN ('pending', 'approved', 'rejected')),
  payment_status text NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending', 'verified', 'refunded')),
  created_at timestamptz NOT NULL DEFAULT now(),
  approved_at timestamptz,
  payment_verified_at timestamptz,
  expires_at timestamptz
);

GRANT SELECT, INSERT, UPDATE ON public.reader_memberships TO authenticated;
GRANT ALL ON public.reader_memberships TO service_role;
ALTER TABLE public.reader_memberships ENABLE ROW LEVEL SECURITY;

CREATE INDEX reader_memberships_user_created_idx ON public.reader_memberships (user_id, created_at DESC);
CREATE INDEX reader_memberships_active_idx ON public.reader_memberships (request_status, payment_status, expires_at);
CREATE UNIQUE INDEX reader_memberships_one_pending_per_user_idx ON public.reader_memberships (user_id) WHERE request_status = 'pending';

CREATE POLICY reader_memberships_read_own_or_admin
ON public.reader_memberships
FOR SELECT
TO authenticated
USING ((select auth.uid()) = user_id OR (select public.has_role((select auth.uid()), 'admin')));

CREATE POLICY reader_memberships_insert_own_pending
ON public.reader_memberships
FOR INSERT
TO authenticated
WITH CHECK (
  (select auth.uid()) = user_id
  AND amount = 50
  AND request_status = 'pending'
  AND payment_status = 'pending'
  AND approved_at IS NULL
  AND payment_verified_at IS NULL
  AND expires_at IS NULL
);

CREATE POLICY reader_memberships_update_admin
ON public.reader_memberships
FOR UPDATE
TO authenticated
USING ((select public.has_role((select auth.uid()), 'admin')))
WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));

CREATE FUNCTION public.start_reader_membership_expiry()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $function$
BEGIN
  IF NEW.request_status = 'approved'
     AND NEW.payment_status = 'verified'
     AND NEW.expires_at IS NULL THEN
    NEW.expires_at := now() + interval '1 year';
  END IF;
  RETURN NEW;
END;
$function$;

CREATE TRIGGER start_reader_membership_expiry
BEFORE INSERT OR UPDATE ON public.reader_memberships
FOR EACH ROW EXECUTE FUNCTION public.start_reader_membership_expiry();

CREATE TRIGGER audit_reader_memberships
AFTER INSERT OR UPDATE ON public.reader_memberships
FOR EACH ROW EXECUTE FUNCTION public.audit_admin_changes();

CREATE VIEW public.active_reader_membership_count WITH (security_barrier = true) AS
SELECT count(*)::integer AS active_count
FROM public.reader_memberships
WHERE request_status = 'approved'
  AND payment_status = 'verified'
  AND expires_at > now();

GRANT SELECT ON public.active_reader_membership_count TO anon, authenticated, service_role;