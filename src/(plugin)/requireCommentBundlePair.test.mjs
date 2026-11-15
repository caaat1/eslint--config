// @ts-check
import { after, describe, it } from 'node:test'

import { RuleTester } from '@typescript-eslint/rule-tester'

import { ruleRequireCommentBundlePair } from './requireCommentBundlePair.mjs'

RuleTester.afterAll = after
RuleTester.describe = (name, body) => {
  describe(name, body)
}
RuleTester.it = (name, body) => {
  it(name, body)
}

const ruleTester = new RuleTester()

ruleTester.run('require-comment-bundle-pair', ruleRequireCommentBundlePair, {
  invalid: [
    {
      code: '// [probe] orphan\nconst a = 1\n',
      errors: [{ data: { name: 'probe' }, messageId: 'loneBundle' }],
      name: 'a lone named comment',
    },
    {
      code: '// [a-b] one\n// [a-b] two\n/**\n * [solo] x\n * [solo] y\n */\n',
      errors: [{ data: { name: 'solo' }, messageId: 'loneBundle' }],
      name:
        'two distinct bundles, one complete and one lone; a name repeated ' +
        'inside one comment counts once',
    },
  ],
  valid: [
    {
      code: '// [probe] one\nconst a = 1\n// [probe] two\nconst b = 2\n',
      name: 'a bundle opening two line comments',
    },
    {
      code:
        '/**\n * [Foo.connect] one\n */\n' +
        'const a = 1\n// [Foo.connect] two\n',
      name: 'a bundle spanning a JSDoc block and a line comment, entity-scoped',
    },
    {
      code:
        '// [1, 2, 3] is an array\n' +
        '// see [Some Thing] and mid [probe] text\nconst a = 1\n',
      name: 'bracketed text that is not a bundle name is ignored',
    },
    {
      code:
        '/**\n * The element, like\n' +
        ' * [title](https://example.com/title), and\n' +
        ' * [scripts](https://example.com/scripts).\n */\nconst a = 1\n',
      name: 'a Markdown link opening a JSDoc line is not a bundle name',
    },
    {
      code: '// [not--kebab] one\n// [trailing-] two\nconst a = 1\n',
      name: 'a bracketed word that is no kebab-case name is ignored',
    },
  ],
})
