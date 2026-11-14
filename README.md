# @fibber/eslint-config

The house's ESLint configuration, as layers. Every rule of ESLint,
typescript-eslint, import-x, promise, security and unicorn is on; each
exception carries its reason in the source. A project composes the layers
for each of its trees with `defineConfig`'s `extends`, and adds only what it
alone knows.

## Layers

| Layer                     | What it is                                                   |
| ------------------------- | ------------------------------------------------------------ |
| `layerStrict`             | every rule on, the house's exceptions and options; TS parser |
| `layerRoleTest`           | after `layerStrict`, for tests on node:test                  |
| `layerLanguageJavaScript` | last, for JavaScript with JSDoc types                        |

The order is strict, then role, then language: what a language can't
express (a JSDoc return type is no TypeScript annotation) overrides what a
role relaxes. A layer has no `files`. The project gives the globs, the
program, the globals and its own decisions:

```js
import path from 'node:path'

import {
  derivePluginImportX,
  layerRoleTest,
  layerStrict,
} from '@fibber/eslint-config'
import { defineConfig } from 'eslint/config'
import globals from 'globals'

const tsconfig = path.resolve(import.meta.dirname, 'tsconfig.json')
const pluginImportX = derivePluginImportX(tsconfig)

export default defineConfig([
  {
    extends: [layerStrict],
    files: ['src/**/*.ts'],
    languageOptions: {
      globals: globals.node,
      parserOptions: { project: tsconfig },
    },
    rules: pluginImportX.rules,
    settings: pluginImportX.settings,
  },
  { extends: [layerRoleTest], files: ['src/**/*.test.ts'] },
])
```

## Upgrades

The strictness is opt-out: a new version of a plugin brings its new rules
on, and a new version of this package may too. Pin the version, read the
changelog.
