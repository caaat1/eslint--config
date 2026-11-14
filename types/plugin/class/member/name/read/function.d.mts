/**
 * A class member's name, when it is static text (an identifier, a string or
 * a numeric literal); `undefined` for a computed or private name, or no
 * node.
 *
 * @param {ts.Node | undefined} node
 * @returns {string | undefined}
 */
export function readPluginClassMemberName(node: ts.Node | undefined): string | undefined;
import ts from 'typescript';
