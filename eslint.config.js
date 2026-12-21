import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import reactHooks from 'eslint-plugin-react-hooks';
import { defineConfig } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';

// What a plugin must not import
const forbiddenInPlugins = [
  {
    group: [
      '@nestjs/*',
      '@prisma/*',
      'express',
      'react-dom',
      'react-router',
      'lucide-react',
      'sonner',
    ],
    message: 'A plugin only knows @platform/contract, not the technology of the host.',
  },
  {
    // Files inside one half of a plugin never need "backend" or "frontend" in their import path.
    group: ['**/backend/**', '**/frontend/**', '../../../*'],
    message: 'A plugin must not import from the host, from another plugin, or from its other half.',
  },
  {
    group: ['node:*', 'fs', 'http', 'https', 'net', 'child_process'],
    message: 'A plugin asks the host for what it needs, through its context.',
  },
];

export default defineConfig(
  { ignores: ['**/dist/', '**/generated/'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    rules: {
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
    },
  },
  { files: ['**/*.js'], languageOptions: { globals: globals.node } },
  {
    files: ['{apps/frontend,plugins}/**/*.{ts,tsx}'],
    ...reactHooks.configs.flat.recommended,
  },
  {
    files: ['plugins/**'],
    rules: {
      'no-restricted-imports': ['error', { patterns: forbiddenInPlugins }],
      'no-restricted-globals': ['error', 'process', 'fetch', 'localStorage'],
    },
  },
  prettier,
);
