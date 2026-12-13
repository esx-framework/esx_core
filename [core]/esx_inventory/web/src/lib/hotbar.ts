/* SPDX-License-Identifier: GPL-3.0-only */
import { itemKey, type InventoryItem } from "./types"

export type HotbarMap = Record<string, string | false>

export function normalizeHotbar(items: InventoryItem[], saved: unknown): HotbarMap {
  const slots = saved && typeof saved === "object" ? (saved as Record<string, unknown>) : {}
  const owned = new Set(items.filter((item) => item.count > 0).map(itemKey))
  const reserved = new Set(
    Array.from({ length: 5 }, (_, n) => slots[n + 1]).filter(
      (key): key is string => typeof key === "string" && owned.has(key),
    ),
  )
  const used = new Set<string>()
  const result: HotbarMap = {}

  for (let index = 1; index <= 5; index++) {
    const value = slots[index]
    let key: string | false = false
    if (Object.prototype.hasOwnProperty.call(slots, index)) {
      if (typeof value === "string" && owned.has(value) && !used.has(value)) key = value
    } else {
      const item = items.find((item) => item.slot === index - 1 && item.count > 0)
      const candidate = item && itemKey(item)
      if (candidate && !reserved.has(candidate) && !used.has(candidate)) key = candidate
    }
    result[index] = key
    if (key) used.add(key)
  }
  return result
}

export function assignHotbar(items: InventoryItem[], saved: HotbarMap, item: InventoryItem, index: number): HotbarMap {
  const updated = normalizeHotbar(items, saved)
  const key = itemKey(item)
  if (
    !Number.isInteger(index) ||
    index < 1 ||
    index > 5 ||
    !items.some((item) => itemKey(item) === key && item.count > 0)
  )
    return updated
  const previous = Object.keys(updated).find((slot) => updated[slot] === key)
  if (previous === String(index)) return updated
  const occupant = updated[index]
  if (previous) updated[previous] = occupant
  updated[index] = key
  return updated
}
