---
name: eslint-config
description: Set up, migrate, upgrade or change ESLint in Konstantin's projects with the house package @fibber/eslint-config (layers composed per tree, every rule on, each exception with its reason). Use whenever a project of his needs linting set up, has a copied `eslint.config/` tree to replace, shows new lint errors after an upgrade, needs a rule turned off or configured, or needs a project-local lint rule, even when the request just says "ESLint", "lint", "eslint.config", "a lint rule" or names one of his projects (xDom looms, the playground, the VS Code extensions, alforno, eng4life, code-growth).
---

# ESLint config

The house's ESLint suite is the npm package **`@fibber/eslint-config`**: local
folder `creative/coding/eslint/(config)/fibber/`, repo `caaat1/eslint--config`
(private). This skill lives in that repo's `skill/` folder, so its
instructions and the package's API change in the same commit. When they
disagree, the package's source and `README.md` win; fix the skill.

## The model

Read this before any procedure; every procedure applies it.

- **Layers.** The package exports config objects without `files`, which a
  project applies to its own globs through `defineConfig`'s `extends`:
  - `layerStrict`: every rule of ESLint, typescript-eslint, import-x, promise,
    security and unicorn on, plus the house's own (`@fibber/*`); the
    TypeScript parser; the house's exceptions and options.
  - `layerRoleTest`: tests on node:test.
  - `layerLanguageJavaScript`: JavaScript with JSDoc types.

  **Order: strict, then role, then language.** What a language can't
  express (JSDoc has no TypeScript return annotation) must override what a
  role relaxes, so the language layer comes last.

- **Opt-out strictness.** Everything is on; a rule goes off or gets options
  only with a written reason in a comment above it. Nothing goes off for being
  inconvenient: fix the code first.
- **Where an exception belongs**, decided by its reason:
  - true for every house project → the package's layer
    (`(procedure)/change.md`);
  - an environment's (the DOM's `null` idiom, Node's modules) → an
    environment layer once one exists; until then the project;
  - one project's decision → that project's config object, with the reason
    and, for a decision of the user's, its date.
- **What a project always supplies, per tree** (src, tests, tools, the config
  itself, scripts…): `files`, `languageOptions.parserOptions.project` (that
  tree's tsconfig), `globals`, and `derivePluginImportX(tsconfig)`'s `rules`
  and `settings` (import order and resolver against that tsconfig).
- **Every tree needs a config object.** ESLint 10 lints a file that no
  object's `files` matches with nothing, silently, even when it is named on
  the command line. A new tree without its object is unlinted.

The package also exports `pluginFibber`, `derivePluginImportX` and class
helpers for a project's own rules (`readPluginClassBase`,
`isPluginClassElementMember`, `isPluginClassMember`,
`hasPluginClassMemberModifier`, `readPluginClassMemberName`,
`hasPluginClassMemberTag`). `README.md` shows a minimal consumer config.

## Procedures

Pick the one that fits, read its file, follow it through its verification:

| The task                                                      | Read                     |
| ------------------------------------------------------------- | ------------------------ |
| A project without ESLint, or a new one                        | `(procedure)/adopt.md`   |
| A project with a copied `eslint.config/` tree (henna's era)   | `(procedure)/migrate.md` |
| New findings after a package or plugin upgrade                | `(procedure)/upgrade.md` |
| A change to the package itself: an exception, a layer, a rule | `(procedure)/change.md`  |
| A rule only one project needs (like jade's member markers)    | `(procedure)/rule.md`    |

## Traps already met

Each of these cost a round once; check for them rather than rediscover them.

- **A `file:` link must install as a copy.** As a symlink, the package loads
  its own `typescript` and `@typescript-eslint/utils`, the project its own, and
  two copies of a library are two types (`no-unsafe-enum-assignment`, plugin
  type errors). The consumer's `.npmrc` holds `install-links=true`.
- **A stale copy.** For a `file:` link npm goes by its lock entry, not by the
  folder: a bare `npm install` (and `npm update`) keeps the old copy and its
  old dependencies, even after a version bump; recycling
  `node_modules/@fibber/eslint-config` refreshes the files but not the
  dependencies. What works (probed): after a version bump, naming the
  package, `npm install -D "@fibber/eslint-config@file:<path>"`; without a
  bump, `npm uninstall @fibber/eslint-config` first. Then `npm ls
@fibber/eslint-config` shows the new version and its pins. On Windows the
  uninstall can fail with EBUSY while the editor's ESLint server holds a
  native binary open (unrs-resolver's); npm rolls it back, so stop the
  server first (likely by closing the project's editor window; untested, as
  is a server restart) or bump the version. To try an edit before releasing
  it, `npm run sync -- <consumer root>` in the package copies its files into
  the consumer's copy (`(procedure)/change.md`, step 3½).
- **One version, one rule set.** The package pins its plugins exactly; caret
  ranges once gave the package repo import-x 4.18.1 (four new rules on) and
  jade 4.17.1 under the same package version. A project's own
  typescript-eslint packages are pinned to the package's version, or npm
  installs a second copy (two types again).
- **Declarations.** The package's JavaScript sits in `node_modules`, where
  TypeScript reads none, so it ships `types/`, generated by `npm run types` and
  committed; `npm run types:check` fails when they lag the source. No install
  script builds them: npm 11 would make every consumer approve it.
- **`extends` works only inside `defineConfig`**, and a config object using it
  is typed `import('@eslint/config-helpers').ConfigWithExtends`.
- **typescript-eslint's rule type doesn't fit ESLint's `Plugin` type**:
  assert a project plugin's map through `unknown`, as `base.mjs` files do.
- **The editor keeps the old config** after a module it imports changes: tell
  the user to run "ESLint: Restart ESLint Server".
- **A comment's claim is no fact.** The copied trees carry henna's comments
  ("verified", "loudly", "browser library"); re-check before carrying one
  over.

## House rules that bind every procedure

From the user's global instructions; they are refused by a hook when broken.
Stage exact files, never a folder. Deletions go to the Recycle Bin (for a
tracked file, `git rm --cached` first). Run Prettier and `eslint --fix` on
exact files, never a glob or `.`. Chain checks with `|| exit 1`, and put
`set -o pipefail` before any pipe into `head`/`tail` that a commit follows.
Commit and push each finished, verified step. Never approve an npm install
script; ask the user.
