-- Apply after 001, in the same schema. No changes to existing access records.
BEGIN;
ALTER TABLE academy_waitlist_requests
  ADD COLUMN IF NOT EXISTS approval_link_digest text,
  ADD COLUMN IF NOT EXISTS approval_link_expires timestamptz,
  ADD COLUMN IF NOT EXISTS login_link_digest text,
  ADD COLUMN IF NOT EXISTS login_link_expires timestamptz;
CREATE UNIQUE INDEX IF NOT EXISTS academy_approval_link_digest_idx
  ON academy_waitlist_requests (approval_link_digest) WHERE approval_link_digest IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS academy_login_link_digest_idx
  ON academy_waitlist_requests (login_link_digest) WHERE login_link_digest IS NOT NULL;
COMMIT;
