import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load local backend/.env if DATABASE_URL is not already injected by hosting environment
if (!process.env.DATABASE_URL) {
  dotenv.config({ path: path.join(__dirname, '..', '.env') });
}

const databaseUrl = (process.env.DATABASE_URL || 'file:./dev.db')
  .trim()
  .replace(/^["']|["']$/g, '');
const isPostgres =
  databaseUrl.startsWith('postgresql://') || databaseUrl.startsWith('postgres://');

const schemaPath = path.join(__dirname, '..', 'prisma', 'schema.prisma');
const pgSchemaPath = path.join(__dirname, '..', 'prisma', 'schema.postgresql.prisma');

if (isPostgres) {
  if (fs.existsSync(pgSchemaPath)) {
    fs.copyFileSync(pgSchemaPath, schemaPath);
    console.log('[Prisma Sync] Configured schema.prisma provider -> postgresql');
  }
} else {
  const current = fs.readFileSync(schemaPath, 'utf8');
  const updated = current.replace(
    /provider\s*=\s*"(postgresql|postgres|mysql)"/,
    'provider = "sqlite"'
  );
  if (updated !== current) {
    fs.writeFileSync(schemaPath, updated, 'utf8');
    console.log('[Prisma Sync] Configured schema.prisma provider -> sqlite');
  }
}
