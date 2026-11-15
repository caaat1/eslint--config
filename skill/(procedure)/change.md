# Change: the package itself

Work in `creative/coding/eslint/config/`. A change here reaches every
consumer, so it needs the user's agreement first unless it only fixes a
defect.

## 1. Decide the level

An exception belongs in a layer only when its reason holds for every house
project. Write the reason first, as the comment above the entry; if the
reason names one project or one runtime, it belongs there instead
(`SKILL.md`, "Where an exception belongs").

## 2. Edit

- **Layer rules** (`src/(layer)/strict.mjs`): `off` holds what is turned off,
  `configured` what gets options; `sort-keys` applies within each group a
  blank line separates. Configuring a rule replaces all its defaults, so the
  entry restates what it keeps.
- **A new layer**: `src/(layer)/(<axis>)/<name>.mjs` (axes so far: language,
  role; environment next), exported from `src/index.mjs` as
  `layer<Axis><Name>`, added to the layer list in `strict.test.mjs`, to
  `README.md`'s table, and to this skill.
- **A house rule** (`src/(plugin)/`): as in `rule.md`, registered in
  `src/(plugin)/index.mjs`, enabled in the strict layer's `configured` group
  as `@fibber/<rule>`; its fixtures in `src/plugin/fixture/`.
- **A new export**: in `src/index.mjs`, and in `SKILL.md`'s list.

## 3. Verify the package

```sh
npm test            # rule tests and the layers' invariants
npm run lint        # the package lints itself with its layers
npm run type-check
npm run types && npm run types:check   # after any change of the API's types
```

Each check `|| exit 1`. A new rule or helper also gets a control: break its
key condition, see a test fail, restore the file from a copy.

## 4. Version and commit

Any change of the rule set (a rule, an option, a layer, a pinned plugin)
bumps the package's version (`0.<n>.0` while the design settles), so that one
version means one rule set. Commit exact files (generated `types/*.d.mts`
included when they changed), the message saying what changed and why, push.

## 5. Refresh the consumers

For each consumer on a `file:` link: `npm install -D
"@fibber/eslint-config@file:<path>"`, naming the package (a bare `npm
install` keeps the old copy even after a version bump; without a bump,
uninstall it first: SKILL.md, "A stale copy"), check `npm ls
@fibber/eslint-config` shows the new version, lint every tree, fix or decide
what the change surfaced, commit there. Once the package is tagged: tag each
version and bump consumers deliberately, one at a time.
