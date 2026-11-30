// Creates .env from .env.example the first time. Never overwrites an existing .env.
import { copyFileSync, existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const target = resolve(root, '.env');
const source = resolve(root, '.env.example');

if (existsSync(target)) {
  console.log('.env already exists, leaving it as it is.');
} else {
  copyFileSync(source, target);
  console.log('Created .env from .env.example. Open it if you need to change the database login.');
}
