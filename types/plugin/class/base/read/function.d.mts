/**
 * The declaration of the class a class `extends`, if any, read off the AST:
 * the checker exposes no type for a base class's static side, so a rule
 * comparing static members walks this chain instead.
 *
 * @param {ts.TypeChecker} checker
 * @param {ts.ClassLikeDeclaration} classDecl
 * @returns {ts.ClassLikeDeclaration | undefined}
 */
export function readPluginClassBase(checker: ts.TypeChecker, classDecl: ts.ClassLikeDeclaration): ts.ClassLikeDeclaration | undefined;
import ts from 'typescript';
