/**
 * Whether a TypeScript node is a class member the local rules compare
 * across a class hierarchy: a method, a property or an accessor.
 *
 * @param {ts.Node} node
 * @returns {boolean}
 */
export function isPluginClassMember(node: ts.Node): boolean;
import ts from 'typescript';
