/*
 * SPDX-License-Identifier: GPL-3.0-only
 * Copyright (C) 2022-2026 ESX Framework
 */

import catalog from "./icon-packs.json"

export const ICON_PACKS = catalog.packs
export const ICON_PACK_STORAGE_KEY = "esx_inventory:iconPack"

export interface IconConfig {
  defaultPack: string
  allowPlayerSelection: boolean
  aliases: Record<string, string>
  overrides: Record<string, string>
}

export const DEFAULT_ICON_CONFIG: IconConfig = {
  defaultPack: "default",
  allowPlayerSelection: true,
  aliases: {},
  overrides: {},
}

const defaultIcons = new Set(catalog.defaultIcons)
const categorizedIcons = new Map<string, string>()
for (const [category, names] of Object.entries(catalog.categories)) {
  for (const name of names) categorizedIcons.set(name, `${category}/${name}`)
}

export const isIconPack = (value: unknown): value is string => typeof value === "string" && (value === "local" || ICON_PACKS.some((pack) => pack.id === value))

export function normalizeIconConfig(value: Partial<IconConfig>): IconConfig {
  return { defaultPack: isIconPack(value.defaultPack) ? value.defaultPack : "default", allowPlayerSelection: value.allowPlayerSelection !== false, aliases: value.aliases && typeof value.aliases === "object" ? value.aliases : {}, overrides: value.overrides && typeof value.overrides === "object" ? value.overrides : {} }
}

export function readIconPreference(): string {
  try {
    const saved = localStorage.getItem(ICON_PACK_STORAGE_KEY)
    return isIconPack(saved) ? saved : "server"
  } catch {
    return "server"
  }
}

export function saveIconPreference(value: string) {
  try {
    if (value === "server") localStorage.removeItem(ICON_PACK_STORAGE_KEY)
    else if (isIconPack(value)) localStorage.setItem(ICON_PACK_STORAGE_KEY, value)
  } catch {
    // Storage may be disabled. Selection still works until the NUI reloads.
  }
}

export function activeIconPack(config: IconConfig, preference: string): string {
  return config.allowPlayerSelection && isIconPack(preference) ? preference : config.defaultPack
}

export function getItemImageSources(item: { name: string; image: string }, config: IconConfig, packId: string): string[] {
  const name = item.name.toLowerCase()
  const alias = config.aliases[item.name] ?? config.aliases[name]
  const iconName = typeof alias === "string" ? alias.toLowerCase() : name
  const pack = ICON_PACKS.find((candidate) => candidate.id === packId)
  const path = packId === "default" ? undefined : categorizedIcons.get(iconName)
  const remote = pack && path
    ? `https://raw.githubusercontent.com/SwisserDev/${pack.repo}/${pack.revision}/webp-100/${path}.webp`
    : undefined
  const bundled = defaultIcons.has(iconName) ? `../images/inventory-3d/${iconName}.png` : undefined
  const selected = packId === "default" ? bundled : remote

  const sources = [config.overrides[item.name] ?? config.overrides[name], selected, item.image, bundled]
  return [...new Set(sources.filter((url): url is string => typeof url === "string" && url.length > 0))]
}

// Avoid repeated failures when many slots/toasts use the same missing icon.
// Expiring entries let temporary CDN failures recover without restarting FiveM.
const failedImages = new Map<string, number>()
export function imageRecentlyFailed(url: string): boolean {
  const expiry = failedImages.get(url)
  if (expiry === undefined) return false
  if (expiry > Date.now()) return true
  failedImages.delete(url)
  return false
}

export function markImageFailed(url: string) {
  if (failedImages.size >= 512) failedImages.delete(failedImages.keys().next().value!)
  failedImages.set(url, Date.now() + 60_000)
}
