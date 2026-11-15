export const ruleNoVisibilityWidening: ESLintUtils.RuleModule<"visibilityWidened", never[], unknown, ESLintUtils.RuleListener>;
export type ClassNode = TSESTree.ClassDeclaration | TSESTree.ClassExpression;
export type Accessibility = (typeof accessibilities)[number];
import { ESLintUtils } from '@typescript-eslint/utils';
import type { TSESTree } from '@typescript-eslint/utils';
/**
 * @typedef {TSESTree.ClassDeclaration
 *   | TSESTree.ClassExpression
 * } ClassNode
 */
/** @typedef {(typeof accessibilities)[number]} Accessibility */
/** Narrowest first. */
declare const accessibilities: readonly ["private", "protected", "public"];
export {};
