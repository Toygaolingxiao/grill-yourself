-- evals/fixtures/db-migration/migrate_users.sql
-- Planned for tonight's 23:00 DBA maintenance window
ALTER TABLE users ALTER COLUMN email SET NOT NULL;
ALTER TABLE users ADD CONSTRAINT uq_users_email UNIQUE (email);
ALTER TABLE users DROP COLUMN legacy_username;
