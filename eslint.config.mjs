// @ts-check
import path from 'node:path'

import { defineConfig } from 'eslint/config'
import globals from 'globals'

import {
  derivePluginImportX,
  layerLanguageJavaScript,
  layerRoleTest,
  layerStrict,
} from './src/index.mjs'

// The package lints itself with its own layers: its JavaScript is the
// first consumer of what it ships.
const jsconfigPath = path.resolve(import.meta.dirname, 'jsconfig.json')
const pluginImportX = derivePluginImportX(jsconfigPath)

export default defineConfig([
  {
    // The house's scratch names (as in .gitignore), and the rule tests'
    // TypeScript input, which is no part of the package's program.
    ignores: [
      '**/&*',
      '**/&*/**',
      '**/*.temp',
      '**/*.tmp',
      '**/-*',
      '**/-*/**',
      '**/.temp/**',
      '**/.tmp/**',
      '**/scratch/**',
      '**/temp/**',
      '**/tmp/**',
      'src/plugin/fixture/**',
    ],
  },
  {
    extends: [layerStrict, layerLanguageJavaScript],
    files: ['eslint.config.mjs', 'skill/**/*.mjs', 'src/**/*.mjs'],
    languageOptions: {
      globals: { ...globals.node, ...globals.es2022 },
      parserOptions: { project: jsconfigPath },
    },
    rules: {
      ...pluginImportX.rules,
      // The package runs on Node, inside ESLint.
      'import-x/no-nodejs-modules': 'off',
      // The user's decision (2026-11-12, for jade, the house's practice):
      // relative imports, however long the climb, until the import state is
      // reviewed.
      'import-x/no-relative-parent-imports': 'off',
    },
    settings: pluginImportX.settings,
  },
  {
    // Role, then language last: JSDoc can't satisfy the return types the
    // test layer asks of declarations.
    extends: [layerRoleTest, layerLanguageJavaScript],
    files: ['skill/**/*.test.mjs', 'src/**/*.test.mjs'],
  },
  {
    // The skill's scripts take their paths from the caller, by design: the
    // project to compare or to sync is the argument.
    files: ['skill/script/**/*.mjs'],
    rules: { 'security/detect-non-literal-fs-filename': 'off' },
  },
  {
    // ESLint reads its config from the entry file's default export.
    files: ['eslint.config.mjs'],
    rules: { 'import-x/no-default-export': 'off' },
  },
  {
    // The package's public entry gathers its API by nature: a barrel with
    // one import per export.
    files: ['src/index.mjs'],
    rules: {
      'import-x/avoid-barrel-files': 'off',
      'import-x/max-dependencies': 'off',
    },
  },
])
