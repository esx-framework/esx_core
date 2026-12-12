/* SPDX-License-Identifier: GPL-3.0-only */
import type React from "react"
import InventorySlot, { type InventorySlotProps } from "./inventory-slot"
import { itemKey, type InventoryItem } from "@/lib/types"

export interface InventoryProps {
  title: string
  icon?: React.ReactNode
  items: InventoryItem[]
  weightLabel: string
  maxWeight: number
  selectedItem: string | null
  setSelectedItem: (id: string | null) => void
  panel: "left" | "right"
  onSlotPointerDown: (item: InventoryItem, from: "left" | "right", e: React.PointerEvent) => void
  onUseItem?: (item: InventoryItem) => void
  onGiveToPlayer?: (item: InventoryItem, playerId: number, mode: "item" | "ammo") => void
  amount?: number
  setAmount?: (value: number) => void
  amountLabel?: string
  loadingPlayersLabel?: string
  noPlayersLabel?: string
  onStore?: (item: InventoryItem) => void
  storeLabel?: string
  onDropItem?: (item: InventoryItem) => void
  onTransfer?: (item: InventoryItem) => void
  canDropItem?: (item: InventoryItem) => boolean
  dropLabel?: string
  useLabel?: string
  giveLabel?: string
  giveAmmoLabel?: string
  transferLabel?: string
  emptyLabel?: string
  slotCount?: number
  slotOffset?: number
  maxVisibleRows?: number
  hotbarSlots?: number
}

export function slotProps(props: InventoryProps, item: InventoryItem | null, index: number): InventorySlotProps {
  return {
    item,
    panel: props.panel,
    slotIndex: index,
    isSelected: !!item && itemKey(item) === props.selectedItem,
    onSelect: () => item && props.setSelectedItem(itemKey(item)),
    onPointerDown: (event) => item && props.onSlotPointerDown(item, props.panel, event),
    onUse: item?.usable && props.onUseItem ? () => props.onUseItem!(item) : undefined,
    onGive:
      item?.canRemove && props.onGiveToPlayer ? (target) => props.onGiveToPlayer!(item, target, "item") : undefined,
    onGiveAmmo:
      item?.type === "item_weapon" && (item.ammo ?? 0) > 0 && props.onGiveToPlayer
        ? (target) => props.onGiveToPlayer!(item, target, "ammo")
        : undefined,
    amount: props.amount,
    setAmount: props.setAmount,
    amountLabel: props.amountLabel,
    loadingPlayersLabel: props.loadingPlayersLabel,
    noPlayersLabel: props.noPlayersLabel,
    onStore: item?.canRemove && item.type === "item_standard" && props.onStore ? () => props.onStore!(item) : undefined,
    storeLabel: props.storeLabel,
    onDropItem:
      item?.canRemove && props.onDropItem && (!props.canDropItem || props.canDropItem(item))
        ? () => props.onDropItem!(item)
        : undefined,
    onTransfer: item && props.onTransfer ? () => props.onTransfer!(item) : undefined,
    useLabel: props.useLabel,
    giveLabel: props.giveLabel,
    giveAmmoLabel: props.giveAmmoLabel,
    dropLabel: props.dropLabel,
    transferLabel: props.transferLabel,
    emptyLabel: props.emptyLabel,
    isHotbarSlot: index < (props.hotbarSlots ?? 0),
  }
}

export default function Inventory(props: InventoryProps) {
  const { title, items, weightLabel, maxWeight, slotCount = 25, slotOffset = 0 } = props
  const totalWeight = items.reduce((sum, item) => sum + item.weight * item.count, 0)
  return (
    <section className="inventory-grid-panel" aria-label={title}>
      <header>
        <h2>
          {props.icon}
          {title}
        </h2>
        <span>
          {items.length} / {slotCount}
        </span>
      </header>
      <div className="inventory-weight" aria-label={weightLabel}>
        <span>
          {totalWeight.toFixed(2)} / {maxWeight} kg
        </span>
        <div role="progressbar" aria-valuenow={totalWeight} aria-valuemin={0} aria-valuemax={maxWeight || undefined}>
          <i style={{ width: `${maxWeight > 0 ? Math.min(100, (totalWeight / maxWeight) * 100) : 0}%` }} />
        </div>
      </div>
      <div className="inventory-grid inventory-scroll">
        {Array.from({ length: slotCount }, (_, n) => {
          const index = n + slotOffset
          const item = items.find((item) => item.slot === index) ?? null
          return <InventorySlot key={index} {...slotProps(props, item, index)} />
        })}
      </div>
    </section>
  )
}
