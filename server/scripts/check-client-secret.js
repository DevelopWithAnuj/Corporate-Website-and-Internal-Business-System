import fs from 'node:fs';
import path from 'node:path';

const repoRoot = path.resolve(import.meta.dirname, '../..');
const clientRoot = path.join(repoRoot, 'client');
const forbiddenMarkers = [
  'SUPABASE_SECRET_KEY',
  'SUPABASE_SECRET',
  'sb_secret_',
];
const actualSecret = process.env.SUPABASE_SECRET_KEY?.trim();

function collectFiles(directory) {
  if (!fs.existsSync(directory)) return [];
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const entryPath = path.join(directory, entry.name);
    if (entry.isDirectory()) return collectFiles(entryPath);
    return [entryPath];
  });
}

const files = [
  ...collectFiles(path.join(clientRoot, 'src')),
  ...collectFiles(path.join(clientRoot, 'public')),
  path.join(clientRoot, 'vite.config.js'),
  ...collectFiles(path.join(clientRoot, 'dist')),
].filter((file) => fs.existsSync(file));

const findings = [];
for (const file of files) {
  const content = fs.readFileSync(file, 'utf8');
  for (const marker of forbiddenMarkers) {
    if (content.includes(marker)) findings.push(`${file}: ${marker}`);
  }
  if (actualSecret && content.includes(actualSecret)) {
    findings.push(`${file}: actual SUPABASE_SECRET_KEY value`);
  }
}

if (findings.length > 0) {
  console.error('Client secret scan failed.');
  for (const finding of findings) console.error(`- ${finding}`);
  process.exit(1);
}

console.log('Client secret scan passed.');
