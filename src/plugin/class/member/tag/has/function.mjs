// @ts-check
import ts from 'typescript'

/**
 * Whether a class member's doc comment carries a tag, given by name without
 * its `@` (`backing`, `sealed`).
 *
 * @param {ts.Node} node
 * @param {string} tagName
 * @returns {boolean}
 */
export function hasPluginClassMemberTag(node, tagName) {
  return ts.getJSDocTags(node).some((tag) => tag.tagName.text === tagName)
}
