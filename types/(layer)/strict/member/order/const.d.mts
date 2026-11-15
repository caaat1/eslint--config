/**
 * The house's order of class members, for @typescript-eslint/member-ordering
 * (the user, 2026-11-15: start from the default, build the house's own on
 * it). It is typescript-eslint's default order, written out entry by entry
 * as the starting set, so that it can be reshaped here: move an entry, or a
 * group, and the rule follows.
 *
 * Within a kind, the order goes public, protected, private, #private; static
 * before decorated before instance before abstract; then the same kinds
 * without a modifier.
 *
 * @type {readonly string[]}
 */
export const layerStrictMemberOrder: readonly string[];
