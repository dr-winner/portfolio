-- Apply once to the Academy PostgreSQL database before enabling the feature.
-- The runtime app does not create or change schema. PostgreSQL 13+.
BEGIN;

CREATE TABLE academy_waitlist_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL UNIQUE,
  status text NOT NULL DEFAULT 'pending',
  invite_digest text UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT academy_waitlist_normalized_email
    CHECK (email = lower(btrim(email)) AND octet_length(email) BETWEEN 3 AND 254),
  CONSTRAINT academy_waitlist_status
    CHECK (status IN ('pending', 'approved', 'revoked')),
  CONSTRAINT academy_waitlist_approved_digest
    CHECK ((status = 'approved') = (invite_digest IS NOT NULL)),
  CONSTRAINT academy_waitlist_sha256
    CHECK (invite_digest IS NULL OR invite_digest ~ '^[0-9a-f]{64}$')
);

CREATE INDEX academy_waitlist_created_idx
  ON academy_waitlist_requests (created_at DESC, id DESC);

COMMIT;
