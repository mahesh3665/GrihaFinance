import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env
dotenv.config({ path: path.join(__dirname, '..', '.env') });

const databaseUrl = process.env.DATABASE_URL || 'file:./dev.db';
const isPostgres = databaseUrl.startsWith('postgresql://') || databaseUrl.startsWith('postgres://');

console.log(`[GrihaFinance Database Setup]`);
console.log(`- Database target: ${isPostgres ? 'PostgreSQL' : 'SQLite (Instant Local Development)'}`);
console.log(`- Connection URL: ${databaseUrl.replace(/:[^:@]*@/, ':****@')}`);

const schemaPath = path.join(__dirname, '..', 'prisma', 'schema.prisma');
const pgSchemaPath = path.join(__dirname, '..', 'prisma', 'schema.postgresql.prisma');

if (isPostgres) {
  if (fs.existsSync(pgSchemaPath)) {
    fs.copyFileSync(pgSchemaPath, schemaPath);
    console.log(`- Switched schema.prisma provider to 'postgresql'`);
  }
} else {
  // Ensure provider is sqlite
  let schemaContent = fs.readFileSync(schemaPath, 'utf8');
  schemaContent = schemaContent.replace(/provider\s*=\s*"(postgresql|mysql)"/, 'provider = "sqlite"');
  fs.writeFileSync(schemaPath, schemaContent, 'utf8');
  console.log(`- Switched schema.prisma provider to 'sqlite'`);
}

// Add nodejs to PATH if on Windows
const nodePath = 'C:\\Program Files\\nodejs';
if (fs.existsSync(nodePath) && !process.env.PATH.includes(nodePath)) {
  process.env.PATH = `${nodePath};${process.env.PATH}`;
}

const npxCmd = process.platform === 'win32' ? 'npx.cmd' : 'npx';

try {
  console.log(`- Running prisma generate...`);
  execSync(`${npxCmd} prisma generate`, { cwd: path.join(__dirname, '..'), stdio: 'inherit', env: process.env });

  console.log(`- Pushing database schema (prisma db push)...`);
  execSync(`${npxCmd} prisma db push --skip-generate`, { cwd: path.join(__dirname, '..'), stdio: 'inherit', env: process.env });

  console.log(`- Seeding realistic sample household data & government schemes...`);
  execSync(`${npxCmd} tsx prisma/seed.ts`, { cwd: path.join(__dirname, '..'), stdio: 'inherit', env: process.env });

  console.log(`[GrihaFinance Database Setup] Complete and verified successfully!`);
} catch (error) {
  console.error(`Database setup encountered an issue:`, error.message);
  process.exit(1);
}
