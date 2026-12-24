import js from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';
import playwright from 'eslint-plugin-playwright';
import tseslint from 'typescript-eslint';

export default defineConfig(
  globalIgnores(['playwright-report/', 'blob-report/', 'test-results/']),
  js.configs.recommended,
  {
    files: ['**/*.ts'],
    // The type-aware rules catch a forgotten await, the most common cause of a flaky test.
    extends: [tseslint.configs.recommendedTypeChecked],
    languageOptions: { parserOptions: { projectService: true } },
    rules: {
      // Allows `const { email, ...rest } = guest` to drop a field.
      '@typescript-eslint/no-unused-vars': ['error', { ignoreRestSiblings: true }],
    },
  },
  {
    files: ['tests/**/*.ts'],
    extends: [playwright.configs['flat/recommended']],
    rules: {
      // Locators belong in src/pages.
      'playwright/no-raw-locators': 'error',
    },
  },
  {
    files: ['scripts/**/*.mjs'],
    languageOptions: {
      // getComputedStyle runs in the page, inside evaluate().
      globals: { console: 'readonly', process: 'readonly', URL: 'readonly', getComputedStyle: 'readonly' },
    },
  },
);
