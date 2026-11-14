/**
 * Whether a class member carries a modifier (`abstract`, `override`,
 * `static`, …), given as a `ts.ModifierFlags` flag.
 *
 * @param {ts.Node} node
 * @param {ts.ModifierFlags} flag
 * @returns {boolean}
 */
export function hasPluginClassMemberModifier(node: ts.Node, flag: ts.ModifierFlags): boolean;
import ts from 'typescript';
