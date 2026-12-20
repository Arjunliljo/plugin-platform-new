// Creates a plugin that works: npm run new-plugin tasks
// It copies scripts/plugin-template and fills in the id and the name.
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';

const FILES = ['manifest.json', 'backend/index.ts', 'frontend/index.tsx'];
const TEMPLATE = join(import.meta.dirname, 'plugin-template');
const PLUGINS = join(import.meta.dirname, '../plugins');

const id = process.argv[2] ?? '';
const folder = join(PLUGINS, id);

const problem = findProblem();
if (problem) {
  console.error(problem);
  process.exit(1);
}
for (const file of FILES) await copyFile(file);
console.log(`Created plugins/${id}. Now press "Find my plugin" in the app.`);

function findProblem() {
  if (!/^[a-z][a-z0-9-]*$/.test(id)) {
    return 'Use small letters, digits and dashes, for example: npm run new-plugin my-tasks';
  }
  // /plugins/new is the page that explains how to add a plugin.
  if (id === 'new') return 'The name "new" is taken by the shell.';
  if (existsSync(folder)) return `plugins/${id} exists already.`;
  return null;
}

async function copyFile(file) {
  const text = await readFile(join(TEMPLATE, file), 'utf8');
  const target = join(folder, file);
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, text.replaceAll('__ID__', id).replaceAll('__NAME__', toName(id)));
}

// "my-tasks" -> "My tasks"
function toName(value) {
  const words = value.replaceAll('-', ' ');
  return words.charAt(0).toUpperCase() + words.slice(1);
}
