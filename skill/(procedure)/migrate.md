# Migrate: a copied `eslint.config/` tree onto the package

Most house projects carry a copy of the suite from henna's era (an
`eslint.config/` folder with `(array)/`, `(object)/`, `(plugin)/`), each
drifted its own way. Migration keeps what is the project's own and drops
what the package now provides. Take everything in the copy with skepticism:
henna is stale, and its comments' claims were often wrong.

## 1. Inventory

List the copy's files and, before changing anything, record the baseline:
the finding count per tree (`--format json`, counted per `ruleId`), so the
migration's effect can be shown.

## 2. Diff the rules against the layer

Run the bundled script for one representative file per tree:

```sh
node <skill dir>/script/rule/diff.mjs <project root> <file in the tree>
```

It loads the project's effective config for that file (through the
project's own ESLint) and compares each rule with `layerStrict`, printing
three lists: rules the project sets differently, rules the project lacks
(on in the layer), and rules the layer doesn't know (removed, renamed or a
project plugin's). In "unknown", a rule may be one the layer has under
another plugin key: henna registered eslint-plugin-import-x as `import`, so
`import/order` there is `import-x/order` here (rename its disable comments
too). Then classify each difference with its comment in the copy:

| The difference                                             | Goes                                   |
| ---------------------------------------------------------- | -------------------------------------- |
| The same as the layer                                      | nowhere: drop it                       |
| A decision of this project, with a reason that still holds | the project's object, the reason kept  |
| An improvement true of every house project                 | proposed for the package (`change.md`) |
| Stale: deprecated rule, reasonless off, henna's leftover   | dropped, after asking when unsure      |

Show the user the classification as a table with a lean per row before
writing anything.

## 3. Local rules

- A rule the package now ships (`no-readonly-widening`,
  `no-visibility-widening`, `require-comment-bundle-pair`): drop the copy; the
  ids become `@fibber/<rule>` (search and update any `eslint-disable`
  comments).
- A rule only this project needs: keep it in the project's `(plugin)/`, take
  its class helpers from the package (`(procedure)/rule.md`), and drop the
  copied helpers.
- henna-era rules reading decorators (`@backMethod`, `@finalizeMethod`) only
  fit a project that still uses those decorators; jade's doc-tag versions are
  its own.

## 4. Replace

1. Install the package (`adopt.md`, step 2).
2. Rewrite each object to extend the layers and keep only the project's part
   (`adopt.md`, step 3).
3. Recycle the copied files the package now provides (`git rm --cached`
   first, then the Recycle Bin; check a folder holds nothing untracked before
   recycling it whole).
4. Remove the dependencies the project no longer imports: for each ESLint
   plugin in package.json, count its imports in the project's code; uninstall
   those at zero (the package brings them).

## 5. Verify and report

- `adopt.md` step 6.
- The finding count per tree against the baseline. More findings is expected
  (the strictness went up); triage them as in `adopt.md` step 5.
- Report: what moved to the project, what was proposed for the package, what
  was dropped and why.
