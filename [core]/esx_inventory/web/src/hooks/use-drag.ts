/*
 * SPDX-License-Identifier: GPL-3.0-only
 * Copyright (C) 2022-2026 ESX Framework
 */

"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import type { DragState, InventoryItem } from "@/lib/types"

const DRAG_THRESHOLD = 6

export interface DropHandlers {
  onMoveWithin: (item: InventoryItem, targetSlot: number) => void
  onPutToStorage: (item: InventoryItem) => void
  onTakeFromStorage: (item: InventoryItem) => void
  onAssignHotbar: (item: InventoryItem, index: number) => void
  onClearHotbar: (item: InventoryItem, index: number) => void
}

interface PendingDrag {
  item: InventoryItem
  from: "left" | "right"
  startX: number
  startY: number
  active: boolean
  hotbarIndex?: number
}

export function useDrag(enabled: boolean, handlers: DropHandlers) {
  const [drag, setDrag] = useState<DragState | null>(null)
  const pendingDrag = useRef<PendingDrag | null>(null)
  const handlersRef = useRef(handlers)
  handlersRef.current = handlers

  const startDrag = useCallback((item: InventoryItem, from: "left" | "right", e: React.PointerEvent) => {
    if (e.button !== 0) return
    const zone = e.currentTarget.getAttribute("data-drop")
    const hotbarIndex = zone?.startsWith("hotbar:") ? Number(zone.split(":")[1]) : undefined
    pendingDrag.current = { item, from, startX: e.clientX, startY: e.clientY, active: false, hotbarIndex }
  }, [])

  const clearDrag = useCallback(() => {
    pendingDrag.current = null
    setDrag(null)
  }, [])

  useEffect(() => {
    if (!enabled) return

    const resolveDrop = (pending: PendingDrag, x: number, y: number) => {
      const el = document.elementFromPoint(x, y)
      const zone = el?.closest?.("[data-drop]")?.getAttribute("data-drop")
      const h = handlersRef.current
      const clearShortcut = () => {
        if (pending.hotbarIndex !== undefined) h.onClearHotbar(pending.item, pending.hotbarIndex)
      }

      if (!zone) {
        clearShortcut()
        return
      }

      if (zone.startsWith("hotbar:")) {
        const index = Number(zone.split(":")[1])
        if (pending.from === "left" && Number.isInteger(index) && index >= 1 && index <= 5)
          h.onAssignHotbar(pending.item, index)
        return
      }

      const parts = zone.split(":")
      if (parts[0] !== "slot") return

      const panel = parts[1]
      const index = Number(parts[2])
      if (Number.isNaN(index)) return

      if (pending.from === "left" && panel === "left") {
        h.onMoveWithin(pending.item, index)
        clearShortcut()
      } else if (pending.from === "left" && panel === "right") {
        h.onPutToStorage(pending.item)
        clearShortcut()
      } else if (pending.from === "right" && panel === "left") {
        h.onTakeFromStorage(pending.item)
      }
    }

    const onPointerMove = (e: PointerEvent) => {
      const pending = pendingDrag.current
      if (!pending) return

      if (!pending.active) {
        if (Math.hypot(e.clientX - pending.startX, e.clientY - pending.startY) < DRAG_THRESHOLD) return
        pending.active = true
      }

      setDrag({ item: pending.item, from: pending.from, x: e.clientX, y: e.clientY })
    }

    const onPointerUp = (e: PointerEvent) => {
      const pending = pendingDrag.current
      pendingDrag.current = null
      setDrag(null)
      if (pending?.active) resolveDrop(pending, e.clientX, e.clientY)
    }

    window.addEventListener("pointermove", onPointerMove)
    window.addEventListener("pointerup", onPointerUp)
    window.addEventListener("pointercancel", clearDrag)
    return () => {
      clearDrag()
      window.removeEventListener("pointermove", onPointerMove)
      window.removeEventListener("pointerup", onPointerUp)
      window.removeEventListener("pointercancel", clearDrag)
    }
  }, [enabled])

  return { drag, startDrag, clearDrag }
}
