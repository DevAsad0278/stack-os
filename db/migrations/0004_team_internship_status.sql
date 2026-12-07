-- Allow 'Internship' as an employment_status in sf_users
DO $$
DECLARE
  c_name text;
BEGIN
  SELECT conname INTO c_name
  FROM pg_constraint
  WHERE conrelid = 'sf_users'::regclass
    AND contype = 'c'
    AND pg_get_constraintdef(oid) ILIKE '%employment_status%';
  IF c_name IS NOT NULL THEN
    EXECUTE format('ALTER TABLE sf_users DROP CONSTRAINT %I', c_name);
  END IF;
END $$;

ALTER TABLE sf_users
  ADD CONSTRAINT sf_users_employment_status_check
  CHECK (employment_status IN ('Active', 'On Leave', 'Inactive', 'Internship'));
