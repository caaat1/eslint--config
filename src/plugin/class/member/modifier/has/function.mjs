// @ts-check
import ts from 'typescript'

/**
 * Whether a class member carries a modifier (`abstract`, `override`,
 * `static`, …), given as a `ts.ModifierFlags` flag.
 *
 * @param {ts.Node} node
 * @param {ts.ModifierFlags} flag
 * @returns {boolean}
 */
export function hasPluginClassMemberModifier(node, flag) {
  const flags = ts.getCombinedModifierFlags(
    /** @type {ts.Declaration} */ (node)
  )
  // eslint-disable-next-line no-bitwise -- ts.ModifierFlags is a bit set.
  return (flags & flag) !== 0
}
