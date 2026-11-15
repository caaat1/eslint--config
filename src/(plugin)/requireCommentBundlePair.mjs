// @ts-check
/** @import { TSESTree } from '@typescript-eslint/utils' */
import { ESLintUtils } from '@typescript-eslint/utils'

// A named comment opens with `[name]`, anchored to the comment's start (or a
// block comment's line start, past any leading `*`) so bracketed text
// mid-sentence and array-ish prose like `[1, 2]` never match. A `(` right
// after the `]` makes it a Markdown link (`[title](url)`), never a name.
// The name's shape is checked in code: a regex for it nests quantifiers.
const namedComment = /^\s*\*?\s*\[(?<name>[\w.-]+)\](?!\()/u
const entityName = /^[A-Z][A-Za-z0-9]*$/u
const localName = /^[a-z][a-z0-9-]*$/u

/**
 * Whether a bracketed word is a bundle name: lowercase kebab-case,
 * optionally scoped as `Entity.name`.
 *
 * @param {string} word
 */
function isBundleName(word) {
  const parts = word.split('.')
  const [entity, local] = parts.length === 1 ? [undefined, parts[0]] : parts
  const isLocalKebab =
    local !== undefined &&
    localName.test(local) &&
    !local.includes('--') &&
    !local.endsWith('-')
  const isEntityName = entity === undefined || entityName.test(entity)
  return (
    isLocalKebab && isEntityName && parts.length <= ['entity', 'local'].length
  )
}

/**
 * The bundle names a comment opens, one per line at most.
 *
 * @param {TSESTree.Comment} comment
 */
function readNames(comment) {
  /** @type {Set<string>} */
  const names = new Set()
  for (const line of comment.value.split('\n')) {
    const name = namedComment.exec(line)?.groups?.name
    if (name !== undefined && isBundleName(name)) {
      names.add(name)
    }
  }
  return names
}

export const ruleRequireCommentBundlePair = ESLintUtils.RuleCreator.withoutDocs(
  {
    create(context) {
      return {
        'Program:exit'() {
          /** @type {Map<string, TSESTree.Comment[]>} */
          const bundles = new Map()
          for (const comment of context.sourceCode.getAllComments()) {
            for (const name of readNames(comment)) {
              bundles.set(name, [...(bundles.get(name) ?? []), comment])
            }
          }
          for (const [name, members] of bundles) {
            const [lone] = members
            if (lone !== undefined && members.length === 1) {
              context.report({
                data: { name },
                loc: lone.loc,
                messageId: 'loneBundle',
              })
            }
          }
        },
      }
    },
    meta: {
      defaultOptions: [],
      docs: {
        description:
          'Require every comment bundle name to open at least two ' +
          'comments in its file: a bundle is a set of related comments ' +
          'that appear and disappear together, so a lone `[name]` ' +
          'comment is a leftover of a bundle whose siblings were deleted ' +
          '(or a name typo).',
      },
      messages: {
        loneBundle:
          "Comment bundle '{{name}}' opens only this comment; delete it " +
          'with its removed siblings, or fix the name to match them.',
      },
      schema: [],
      type: 'problem',
    },
  }
)
