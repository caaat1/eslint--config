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
export function isPluginClassElementMember(element: import("@typescript-eslint/utils").TSESTree.ClassElement): element is PluginClassElementMember;
export type PluginClassElementMember = import("@typescript-eslint/utils").TSESTree.MethodDefinition | import("@typescript-eslint/utils").TSESTree.PropertyDefinition | import("@typescript-eslint/utils").TSESTree.TSAbstractMethodDefinition | import("@typescript-eslint/utils").TSESTree.TSAbstractPropertyDefinition;
