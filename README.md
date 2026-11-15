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
on. So the package pins its plugins exactly, and a version of the package
means one rule set wherever it is installed; new rules arrive only with a
new version of the package, which a project takes deliberately. Pin the
package's version, read the changelog.

A project that imports typescript-eslint itself (its own rules, their tests)
pins `@typescript-eslint/parser`, `@typescript-eslint/utils` and
`@typescript-eslint/rule-tester` to the version this package pins, so npm
installs one copy: two copies of a library are two types.
