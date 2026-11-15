// @ts-check
import assert from 'node:assert/strict'
import { mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { test } from 'node:test'

import { syncConsumer } from './function.mjs'

const dependencies = { 'eslint-plugin-unicorn': '79.0.0' }

/**
 * Writes files under a root, creating their folders.
 *
 * @param {string} root
 * @param {Record<string, string>} files
 */
async function writeFiles(root, files) {
  await Promise.all(
    Object.entries(files).map(async ([file, text]) => {
      await mkdir(path.dirname(path.join(root, file)), { recursive: true })
      await writeFile(path.join(root, file), text)
    })
  )
}

/**
 * A package and a consumer with an installed copy of it, in a fresh
 * temporary folder (left for the system to clean, as the house deletes
 * nothing outside the Recycle Bin).
 *
 * @param {Record<string, string>} installedDependencies
 */
async function makeProjects(installedDependencies) {
  const root = await mkdtemp(path.join(os.tmpdir(), 'eslint-config-sync-'))
  const source = path.join(root, 'package')
  const consumer = path.join(root, 'consumer')
  const installed = path.join(consumer, 'node_modules/@fibber/eslint-config')
  await writeFiles(source, {
    'package.json': JSON.stringify({ dependencies }),
    'src/(layer)/strict.mjs': 'export const edited = true\n',
    'src/(layer)/strict.test.mjs': 'test\n',
    'src/plugin/fixture/backing/base.ts': 'fixture\n',
    'types/(layer)/strict.d.mts': 'export const edited: boolean\n',
  })
  await writeFiles(installed, {
    'package.json': JSON.stringify({ dependencies: installedDependencies }),
    'src/(layer)/removed.mjs': 'old\n',
    'src/(layer)/strict.mjs': 'export const edited = false\n',
  })
  return { consumer, installed, source }
}

test(
  'copies the shipped files into the installed copy, and reports ' +
    'stale ones',
  async () => {
    const { consumer, installed, source } = await makeProjects(dependencies)
    const { copied, stale } = await syncConsumer({
      consumerRoot: consumer,
      sourceRoot: source,
    })
    assert.equal(
      await readFile(path.join(installed, 'src/(layer)/strict.mjs'), 'utf8'),
      'export const edited = true\n'
    )
    assert.deepEqual(
      copied
        .map((file) => file.split(path.sep).join('/'))
        .toSorted((left, right) => left.localeCompare(right)),
      ['src/(layer)/strict.mjs', 'types/(layer)/strict.d.mts']
    )
    assert.deepEqual(
      stale.map((file) => file.split(path.sep).join('/')),
      ['src/(layer)/removed.mjs']
    )
  }
)

test('refuses when the dependencies differ from the installed copy’s', async () => {
  const { consumer, installed, source } = await makeProjects({
    'eslint-plugin-unicorn': '78.0.0',
  })
  await assert.rejects(
    syncConsumer({ consumerRoot: consumer, sourceRoot: source }),
    /dependencies differ/u
  )
  assert.equal(
    await readFile(path.join(installed, 'src/(layer)/strict.mjs'), 'utf8'),
    'export const edited = false\n'
  )
})
