// @ts-check
import path from 'node:path'

import { syncConsumer, syncInstalledPath } from './sync/function.mjs'

/**
 * Copies the package's `src/` and `types/` into a consumer project's
 * installed copy, for trying out an edit (the member order, a rule's
 * options) without a release: npm refreshes a `file:` copy only on a new
 * version installed by name. See ./sync/function.mjs for what it copies and
 * when it refuses.
 *
 * Usage: node sync.mjs <consumer project root>
 */

const exitUsage = 2
const exitRefused = 1
// argv[0] is node, argv[1] this script.
const firstArgument = 2

/** @param {{ copied: string[], stale: string[] }} result */
function report({ copied, stale }) {
  process.stdout.write(
    `Copied ${String(copied.length)} files into ${syncInstalledPath}. ` +
      "Restart the ESLint server in the consumer's editor.\n"
  )
  for (const file of stale) {
    process.stdout.write(`  stale in the copy, not deleted: ${file}\n`)
  }
}

/** @param {string[]} argv */
async function main(argv) {
  const [consumerArgument] = argv
  if (consumerArgument === undefined) {
    process.stderr.write('Usage: node sync.mjs <consumer project root>\n')
    return exitUsage
  }
  try {
    report(await syncConsumer({ consumerRoot: path.resolve(consumerArgument) }))
    return 0
  } catch (error) {
    process.stderr.write(
      `Refused: ${error instanceof Error ? error.message : String(error)}\n`
    )
    return exitRefused
  }
}

process.exitCode = await main(process.argv.slice(firstArgument))
