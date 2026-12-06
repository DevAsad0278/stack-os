/**
 * Idempotent server-side CEO provisioning script for Stack Fellows OS.
 * Usage:
 *   CEO_INITIAL_PASSWORD="..." DATABASE_URL="..." node scripts/provision-ceo.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import bcrypt from 'bcryptjs';
import pg from 'pg';

const CEO_EMAIL = 'ceo@stackfellows.com';
const CEO_NAME = 'CEO Admin';

function loadEnvLocal() {
  const envPath = path.resolve(process.cwd(), '.env.local');
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const rawVal = trimmed.slice(eq + 1).trim();
    const val = rawVal.replace(/^["']|["']$/g, '');
    if (!process.env[key]) process.env[key] = val;
  }
}

async function main() {
  loadEnvLocal();
  const dbUrl = process.env.DIRECT_URL || process.env.DATABASE_URL;
  const initialPassword = process.env.CEO_INITIAL_PASSWORD;

  if (!dbUrl) {
    console.error('Error: DIRECT_URL or DATABASE_URL must be set.');
    process.exit(1);
  }
  if (!initialPassword || initialPassword.length < 10) {
    console.error('Error: CEO_INITIAL_PASSWORD must be set (minimum 10 characters).');
    process.exit(1);
  }

  const client = new pg.Client({
    connectionString: dbUrl,
    ssl: dbUrl.includes('localhost') ? false : { rejectUnauthorized: false },
  });

  await client.connect();
  try {
    const existing = await client.query(
      'SELECT id, role FROM sf_users WHERE LOWER(email) = LOWER($1)',
      [CEO_EMAIL]
    );

    if (existing.rows.length > 0) {
      await client.query(
        'UPDATE sf_users SET role = $1, active = TRUE, updated_at = NOW() WHERE id = $2',
        ['CEO', existing.rows[0].id]
      );
      console.log(`CEO account already exists (${CEO_EMAIL}); ensured CEO role and active=TRUE.`);
      return;
    }

    const passwordHash = await bcrypt.hash(initialPassword, 12);
    await client.query(
      `INSERT INTO sf_users (name, email, password_hash, job_title, department, role, avatar_initials, must_change_password, active)
       VALUES ($1, LOWER($2), $3, $4, $5, $6, $7, TRUE, TRUE)`,
      [CEO_NAME, CEO_EMAIL, passwordHash, 'Chief Executive Officer', 'Management', 'CEO', 'SF']
    );
    console.log(`Provisioned CEO account (${CEO_EMAIL}) with must_change_password=TRUE.`);
  } finally {
    await client.end();
  }
}

main().catch((err) => {
  console.error('Provisioning failed:', err.message);
  process.exit(1);
});
