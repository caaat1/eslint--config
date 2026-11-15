// @ts-check

/**
 * The member types by kind, each kind keyed by the rule's own generic token
 * for it, in the house's order: the order of the keys and within each list
 * is the order the rule enforces. Within a kind, the order goes public,
 * protected, private, #private; static before decorated before instance
 * before abstract; then the same kinds without a modifier.
 *
 * @type {Record<string, readonly string[]>}
 */
/* eslint-disable sort-keys -- the keys' order is the member order itself */
const memberTypesByKind = {
  signature: ['signature', 'call-signature'],
  field: [
    'public-static-field',
    'protected-static-field',
    'private-static-field',
    '#private-static-field',
    'public-decorated-field',
    'protected-decorated-field',
    'private-decorated-field',
    'public-instance-field',
    'protected-instance-field',
    'private-instance-field',
    '#private-instance-field',
    'public-abstract-field',
    'protected-abstract-field',
    'public-field',
    'protected-field',
    'private-field',
    '#private-field',
    'static-field',
    'instance-field',
    'abstract-field',
    'decorated-field',
    'field',
  ],
  staticInitialization: ['static-initialization'],
  constructor: [
    'public-constructor',
    'protected-constructor',
    'private-constructor',
    'constructor',
  ],
  accessor: [
    'public-static-accessor',
    'protected-static-accessor',
    'private-static-accessor',
    '#private-static-accessor',
    'public-decorated-accessor',
    'protected-decorated-accessor',
    'private-decorated-accessor',
    'public-instance-accessor',
    'protected-instance-accessor',
    'private-instance-accessor',
    '#private-instance-accessor',
    'public-abstract-accessor',
    'protected-abstract-accessor',
    'public-accessor',
    'protected-accessor',
    'private-accessor',
    '#private-accessor',
    'static-accessor',
    'instance-accessor',
    'abstract-accessor',
    'decorated-accessor',
    'accessor',
  ],
  get: [
    'public-static-get',
    'protected-static-get',
    'private-static-get',
    '#private-static-get',
    'public-decorated-get',
    'protected-decorated-get',
    'private-decorated-get',
    'public-instance-get',
    'protected-instance-get',
    'private-instance-get',
    '#private-instance-get',
    'public-abstract-get',
    'protected-abstract-get',
    'public-get',
    'protected-get',
    'private-get',
    '#private-get',
    'static-get',
    'instance-get',
    'abstract-get',
    'decorated-get',
    'get',
  ],
  set: [
    'public-static-set',
    'protected-static-set',
    'private-static-set',
    '#private-static-set',
    'public-decorated-set',
    'protected-decorated-set',
    'private-decorated-set',
    'public-instance-set',
    'protected-instance-set',
    'private-instance-set',
    '#private-instance-set',
    'public-abstract-set',
    'protected-abstract-set',
    'public-set',
    'protected-set',
    'private-set',
    '#private-set',
    'static-set',
    'instance-set',
    'abstract-set',
    'decorated-set',
    'set',
  ],
  method: [
    'public-static-method',
    'protected-static-method',
    'private-static-method',
    '#private-static-method',
    'public-decorated-method',
    'protected-decorated-method',
    'private-decorated-method',
    'public-instance-method',
    'protected-instance-method',
    'private-instance-method',
    '#private-instance-method',
    'public-abstract-method',
    'protected-abstract-method',
    'public-method',
    'protected-method',
    'private-method',
    '#private-method',
    'static-method',
    'instance-method',
    'abstract-method',
    'decorated-method',
    'method',
  ],
}
/* eslint-enable sort-keys */

/**
 * The house's order of class members, for @typescript-eslint/member-ordering
 * (the user, 2026-11-15: start from the default, build the house's own on
 * it): typescript-eslint's default order as the starting set, grouped by
 * kind above so that it can be reshaped there; move a key or an entry, and
 * the rule follows. JavaScript keeps string keys in the order written, so
 * `Object.values` returns the kinds in that order.
 *
 * @type {readonly string[]}
 */
export const layerStrictMemberOrder = Object.values(memberTypesByKind).flat()
