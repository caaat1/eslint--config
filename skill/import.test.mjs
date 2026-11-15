// @ts-check
import assert from 'node:assert/strict'
import { readFile, readdir } from 'node:fs/promises'
import path from 'node:path'
import { test } from 'node:test'

// The whole API, as the namespace a consumer's import resolves against.
const api = await import('../src/index.mjs')

// The skill and the package change in the same repo; these hold them in
// step: what the skill imports exists, and what the package exports is
// named in the skill.

/** The skill's Markdown files, as text. */
async function readSkillTexts() {
  const files = await readdir(import.meta.dirname, { recursive: true })
  const markdown = files.filter((file) => file.endsWith('.md'))
  return Promise.all(
    markdown.map(async (file) =>
      readFile(path.join(import.meta.dirname, file), 'utf8')
    )
  )
}

/**
 * The names an import from the package brings in, across a text's code
 * blocks.
 *
 * @param {string} text
 */
function readImportedNames(text) {
  const imports = text.matchAll(
    /import \{(?<names>[^}]+)\} from '@fibber\/eslint-config'/gu
  )
  return [...imports].flatMap(({ groups }) =>
    (groups?.names ?? '')
      .split(',')
      .map((name) => name.trim())
      .filter((name) => name !== '')
  )
}

test('every name the skill imports from the package is exported', async () => {
  const exported = new Set(Object.keys(api))
  const texts = await readSkillTexts()
  const names = texts.flatMap((text) => readImportedNames(text))
  assert.ok(names.length > 0, 'the skill shows no import from the package')
  for (const name of names) {
    assert.ok(exported.has(name), `the skill imports ${name}, not exported`)
  }
})

test('every export of the package is named in SKILL.md', async () => {
  const skill = await readFile(
    path.join(import.meta.dirname, 'SKILL.md'),
    'utf8'
  )
  for (const name of Object.keys(api)) {
    assert.ok(skill.includes(`\`${name}\``), `SKILL.md doesn't name ${name}`)
  }
})
