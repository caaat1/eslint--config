// @ts-check
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { after, describe, it } from 'node:test'

import tsParser from '@typescript-eslint/parser'
import { RuleTester } from '@typescript-eslint/rule-tester'

import { ruleNoVisibilityWidening } from './noVisibilityWidening.mjs'

RuleTester.afterAll = after
RuleTester.describe = (name, body) => {
  describe(name, body)
}
RuleTester.it = (name, body) => {
  it(name, body)
}

const fixtureDir = path.join(import.meta.dirname, '..', 'plugin', 'fixture')

/** @param {string} relativePath */
function readFixture(relativePath) {
  return readFileSync(path.join(fixtureDir, relativePath), 'utf8')
}

const ruleTester = new RuleTester({
  languageOptions: {
    parser: tsParser,
    parserOptions: {
      project: './tsconfig.json',
      sourceType: 'module',
      tsconfigRootDir: fixtureDir,
    },
  },
})

ruleTester.run('no-visibility-widening', ruleNoVisibilityWidening, {
  invalid: [
    {
      code: readFixture('noVisibilityWidening/widensVisibility.ts'),
      errors: [
        {
          data: {
            base: 'protected',
            child: 'public',
            name: 'protectedStaticMember',
          },
          messageId: 'visibilityWidened',
        },
        {
          data: { base: 'protected', child: 'public', name: 'protectedMember' },
          messageId: 'visibilityWidened',
        },
        {
          data: {
            base: 'protected',
            child: 'public',
            name: 'protectedStaticMember',
          },
          messageId: 'visibilityWidened',
        },
      ],
      filename: 'noVisibilityWidening/widensVisibility.ts',
      name:
        'widening a protected ancestor member to public on override: an ' +
        'instance member, a static, and a static inherited through a ' +
        'middle class',
    },
  ],
  valid: [
    {
      code: readFixture('noVisibilityWidening/valid.ts'),
      filename: 'noVisibilityWidening/valid.ts',
      name:
        'visibility kept the same as the ancestor on override, static or ' +
        'not; a static never matches a same-named instance member; a ' +
        'member with no ancestor relation needs no match',
    },
  ],
})
