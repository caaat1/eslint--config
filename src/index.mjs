// @ts-check

// The layers: config objects without `files`, applied by a project to its
// globs through defineConfig's `extends`, in this order: strict first, then
// a role layer, then a language layer, since what a language can't express
// (a JSDoc return type is no TypeScript annotation) overrides what a role
// relaxes.
export { layerLanguageJavaScript } from './(layer)/(language)/javascript.mjs'
export { layerRoleTest } from './(layer)/(role)/test.mjs'
export { layerStrict } from './(layer)/strict.mjs'

// The house's own rules (registered by the strict layer as `@fibber`), and
// the import-x derivation for a project's own tsconfig.
export { pluginFibber } from './(plugin)/index.mjs'
export { derivePluginImportX } from './(plugin)/importX/derive/function.mjs'

// Helpers for a project's own type-aware rules about classes.
export { readPluginClassBase } from './plugin/class/base/read/function.mjs'
export { isPluginClassElementMember } from './plugin/class/element/member/is/function.mjs'
export { isPluginClassMember } from './plugin/class/member/is/function.mjs'
export { hasPluginClassMemberModifier } from './plugin/class/member/modifier/has/function.mjs'
export { readPluginClassMemberName } from './plugin/class/member/name/read/function.mjs'
export { hasPluginClassMemberTag } from './plugin/class/member/tag/has/function.mjs'
