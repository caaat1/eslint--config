/**
 * Whether a class member's doc comment carries a tag, given by name without
 * its `@` (`backing`, `sealed`).
 *
 * @param {ts.Node} node
 * @param {string} tagName
 * @returns {boolean}
 */
export function hasPluginClassMemberTag(node: ts.Node, tagName: string): boolean;
import ts from 'typescript';
