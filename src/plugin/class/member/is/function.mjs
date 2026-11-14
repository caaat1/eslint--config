// @ts-check
import ts from 'typescript'

/**
 * Whether a TypeScript node is a class member the local rules compare
 * across a class hierarchy: a method, a property or an accessor.
 *
 * @param {ts.Node} node
 * @returns {boolean}
 */
export function isPluginClassMember(node) {
  return (
    ts.isMethodDeclaration(node) ||
    ts.isPropertyDeclaration(node) ||
    ts.isGetAccessor(node) ||
    ts.isSetAccessor(node)
  )
}
