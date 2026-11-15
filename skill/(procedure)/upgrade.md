# Upgrade: new findings after a version bump

The strictness is opt-out, so an upgrade of the package or of one of its
plugins turns new rules on, and changes old ones. That is the point: the
upgrade shows what the new rules see.

## In a consumer project

1. Bump `@fibber/eslint-config`: the tag; or, for a `file:` link, remove and
   re-add it (`npm uninstall @fibber/eslint-config`, then
   `npm install -D "@fibber/eslint-config@file:<path>"`), since npm keeps a
   linked copy and its dependencies by the lock entry (SKILL.md, "A stale
   copy"). If the project pins its own typescript-eslint packages, move them
   to the version the package now pins (`adopt.md` step 2); `npm ls
@typescript-eslint/utils` then shows one version, deduped.
2. Run every tree with `--no-cache` (type-aware results depend on other
   files) and count the findings per rule against the last run.
3. Per new or changed rule:
   - it finds real problems → fix the code;
   - it fights a decision of this project → off or configured in the project
     with the reason;
   - it fights something house-wide → propose it for the package
     (`change.md`).
4. Verify as in `adopt.md` step 6; commit with the version in the message.

## In the package (a plugin's new version)

1. Set the dependency to the new exact version (the package pins every
   dependency, so that one version of it means one rule set), `npm install`,
   and bump the package's own version.
2. `npm test`: the layer tests fail when a rule the layers name was removed or
   deprecated, or a core rule is on beside its new typescript-eslint
   extension. Fix the layer as each failure says.
3. `npm run lint`: the package lints itself with its layers, so new rules
   show here first.
4. `npm run types:check` (types follow the plugins' types).
5. Commit, push, then refresh and lint the consumers (`change.md` step 5).

A rule a plugin newly prints a warning about (a no-op, like
`import-x/no-unused-modules` under ESLint 10) is turned off in the layer with
that reason and a note of when to turn it back on.
