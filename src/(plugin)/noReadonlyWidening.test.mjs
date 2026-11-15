// @ts-check
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { after, describe, it } from 'node:test'

import tsParser from '@typescript-eslint/parser'
import { RuleTester } from '@typescript-eslint/rule-tester'

import { ruleNoReadonlyWidening } from './noReadonlyWidening.mjs'

RuleTester.afterAll = after
RuleTester.describe = (name, body) => {
  describe(name, body)
}
RuleTester.it = (name, body) => {
  it(name, body)
}

const fixtureDir = path.join(import.meta.dirname, '..', 'plugin', 'fixture')

// Each case's `code` is read off the fixture file rather than duplicated
// inline: type-aware parsing needs `filename` to resolve to a real file in
// the fixtures' program anyway, so the file stays the single source.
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

ruleTester.run('no-readonly-widening', ruleNoReadonlyWidening, {
  invalid: [
    {
      code: readFixture('readonlyWidening/dropsReadonly.ts'),
      errors: [
        {
          data: { ancestor: 'Base', name: 'abstractReadonly' },
          messageId: 'readonlyDropped',
        },
        {
          data: { ancestor: 'Base', name: 'concreteReadonly' },
          messageId: 'readonlyDropped',
        },
      ],
      filename: 'readonlyWidening/dropsReadonly.ts',
      name:
        'dropping readonly on an override of an abstract-readonly ' +
        'ancestor member, and of a concrete-readonly ancestor member',
    },
  ],
  valid: [
    {
      code: readFixture('readonlyWidening/valid.ts'),
      filename: 'readonlyWidening/valid.ts',
      name:
        'readonly kept on overrides of both an abstract and a concrete ' +
        'ancestor readonly member; a member the ancestor never marked ' +
        'readonly needs no readonly; a member with no ancestor relation ' +
        'needs no readonly',
    },
  ],
})
