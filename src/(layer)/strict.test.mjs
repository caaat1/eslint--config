// @ts-check
import assert from 'node:assert/strict'
import { test } from 'node:test'

import { builtinRules } from 'eslint/use-at-your-own-risk'

import { layerLanguageJavaScript } from './(language)/javascript.mjs'
import { layerRoleTest } from './(role)/test.mjs'
import { layerStrict } from './strict.mjs'

const plugins = new Map(Object.entries(layerStrict.plugins ?? {}))
const layers = [layerStrict, layerLanguageJavaScript, layerRoleTest]

/** @param {import('eslint').Linter.RuleEntry | undefined} entry */
function isOn(entry) {
  const severity = Array.isArray(entry) ? entry[0] : entry
  return severity !== undefined && severity !== 'off' && severity !== 0
}

/**
 * The rule's meta, from ESLint for a core rule and from the layer's plugins
 * for a plugin's; undefined when no such rule exists.
 *
 * @param {string} id
 */
function readRuleMeta(id) {
  const slash = id.lastIndexOf('/')
  if (slash === -1) {
    /* eslint-disable-next-line @typescript-eslint/no-deprecated --
       ESLint deprecates this registry without naming a successor; it is
       the only runtime access to a core rule's meta. */
    return builtinRules.get(id)?.meta
  }
  const plugin = plugins.get(id.slice(0, slash))
  const rules = new Map(Object.entries(plugin?.rules ?? {}))
  return rules.get(id.slice(slash + 1))?.meta
}

/** Every rule entry of every layer, by layer name. */
function readLayerEntries() {
  return layers.flatMap((layer) =>
    Object.entries(layer.rules ?? {}).map(([id, entry]) => ({
      entry,
      id,
      layer: layer.name ?? 'a layer',
    }))
  )
}

test(
  'every rule a layer names exists in ESLint or the strict ' +
    'layer’s plugins',
  () => {
    for (const { id, layer } of readLayerEntries()) {
      assert.notEqual(
        readRuleMeta(id),
        undefined,
        `${layer}: ${id}: no such rule`
      )
    }
  }
)

test('no rule on in a layer is deprecated', () => {
  for (const { entry, id, layer } of readLayerEntries()) {
    if (!isOn(entry)) {
      continue
    }
    const deprecated = readRuleMeta(id)?.deprecated
    assert.ok(
      deprecated === undefined || deprecated === false,
      `${layer}: ${id} is deprecated`
    )
  }
})

test('a core rule is off while its typescript-eslint extension is on', () => {
  const entries = new Map(Object.entries(layerStrict.rules ?? {}))
  const rules = plugins.get('@typescript-eslint')?.rules ?? {}
  for (const [name, rule] of Object.entries(rules)) {
    // typescript-eslint's own docs field, unknown to ESLint's meta type.
    const { extendsBaseRule } =
      /** @type {{ extendsBaseRule?: string | boolean }} */ (
        rule.meta?.docs ?? {}
      )
    if (
      extendsBaseRule === undefined ||
      extendsBaseRule === false ||
      !isOn(entries.get(`@typescript-eslint/${name}`))
    ) {
      continue
    }
    const base = extendsBaseRule === true ? name : extendsBaseRule
    assert.ok(
      !isOn(entries.get(base)),
      `${base} is on beside @typescript-eslint/${name}, which extends it`
    )
  }
})

test('every rule of the house’s plugin is on in the strict layer', () => {
  const entries = new Map(Object.entries(layerStrict.rules ?? {}))
  const names = Object.keys(plugins.get('@fibber')?.rules ?? {})
  for (const name of names) {
    assert.ok(isOn(entries.get(`@fibber/${name}`)), `@fibber/${name} is off`)
  }
})
