// @ts-check
import { createRequire } from 'node:module'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

import { layerStrict } from '../../../src/index.mjs'

/**
 * Compares a project's effective ESLint rules for one file with the strict
 * layer's, both computed by the project's own ESLint, so that each side's
 * options are normalized the same way (defaults merged, severities as
 * numbers). Prints three lists: rules set differently, rules the layer turns
 * on that the project has off or lacks, and rules the layer doesn't know.
 *
 * Usage: node diff.mjs <project root> <file, relative to the root>
 */

/** @typedef {import('eslint').Linter.RuleEntry} RuleEntry */
/** @typedef {Record<string, RuleEntry>} Rules */
/**
 * The config ESLint calculates for a file, as far as it is read here.
 *
 * @typedef {{ rules?: Rules } | undefined} FileConfig
 */
/** @typedef {'differs' | 'lacks' | 'same'} Relation */

const exitUsage = 2
// argv[0] is node, argv[1] this script.
const firstArgument = 2
const off = 0
const warn = 1
const error = 2
/** @type {ReadonlyMap<string, number>} */
const severities = new Map([
  ['error', error],
  ['off', off],
  ['warn', warn],
])
const usage =
  'Usage: node diff.mjs <project root> <file, relative to the root>\n'

/** @param {RuleEntry | undefined} entry */
function readSeverity(entry) {
  const severity = Array.isArray(entry) ? entry[0] : entry
  if (severity === undefined) {
    return off
  }
  return typeof severity === 'number'
    ? severity
    : (severities.get(severity) ?? off)
}

/** @param {RuleEntry | undefined} entry */
function readOptions(entry) {
  return Array.isArray(entry) ? JSON.stringify(entry.slice(1)) : '[]'
}

/**
 * How the project's entry for a rule relates to the layer's.
 *
 * @param {RuleEntry} layerEntry
 * @param {RuleEntry | undefined} projectEntry
 * @returns {Relation}
 */
function relate(layerEntry, projectEntry) {
  const layerSeverity = readSeverity(layerEntry)
  const projectSeverity = readSeverity(projectEntry)
  if (projectSeverity === off) {
    return layerSeverity === off ? 'same' : 'lacks'
  }
  const isSame =
    layerSeverity === projectSeverity &&
    readOptions(layerEntry) === readOptions(projectEntry)
  return isSame ? 'same' : 'differs'
}

/**
 * The rules the project has on that the layer doesn't name.
 *
 * @param {Rules} project
 * @param {Rules} layer
 */
function findUnknown(project, layer) {
  const layerIds = new Set(Object.keys(layer))
  return Object.entries(project)
    .filter(([id, entry]) => !layerIds.has(id) && readSeverity(entry) > off)
    .map(([id]) => id)
}

/**
 * @param {Rules} project
 * @param {Rules} layer
 */
function compare(project, layer) {
  const projectRules = new Map(Object.entries(project))
  /** @type {{ differs: string[], lacks: string[], unknown: string[] }} */
  const lists = { differs: [], lacks: [], unknown: findUnknown(project, layer) }
  for (const [id, layerEntry] of Object.entries(layer)) {
    const projectEntry = projectRules.get(id)
    const relation = relate(layerEntry, projectEntry)
    if (relation === 'lacks') {
      lists.lacks.push(id)
    } else if (relation === 'differs') {
      lists.differs.push(
        `${id}\n` +
          `    layer:   ${JSON.stringify(layerEntry)}\n` +
          `    project: ${JSON.stringify(projectEntry)}`
      )
    }
  }
  return lists
}

/**
 * The project's and the layer's effective rules for the file, both through
 * the project's own ESLint, resolved from the project, not from here.
 *
 * @param {string} root
 * @param {string} file
 * @returns {Promise<{ layer: Rules, project: Rules }>}
 */
async function readRules(root, file) {
  const require = createRequire(path.join(root, 'package.json'))
  /* eslint-disable-next-line @typescript-eslint/no-unsafe-assignment --
     a module imported by a computed path is untyped, and ESLint's tree
     drops the parenthesis a JSDoc cast sits on; the cast states its shape. */
  const eslintModule = /** @type {typeof import('eslint')} */ (
    await import(pathToFileURL(require.resolve('eslint')).href)
  )
  // The file's own path as the pattern: ESLint doesn't count a
  // match-everything pattern (`**/*`) as matching a file.
  const pattern = path.relative(root, file).split(path.sep).join('/')
  const projectEslint = new eslintModule.ESLint({ cwd: root })
  const layerEslint = new eslintModule.ESLint({
    cwd: root,
    overrideConfig: [{ ...layerStrict, files: [pattern] }],
    overrideConfigFile: true,
  })
  /* eslint-disable-next-line @typescript-eslint/no-unsafe-assignment --
     ESLint types calculateConfigForFile's result as `any`; the cast
     states its shape. */
  const [projectConfig, layerConfig] = /** @type {[FileConfig, FileConfig]} */ (
    await Promise.all([
      projectEslint.calculateConfigForFile(file),
      layerEslint.calculateConfigForFile(file),
    ])
  )
  return {
    layer: layerConfig?.rules ?? {},
    project: projectConfig?.rules ?? {},
  }
}

/** @param {{ differs: string[], lacks: string[], unknown: string[] }} lists */
function print(lists) {
  const sections = [
    { lines: lists.differs, title: 'Set differently from the layer' },
    {
      lines: lists.lacks,
      title: 'On in the layer, off or absent in the project',
    },
    { lines: lists.unknown, title: 'Unknown to the layer' },
  ]
  for (const { lines, title } of sections) {
    process.stdout.write(`\n${title} (${String(lines.length)})\n`)
    const sorted = lines.toSorted((left, right) => left.localeCompare(right))
    for (const line of sorted) {
      process.stdout.write(`  ${line}\n`)
    }
  }
}

/** @param {string[]} argv */
async function main(argv) {
  const [rootArgument, fileArgument] = argv
  if (rootArgument === undefined || fileArgument === undefined) {
    process.stderr.write(usage)
    return exitUsage
  }
  const root = path.resolve(rootArgument)
  const { layer, project } = await readRules(
    root,
    path.resolve(root, fileArgument)
  )
  print(compare(project, layer))
  return 0
}

process.exitCode = await main(process.argv.slice(firstArgument))
