/* SPDX-License-Identifier: GPL-3.0-only */
import type React from "react"
import { useState } from "react"
import { createPortal } from "react-dom"
import { ArrowRightLeft, Crosshair, Gift, Package, Trash2 } from "lucide-react"
import type { InventoryItem } from "@/lib/types"
import ItemImage from "./item-image"
import RecipientMenu from "./recipient-menu"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "./ui/dropdown-menu"

export interface InventorySlotProps {
  item: InventoryItem | null
  panel: "left" | "right"
  isSelected: boolean
  onSelect: () => void
  onPointerDown: (e: React.PointerEvent) => void
  onUse?: () => void
  onGive?: (target: number) => void
  onGiveAmmo?: (target: number) => void
  amount?: number
  setAmount?: (value: number) => void
  amountLabel?: string
  loadingPlayersLabel?: string
  noPlayersLabel?: string
  onStore?: () => void
  storeLabel?: string
  onDropItem?: () => void
  onTransfer?: () => void
  useLabel?: string
  giveLabel?: string
  giveAmmoLabel?: string
  dropLabel?: string
  transferLabel?: string
  emptyLabel?: string
  slotIndex?: number
  isHotbarSlot?: boolean
  variant?: "grid" | "radial" | "quick" | "orbit"
  shortcut?: number
  dropZone?: string
}

export default function InventorySlot({
  item,
  panel,
  isSelected,
  onSelect,
  onPointerDown,
  onUse,
  onGive,
  onGiveAmmo,
  amount = 1,
  setAmount,
  amountLabel = "Amount",
  loadingPlayersLabel = "Loading players…",
  noPlayersLabel = "No nearby players",
  onStore,
  storeLabel = "Storage",
  onDropItem,
  onTransfer,
  useLabel = "Use",
  giveLabel = "Give",
  giveAmmoLabel = "Give ammo",
  dropLabel = "Throw",
  transferLabel = "Transfer",
  emptyLabel = "Empty slot",
  slotIndex = 0,
  isHotbarSlot = false,
  variant = "grid",
  shortcut,
  dropZone,
}: InventorySlotProps) {
  const [menu, setMenu] = useState<{ x: number; y: number } | null>(null)
  const entries = [
    { action: onStore, label: storeLabel, Icon: ArrowRightLeft },
    { action: onTransfer, label: transferLabel, Icon: ArrowRightLeft },
    { action: onDropItem, label: dropLabel, Icon: Trash2 },
  ].filter((entry) => entry.action)
  const maximumAmount = Math.max(item?.count ?? 1, onGiveAmmo ? (item?.ammo ?? 0) : 0)

  return (
    <>
      <button
        type="button"
        className={`inventory-slot slot-${variant}${isSelected ? " is-selected" : ""}`}
        data-drop={dropZone ?? `slot:${panel}:${slotIndex}`}
        data-item={item?.name}
        aria-pressed={isSelected}
        aria-label={item ? `${item.label} ×${item.count}` : `${emptyLabel} ${slotIndex + 1}`}
        title={item ? `${item.description ?? item.label} · ${item.weight} kg` : emptyLabel}
        onClick={() => item && onSelect()}
        onDoubleClick={onUse}
        onPointerDown={onPointerDown}
        onContextMenu={(event) => {
          event.preventDefault()
          if (!item) return
          onSelect()
          setMenu({ x: event.clientX, y: event.clientY })
        }}
        onKeyDown={(event) => {
          if (item && (event.key === "ContextMenu" || (event.shiftKey && event.key === "F10"))) {
            event.preventDefault()
            const rect = event.currentTarget.getBoundingClientRect()
            setMenu({ x: rect.left, y: rect.bottom })
          }
        }}
      >
        <span className={`slot-number${isHotbarSlot || shortcut ? " is-shortcut" : ""}`}>
          {shortcut ?? slotIndex + 1}
        </span>
        {item && (
          <>
            <span className="slot-count">×{item.count.toLocaleString()}</span>
            <ItemImage item={item} className="slot-image" />
            <span className="slot-label">{item.label}</span>
          </>
        )}
      </button>
      {item &&
        menu &&
        createPortal(
          <DropdownMenu
            open
            onOpenChange={(open) => {
              if (!open) setMenu(null)
            }}
          >
            <DropdownMenuTrigger asChild>
              <button
                aria-label={item.label}
                style={{ position: "fixed", left: menu.x, top: menu.y, width: 1, height: 1, opacity: 0 }}
              />
            </DropdownMenuTrigger>
            <DropdownMenuContent
              className="item-context-menu"
              align="start"
              sideOffset={2}
              collisionPadding={12}
              onCloseAutoFocus={(event) => event.preventDefault()}
            >
              <div className="context-item-name">{item.label}</div>
              {setAmount && (
                <label className="context-quantity">
                  {amountLabel}
                  <input
                    type="number"
                    min={1}
                    max={maximumAmount}
                    value={Math.min(amount, maximumAmount)}
                    onChange={(event) =>
                      setAmount(Math.min(maximumAmount, Math.max(1, Math.floor(Number(event.target.value)) || 1)))
                    }
                    onKeyDown={(event) => {
                      if (event.key !== "Escape") event.stopPropagation()
                    }}
                  />
                </label>
              )}
              {onUse && (
                <DropdownMenuItem
                  onSelect={() => {
                    onUse()
                    setMenu(null)
                  }}
                >
                  <Package />
                  {useLabel}
                </DropdownMenuItem>
              )}
              {onGive && (
                <RecipientMenu
                  label={giveLabel}
                  icon={<Gift />}
                  loadingLabel={loadingPlayersLabel}
                  emptyLabel={noPlayersLabel}
                  onGive={(target) => {
                    onGive(target)
                    setMenu(null)
                  }}
                />
              )}
              {onGiveAmmo && (
                <RecipientMenu
                  label={giveAmmoLabel}
                  icon={<Crosshair />}
                  loadingLabel={loadingPlayersLabel}
                  emptyLabel={noPlayersLabel}
                  onGive={(target) => {
                    onGiveAmmo(target)
                    setMenu(null)
                  }}
                />
              )}
              {entries.map(({ action, label, Icon }) => (
                <DropdownMenuItem
                  key={label}
                  onSelect={() => {
                    action?.()
                    setMenu(null)
                  }}
                >
                  <Icon />
                  {label}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>,
          document.body,
        )}
    </>
  )
}
