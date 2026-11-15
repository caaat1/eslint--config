// @ts-check
/** @import { TSESTree } from '@typescript-eslint/utils' */
import { ESLintUtils } from '@typescript-eslint/utils'
import ts from 'typescript'

import { isPluginClassElementMember } from '../plugin/class/element/member/is/function.mjs'
import { isPluginClassMember } from '../plugin/class/member/is/function.mjs'
import { hasPluginClassMemberModifier } from '../plugin/class/member/modifier/has/function.mjs'
import { readPluginClassMemberName } from '../plugin/class/member/name/read/function.mjs'

/**
 * @typedef {TSESTree.ClassDeclaration
 *   | TSESTree.ClassExpression
 * } ClassNode
 */
/** @typedef {(typeof accessibilities)[number]} Accessibility */

/** Narrowest first. */
const accessibilities = /** @type {const} */ ([
  'private',
  'protected',
  'public',
])

/**
 * @param {ts.Node} node
 * @returns {Accessibility}
 */
function readAccessibility(node) {
  if (hasPluginClassMemberModifier(node, ts.ModifierFlags.Private)) {
    return 'private'
  }
  return hasPluginClassMemberModifier(node, ts.ModifierFlags.Protected)
    ? 'protected'
    : 'public'
}

/** @param {Accessibility} accessibility */
function rank(accessibility) {
  return accessibilities.indexOf(accessibility)
}

/**
 * The narrowest accessibility any of the base types declares for `name`.
 *
 * @param {readonly ts.Type[]} baseTypes
 * @param {string} name
 */
function findNarrowestAncestorAccessibility(baseTypes, name) {
  const ranks = baseTypes.flatMap((base) =>
    (base.getProperty(name)?.declarations ?? [])
      .filter((declaration) => isPluginClassMember(declaration))
      .map((declaration) => rank(readAccessibility(declaration)))
  )
  return ranks.length === 0 ? undefined : accessibilities.at(Math.min(...ranks))
}

/**
 * The types of the classes a class extends: its constructor types, whose
 * properties are the static members.
 *
 * @param {ts.TypeChecker} checker
 * @param {ts.ClassLikeDeclaration} classDecl
 */
function readStaticBaseTypes(checker, classDecl) {
  const extended = classDecl.heritageClauses?.find(
    ({ token }) => token === ts.SyntaxKind.ExtendsKeyword
  )
  return (extended?.types ?? []).map(({ expression }) =>
    checker.getTypeAtLocation(expression)
  )
}

/**
 * How a member widens the narrowest accessibility its ancestors declare,
 * if it does.
 *
 * @param {{
 *   baseTypes: readonly ts.Type[]
 *   member: ts.Node
 *   name: string
 * }} subject
 * @returns {{ base: Accessibility, child: Accessibility } | undefined}
 */
function findWidening({ baseTypes, member, name }) {
  const base = findNarrowestAncestorAccessibility(baseTypes, name)
  const child = readAccessibility(member)
  return base !== undefined && rank(child) > rank(base)
    ? { base, child }
    : undefined
}

export const ruleNoVisibilityWidening = ESLintUtils.RuleCreator.withoutDocs({
  create(context) {
    const services = ESLintUtils.getParserServices(context)
    const checker = services.program.getTypeChecker()

    /**
     * @param {TSESTree.ClassElement} element
     * @param {{
     *   instance: readonly ts.Type[]
     *   static: readonly ts.Type[]
     * }} baseTypes
     */
    function checkElement(element, baseTypes) {
      if (!isPluginClassElementMember(element)) {
        return
      }
      const member = services.esTreeNodeToTSNodeMap.get(element)
      const name = readPluginClassMemberName(member)
      if (name === undefined) {
        return
      }
      const widening = findWidening({
        baseTypes: element.static ? baseTypes.static : baseTypes.instance,
        member,
        name,
      })
      if (widening === undefined) {
        return
      }
      context.report({
        data: { ...widening, name },
        messageId: 'visibilityWidened',
        node: element.key,
      })
    }

    /** @param {ClassNode} classNode */
    function checkClass(classNode) {
      const classDecl = services.esTreeNodeToTSNodeMap.get(classNode)
      const baseTypes = {
        instance: checker.getTypeAtLocation(classDecl).getBaseTypes() ?? [],
        static: readStaticBaseTypes(checker, classDecl),
      }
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
        "Disallow widening a member's visibility beyond what an " +
        'ancestor class declares, for instance and static members alike.',
    },
    messages: {
      visibilityWidened:
        "'{{name}}' widens visibility from '{{base}}' (an ancestor's) " +
        "to '{{child}}'; keep it '{{base}}'.",
    },
    schema: [],
    type: 'problem',
  },
})
