// @ts-check
import { cp, readFile, readdir } from 'node:fs/promises'
import path from 'node:path'

const packageRoot = path.resolve(import.meta.dirname, '../../../..')

/**
 * A package.json's dependencies, as one comparable text.
 *
 * @param {string} root
 */
async function readDependencies(root) {
  /** @type {unknown} */
  const manifest = JSON.parse(
    await readFile(path.join(root, 'package.json'), 'utf8')
  )
  const dependencies =
    typeof manifest === 'object' &&
    manifest !== null &&
    'dependencies' in manifest
      ? manifest.dependencies
      : {}
  return JSON.stringify(dependencies)
}

/**
 * Refuses when the package's dependencies differ from the installed copy's:
 * copying files can't bring a dependency along.
 *
 * @param {string} sourceRoot
 * @param {string} target
 */
async function assertSameDependencies(sourceRoot, target) {
  const [sourceDependencies, targetDependencies] = await Promise.all([
    readDependencies(sourceRoot),
    readDependencies(target),
  ])
  if (sourceDependencies !== targetDependencies) {
    throw new Error(
      "the package's dependencies differ from the installed copy's: " +
        'release it (bump the version, install it by name in the ' +
        'consumer) instead'
    )
  }
}

/**
 * Whether a path, relative to the package root, is shipped: the package's
 * `files` leave out the tests and the fixtures.
 *
 * @param {string} relativePath
 */
function isShipped(relativePath) {
  const posix = relativePath.split(path.sep).join('/')
  return !posix.endsWith('.test.mjs') && !posix.startsWith('src/plugin/fixture')
}

/**
 * Every file under the given folders, relative to `root`.
 *
 * @param {string} root
 * @param {readonly string[]} folders
 */
async function listFiles(root, folders) {
  const perFolder = await Promise.all(
    folders.map(async (folder) =>
      readdir(path.join(root, folder), { recursive: true, withFileTypes: true })
    )
  )
  return perFolder
    .flat()
    .filter((entry) => entry.isFile())
    .map((entry) =>
      path.relative(root, path.join(entry.parentPath, entry.name))
    )
}

/** Where a consumer has the package installed, relative to its root. */
export const syncInstalledPath = path.join(
  'node_modules',
  '@fibber',
  'eslint-config'
)

/**
 * Copies the package's `src/` and `types/` into a consumer's installed copy,
 * for trying out an edit without a release. Valid only while the package's
 * dependencies match the installed copy's; when they differ, it refuses,
 * and a release is needed. The tests and the fixtures are left out, as the
 * package's `files` leaves them out; a file only the copy has is reported,
 * not deleted.
 *
 * @param {{ consumerRoot: string, sourceRoot?: string }} options
 * @returns {Promise<{ copied: string[], stale: string[] }>}
 */
export async function syncConsumer({ consumerRoot, sourceRoot = packageRoot }) {
  const target = path.join(consumerRoot, syncInstalledPath)
  await assertSameDependencies(sourceRoot, target)
  const folders = ['src', 'types']
  const listed = await listFiles(sourceRoot, folders)
  const sourceFiles = listed.filter((file) => isShipped(file))
  await Promise.all(
    sourceFiles.map(async (file) =>
      cp(path.join(sourceRoot, file), path.join(target, file))
    )
  )
  const shipped = new Set(sourceFiles)
  const targetFiles = await listFiles(target, folders)
  return {
    copied: sourceFiles,
    stale: targetFiles.filter((file) => !shipped.has(file)),
  }
}
