// @ts-check
import { AST_NODE_TYPES } from '@typescript-eslint/utils'

/**
 * @typedef {import('@typescript-eslint/utils').TSESTree.MethodDefinition
 *   | import('@typescript-eslint/utils').TSESTree.PropertyDefinition
 *   | import('@typescript-eslint/utils').TSESTree.TSAbstractMethodDefinition
 *   | import('@typescript-eslint/utils').TSESTree.TSAbstractPropertyDefinition
 * } PluginClassElementMember
 */

/**
 * Whether a class element (ESTree) is a member the local rules compare
 * across a hierarchy: a method, an accessor or a property, concrete or
 * abstract; not a constructor, an index signature or a static block.
 *
 * @param {import('@typescript-eslint/utils').TSESTree.ClassElement} element
 * @returns {element is PluginClassElementMember}
 */
export function isPluginClassElementMember(element) {
  return element.type === AST_NODE_TYPES.MethodDefinition ||
    element.type === AST_NODE_TYPES.TSAbstractMethodDefinition
    ? element.kind !== 'constructor'
    : element.type === AST_NODE_TYPES.PropertyDefinition ||
        element.type === AST_NODE_TYPES.TSAbstractPropertyDefinition
}
