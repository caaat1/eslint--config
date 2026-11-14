// @ts-check
import ts from 'typescript'

/**
 * The declaration of the class a class `extends`, if any, read off the AST:
 * the checker exposes no type for a base class's static side, so a rule
 * comparing static members walks this chain instead.
 *
 * @param {ts.TypeChecker} checker
 * @param {ts.ClassLikeDeclaration} classDecl
 * @returns {ts.ClassLikeDeclaration | undefined}
 */
export function readPluginClassBase(checker, classDecl) {
  const expression = classDecl.heritageClauses?.find(
    ({ token }) => token === ts.SyntaxKind.ExtendsKeyword
  )?.types[0]?.expression
  if (expression === undefined) {
    return
  }
  let symbol = checker.getSymbolAtLocation(expression)
  // An ancestor imported from another module resolves to its import
  // binding first, not the class itself.
  // eslint-disable-next-line no-bitwise -- ts.SymbolFlags is a bit set.
  if (symbol !== undefined && (symbol.flags & ts.SymbolFlags.Alias) !== 0) {
    symbol = checker.getAliasedSymbol(symbol)
  }
  return /** @type {ts.ClassLikeDeclaration | undefined} */ (
    symbol?.declarations?.find(
      (declaration) =>
        ts.isClassDeclaration(declaration) || ts.isClassExpression(declaration)
    )
  )
}
