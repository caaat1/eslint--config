export const ruleNoVisibilityWidening: ESLintUtils.RuleModule<"visibilityWidened", never[], unknown, ESLintUtils.RuleListener>;
export type ClassNode = import("@typescript-eslint/utils").TSESTree.ClassDeclaration | import("@typescript-eslint/utils").TSESTree.ClassExpression;
export type Accessibility = (typeof accessibilities)[number];
import { ESLintUtils } from '@typescript-eslint/utils';
/**
 * @typedef {import('@typescript-eslint/utils').TSESTree.ClassDeclaration
 *   | import('@typescript-eslint/utils').TSESTree.ClassExpression
 * } ClassNode
 */
/** @typedef {(typeof accessibilities)[number]} Accessibility */
/** Narrowest first. */
declare const accessibilities: readonly ["private", "protected", "public"];
export {};
