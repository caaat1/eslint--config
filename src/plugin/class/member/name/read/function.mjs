// @ts-check
import ts from 'typescript'

/**
 * A class member's name, when it is static text (an identifier, a string or
 * a numeric literal); `undefined` for a computed or private name, or no
 * node.
 *
 * @param {ts.Node | undefined} node
 * @returns {string | undefined}
 */
export function readPluginClassMemberName(node) {
  if (node === undefined || !('name' in node) || node.name === undefined) {
    return
  }
  const { name } = /** @type {{ name: ts.PropertyName }} */ (node)
  return ts.isIdentifier(name) ||
    ts.isStringLiteral(name) ||
    ts.isNumericLiteral(name)
    ? name.text
    : undefined
}
