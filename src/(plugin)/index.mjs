// @ts-check
import { ruleNoReadonlyWidening } from './noReadonlyWidening.mjs'
import { ruleNoVisibilityWidening } from './noVisibilityWidening.mjs'
import { ruleRequireCommentBundlePair } from './requireCommentBundlePair.mjs'

/** The house's own rules as one plugin, registered as `@fibber`. */
export const pluginFibber = {
  meta: { name: '@fibber/eslint-config' },
  rules: {
    'no-readonly-widening': ruleNoReadonlyWidening,
    'no-visibility-widening': ruleNoVisibilityWidening,
    'require-comment-bundle-pair': ruleRequireCommentBundlePair,
  },
}
