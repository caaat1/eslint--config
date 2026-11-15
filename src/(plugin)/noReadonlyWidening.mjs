// @ts-check
/** @import { TSESTree } from '@typescript-eslint/utils' */
import { AST_NODE_TYPES, ESLintUtils } from '@typescript-eslint/utils'
import ts from 'typescript'

import { hasPluginClassMemberModifier } from '../plugin/class/member/modifier/has/function.mjs'
import { readPluginClassMemberName } from '../plugin/class/member/name/read/function.mjs'

/**
 * @typedef {TSESTree.ClassDeclaration
 *   | TSESTree.ClassExpression
 * } ClassNode
 */

/** @param {ts.Node} node */
function isReadonly(node) {
  return hasPluginClassMemberModifier(node, ts.ModifierFlags.Readonly)
}

/**
 * The first of a class's base types declaring the property `name` readonly.
 *
 * @param {readonly ts.BaseType[]} baseTypes
 * @param {string} name
 */
function findReadonlyDeclarer(baseTypes, name) {
  return baseTypes.find((base) =>
    (base.getProperty(name)?.declarations ?? []).some(
      (declaration) =>
        ts.isPropertyDeclaration(declaration) && isReadonly(declaration)
    )
  )
}

export const ruleNoReadonlyWidening = ESLintUtils.RuleCreator.withoutDocs({
  create(context) {
    const services = ESLintUtils.getParserServices(context)
    const checker = services.program.getTypeChecker()

    /**
     * @param {TSESTree.ClassElement} element
     * @param {readonly ts.BaseType[]} baseTypes
     */
    function checkElement(element, baseTypes) {
      // Concrete instance properties: the base types are the instance side,
      // where a static property is never found.
      if (
        element.type !== AST_NODE_TYPES.PropertyDefinition ||
        element.static
      ) {
        return
      }
      const member = services.esTreeNodeToTSNodeMap.get(element)
      const name = readPluginClassMemberName(member)
      if (name === undefined || isReadonly(member)) {
        return
      }
      const declarer = findReadonlyDeclarer(baseTypes, name)
      if (declarer === undefined) {
        return
      }
      context.report({
        data: { ancestor: declarer.symbol.name, name },
        messageId: 'readonlyDropped',
        node: element.key,
      })
    }

    /** @param {ClassNode} classNode */
    function checkClass(classNode) {
      const baseTypes =
        checker
          .getTypeAtLocation(services.esTreeNodeToTSNodeMap.get(classNode))
          .getBaseTypes() ?? []
      for (const element of classNode.body.body) {
        checkElement(element, baseTypes)
      }
    }

    return { ClassDeclaration: checkClass, ClassExpression: checkClass }
  },
  meta: {
    defaultOptions: [],
    docs: {
      description:
        "Disallow dropping a property's `readonly` relative to what an " +
        'ancestor class declares. TypeScript does not enforce this ' +
        "itself: a subclass's own declaration governs its member's " +
        'mutability, whatever the ancestor said, so a redeclaration ' +
        'without `readonly` may reassign, even through a reference typed ' +
        'as the ancestor.',
    },
    messages: {
      readonlyDropped:
        "'{{name}}' is declared `readonly` on ancestor '{{ancestor}}' " +
        "but not here; keep it `readonly`, or the ancestor's `readonly` " +
        'is a lie for this subclass.',
    },
    schema: [],
    type: 'problem',
  },
})
