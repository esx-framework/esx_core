/*
 * SPDX-License-Identifier: GPL-3.0-only
 * Copyright (C) 2022-2026 ESX Framework
 */

"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { Backpack, Package, X } from "lucide-react"
import Inventory, { slotProps, type InventoryProps } from "./inventory"
import InventorySlot from "./inventory-slot"
import InventoryPreferences from "./inventory-preferences"
import RadialInventory from "./radial-inventory"
import DragGhost from "./drag-ghost"
import ItemNotification from "./item-notification"
import { ItemImageContext } from "./item-image"
import {
  DEFAULT_ICON_CONFIG,
  activeIconPack,
  normalizeIconConfig,
  readIconPreference,
  saveIconPreference,
} from "@/lib/item-images"
import { fetchNui } from "@/lib/nui"
import { assignHotbar, normalizeHotbar, type HotbarMap } from "@/lib/hotbar"
import { useDrag } from "@/hooks/use-drag"
import {
  DEFAULT_LOCALE,
  THEME_VARIABLES,
  itemKey,
  type InventoryItem,
  type LocaleMap,
  type NotificationData,
  type StorageData,
  type InventoryView,
  type ViewConfig,
} from "@/lib/types"

export default function InventorySystem() {
  const [visible, setVisible] = useState(false)
  const [settingsVisible, setSettingsVisible] = useState(false)
  const [locale, setLocale] = useState<LocaleMap>(DEFAULT_LOCALE)
  const [viewConfig, setViewConfig] = useState<ViewConfig>({
    allowed: ["radial", "grid"],
    mode: "radial",
    baseMaxWeight: 0,
  })
  const [changingView, setChangingView] = useState(false)
  const [viewport, setViewport] = useState({ width: window.innerWidth, height: window.innerHeight })
  const [baseSlotCount, setBaseSlotCount] = useState(25)
  const [baseMaxWeight, setBaseMaxWeight] = useState(0)
  const [backpackSlots, setBackpackSlots] = useState(4)
  const [hotbar, setHotbar] = useState<HotbarMap>({})
  const [items, setItems] = useState<InventoryItem[]>([])
  const [slotCount, setSlotCount] = useState(25)
  const [maxWeight, setMaxWeight] = useState(0)
  const [storage, setStorage] = useState<StorageData | null>(null)
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null)
  const [selectedRight, setSelectedRight] = useState<string | null>(null)
  const [amount, setAmount] = useState<number>(1)
  const [notification, setNotification] = useState<NotificationData | null>(null)
  const [logoUrl, setLogoUrl] = useState("")
  const [iconConfig, setIconConfig] = useState(DEFAULT_ICON_CONFIG)
  const [iconPreference, setIconPreference] = useState(readIconPreference)
  const imageContext = useMemo(
    () => ({ config: iconConfig, pack: activeIconPack(iconConfig, iconPreference) }),
    [iconConfig, iconPreference],
  )

  const itemsRef = useRef<InventoryItem[]>([])
  itemsRef.current = items
  const hotbarRef = useRef(hotbar)
  hotbarRef.current = hotbar

  const t = useCallback((key: string) => locale[key] ?? DEFAULT_LOCALE[key] ?? key, [locale])

  useEffect(() => {
    const resize = () => setViewport({ width: window.innerWidth, height: window.innerHeight })
    window.addEventListener("resize", resize)
    return () => window.removeEventListener("resize", resize)
  }, [])

  const resetView = useCallback(() => {
    setVisible(false)
    setStorage(null)
    setSelectedLeft(null)
    setSelectedRight(null)
    setSettingsVisible(false)
  }, [])

  const closeInventory = useCallback(() => {
    resetView()
    fetchNui("close")
  }, [resetView])

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      const data = event.data
      if (!data || typeof data !== "object") return

      if (data.action === "viewConfig" && data.viewConfig) {
        const config = data.viewConfig as ViewConfig
        if (Array.isArray(config.allowed) && config.allowed.includes(config.mode)) {
          setViewConfig(config)
          setBaseMaxWeight(config.baseMaxWeight)
        }
      }

      if ((data.action === "iconConfig" || data.action === "open" || data.action === "settings") && data.iconConfig) {
        setIconConfig(normalizeIconConfig(data.iconConfig))
        if (data.locale) setLocale({ ...DEFAULT_LOCALE, ...data.locale })
      }

      if (data.action === "open" || data.action === "settings") {
        if (data.locale) setLocale({ ...DEFAULT_LOCALE, ...data.locale })
        if (data.theme && typeof data.theme === "object") {
          for (const [key, cssVar] of Object.entries(THEME_VARIABLES)) {
            const value = data.theme[key]
            if (typeof value === "string" && value !== "") {
              document.documentElement.style.setProperty(cssVar, value)
            }
          }
          setLogoUrl(typeof data.theme.logoUrl === "string" ? data.theme.logoUrl.trim() : "")
        }
        setVisible(data.action === "open")
        setSettingsVisible(data.action === "settings")
      } else if (data.action === "state") {
        const incomingItems = Array.isArray(data.items) ? data.items : []
        const incomingHotbar = normalizeHotbar(incomingItems, data.hotbar ?? hotbarRef.current)
        itemsRef.current = incomingItems
        hotbarRef.current = incomingHotbar
        setItems(incomingItems)
        setHotbar(incomingHotbar)
        setSelectedLeft((current) =>
          Array.isArray(data.items) && data.items.some((item: InventoryItem) => itemKey(item) === current)
            ? current
            : Array.isArray(data.items) && data.items[0]
              ? itemKey(data.items[0])
              : null,
        )
        if (typeof data.slotCount === "number") setSlotCount(data.slotCount)
        if (typeof data.maxWeight === "number") setMaxWeight(data.maxWeight)
        if (typeof data.baseSlotCount === "number") setBaseSlotCount(data.baseSlotCount)
        if (typeof data.baseMaxWeight === "number") setBaseMaxWeight(data.baseMaxWeight)
        if (typeof data.backpackSlots === "number") setBackpackSlots(data.backpackSlots)
        setStorage(data.storage && typeof data.storage === "object" ? data.storage : null)
      } else if (data.action === "close") {
        resetView()
      } else if (data.action === "notify" && data.item) {
        setNotification({ item: data.item, amount: data.amount ?? 1, added: data.added !== false, key: Date.now() })
      }
    }

    const onError = (event: ErrorEvent) => {
      fetchNui("uiError", { message: event.message, source: event.filename + ":" + event.lineno })
    }
    const onRejection = (event: PromiseRejectionEvent) => {
      fetchNui("uiError", { message: String(event.reason) })
    }

    window.addEventListener("message", onMessage)
    window.addEventListener("error", onError)
    window.addEventListener("unhandledrejection", onRejection)

    let cancelled = false
    let retryTimer: number | undefined

    const announceReady = async () => {
      const response = await fetchNui("ready")
      if (!cancelled && response === null) {
        retryTimer = window.setTimeout(announceReady, 1000)
      }
    }

    announceReady()

    return () => {
      cancelled = true
      window.clearTimeout(retryTimer)
      window.removeEventListener("message", onMessage)
      window.removeEventListener("error", onError)
      window.removeEventListener("unhandledrejection", onRejection)
    }
  }, [resetView])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || (event.target as HTMLElement)?.closest("[role=menu]")) return
      if (event.key === "Escape") {
        closeInventory()
        return
      }

      if (!visible && !settingsVisible) return
      if (event.defaultPrevented || (event.target as HTMLElement)?.closest("[role=menu]")) return

      const target = event.target as HTMLElement | null
      const isTyping = target !== null && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")

      if (event.key === "Backspace" && !isTyping) {
        closeInventory()
      }
    }

    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [visible, settingsVisible, closeInventory])

  const clampedAmount = useCallback(
    (item: InventoryItem) => Math.min(Math.max(1, Math.floor(amount) || 1), item.count),
    [amount],
  )

  const saveSlots = useCallback((updated: InventoryItem[]) => {
    const slots: Record<string, number> = {}
    for (const item of updated) slots[itemKey(item)] = item.slot
    fetchNui("saveSlots", { slots })
  }, [])

  const handleMoveLeft = useCallback(
    (item: InventoryItem, targetSlot: number) => {
      const current = itemsRef.current
      const live = current.find((i) => itemKey(i) === itemKey(item))
      if (!live || live.slot === targetSlot) return

      const occupant = current.find((i) => i.slot === targetSlot)
      const updated = current.map((i) => {
        if (itemKey(i) === itemKey(live)) return { ...i, slot: targetSlot }
        if (occupant && itemKey(i) === itemKey(occupant)) return { ...i, slot: live.slot }
        return i
      })
      itemsRef.current = updated
      setItems(updated)
      saveSlots(updated)
    },
    [saveSlots],
  )

  const handleUse = useCallback((item: InventoryItem) => {
    if (!item.usable || (item.type !== "item_standard" && item.type !== "item_weapon")) return
    fetchNui("useItem", { type: item.type, name: item.name })
  }, [])

  const handleDrop = useCallback(
    (item: InventoryItem) => {
      fetchNui("dropItem", { type: item.type, name: item.name, count: clampedAmount(item) })
      setSelectedLeft(null)
    },
    [clampedAmount],
  )

  const handleStoragePut = useCallback(
    (item: InventoryItem) => {
      if (item.type !== "item_standard") return
      fetchNui("storagePut", { type: item.type, name: item.name, count: clampedAmount(item) })
    },
    [clampedAmount],
  )

  const handleStorageTake = useCallback(
    (item: InventoryItem) => {
      fetchNui("storageTake", { name: item.name, count: clampedAmount(item) })
    },
    [clampedAmount],
  )

  const changeView = async (mode: InventoryView) => {
    if (changingView || !viewConfig.allowed.includes(mode)) return
    setChangingView(true)
    const config = await fetchNui<ViewConfig>("setView", { mode })
    if (config && config.allowed?.includes(config.mode)) setViewConfig(config)
    setChangingView(false)
  }

  const saveHotbar = useCallback((updated: HotbarMap) => {
    if (Array.from({ length: 5 }, (_, n) => String(n + 1)).every((slot) => hotbarRef.current[slot] === updated[slot]))
      return
    hotbarRef.current = updated
    setHotbar(updated)
    fetchNui("saveHotbar", { slots: updated })
  }, [])

  const handleHotbarAssign = useCallback(
    (item: InventoryItem, index: number) => {
      saveHotbar(assignHotbar(itemsRef.current, hotbarRef.current, item, index))
    },
    [saveHotbar],
  )

  const handleHotbarClear = useCallback(
    (item: InventoryItem, index: number) => {
      const updated = normalizeHotbar(itemsRef.current, hotbarRef.current)
      if (updated[index] !== itemKey(item)) return
      updated[index] = false
      saveHotbar(updated)
    },
    [saveHotbar],
  )

  useEffect(() => {
    if (!visible || viewConfig.mode !== "grid") return
    const handler = (event: KeyboardEvent) => {
      if (event.repeat || (event.target as HTMLElement).closest("input,select,textarea,[role=menu]")) return
      const index = Number(event.key)
      if (index < 1 || index > 5 || !Number.isInteger(index)) return
      const key = hotbar[index]
      const item = key ? items.find((item) => itemKey(item) === key) : undefined
      if (item) handleUse(item)
    }
    window.addEventListener("keydown", handler)
    return () => window.removeEventListener("keydown", handler)
  }, [visible, viewConfig.mode, hotbar, items, handleUse])

  const handleGiveToPlayer = (item: InventoryItem, playerId: number, mode: "item" | "ammo") => {
    if (mode === "ammo") {
      if (item.type !== "item_weapon" || !item.ammo) return
      fetchNui("giveAmmo", {
        name: item.name,
        count: Math.min(Math.max(1, Math.floor(amount) || 1), item.ammo),
        target: playerId,
      })
    } else {
      fetchNui("giveItem", { type: item.type, name: item.name, count: clampedAmount(item), target: playerId })
    }
  }

  const { drag, startDrag } = useDrag(visible, {
    onMoveWithin: handleMoveLeft,
    onPutToStorage: handleStoragePut,
    onTakeFromStorage: handleStorageTake,
    onAssignHotbar: handleHotbarAssign,
    onClearHotbar: handleHotbarClear,
  })

  const equippedBackpack = baseMaxWeight > 0 && maxWeight > baseMaxWeight
  const characterItems = equippedBackpack ? items.filter((item) => item.slot < baseSlotCount) : items
  const backpackItems = equippedBackpack ? items.filter((item) => item.slot >= baseSlotCount) : []
  const characterSlots = equippedBackpack ? baseSlotCount : slotCount
  const bagSlots = Math.max(backpackSlots, ...backpackItems.map((item) => item.slot - baseSlotCount + 1))
  const moveCompartment = (item: InventoryItem) => {
    const toBackpack = item.slot < baseSlotCount
    const start = toBackpack ? baseSlotCount : 0
    const end = toBackpack ? baseSlotCount + bagSlots : baseSlotCount
    const target = Array.from({ length: end - start }, (_, n) => start + n).find(
      (slot) => !items.some((item) => item.slot === slot),
    )
    if (target !== undefined) handleMoveLeft(item, target)
  }
  const playerProps: InventoryProps = {
    title: t("character"),
    items: characterItems,
    maxWeight: equippedBackpack ? baseMaxWeight : maxWeight,
    weightLabel: t("weight"),
    selectedItem: selectedLeft,
    setSelectedItem: setSelectedLeft,
    panel: "left",
    slotCount: characterSlots,
    onSlotPointerDown: startDrag,
    onUseItem: handleUse,
    onGiveToPlayer: handleGiveToPlayer,
    amount,
    setAmount,
    amountLabel: t("amount"),
    loadingPlayersLabel: t("loadingPlayers"),
    noPlayersLabel: t("noNearbyPlayers"),
    onStore: storage ? handleStoragePut : undefined,
    storeLabel: t("storage"),
    onDropItem: handleDrop,
    dropLabel: t("remove"),
    useLabel: t("use"),
    giveLabel: t("give"),
    giveAmmoLabel: t("giveAmmo"),
    onTransfer: equippedBackpack ? moveCompartment : undefined,
    transferLabel: t("moveToBackpack"),
    emptyLabel: t("emptySlot"),
  }
  const bagProps: InventoryProps = {
    ...playerProps,
    title: t("backpack"),
    items: backpackItems,
    slotOffset: baseSlotCount,
    slotCount: bagSlots,
    maxWeight: Math.max(0, maxWeight - baseMaxWeight),
    transferLabel: t("moveToCharacter"),
  }

  const toast = notification ? (
    <ItemNotification
      key={notification.key}
      item={notification.item}
      amount={notification.amount}
      added={notification.added}
      label={notification.added ? t("addedToInventory") : t("removedFromInventory")}
      onComplete={() => setNotification(null)}
    />
  ) : null

  if (settingsVisible) {
    return (
      <ItemImageContext.Provider value={imageContext}>
        <InventoryPreferences
          t={t}
          config={viewConfig}
          changing={changingView}
          onChangeView={changeView}
          iconConfig={iconConfig}
          iconPreference={iconPreference}
          onChangeIcons={(value) => {
            setIconPreference(value)
            saveIconPreference(value)
          }}
          onClose={closeInventory}
        />
        {toast}
      </ItemImageContext.Provider>
    )
  }

  if (!visible) {
    return <ItemImageContext.Provider value={imageContext}>{toast}</ItemImageContext.Provider>
  }

  return (
    <ItemImageContext.Provider value={imageContext}>
      <div
        className={`inventory-system view-${viewConfig.mode}`}
        style={
          {
            "--radial-scale": Math.min(
              1,
              (viewport.width - 96) / (equippedBackpack ? 1324 : 788),
              (viewport.height - 220) / 800,
            ),
          } as React.CSSProperties
        }
      >
        <div className="inventory-toolbar">
          {logoUrl && <img src={logoUrl} alt="" className="inventory-logo" />}
          <button className="inventory-close" onClick={closeInventory} aria-label={t("close")}>
            <X />
          </button>
        </div>
        {viewConfig.mode === "radial" ? (
          <div className={`radial-layout${equippedBackpack ? " has-backpack" : ""}`}>
            <RadialInventory {...playerProps} t={t} />
            {equippedBackpack && (
              <>
                <div className="inventory-transfer-link">
                  <img src="./layout/shape-13.svg" alt="" className="transfer-origin" />
                  <img src="./layout/shape-12.svg" alt="" />
                  <span>{t("moveToBackpack")}</span>
                </div>
                <RadialInventory {...bagProps} backpack t={t} />
              </>
            )}
          </div>
        ) : (
          <div className="grid-layout">
            <Inventory {...playerProps} />
            {equippedBackpack && <Inventory {...bagProps} icon={<Backpack />} />}
          </div>
        )}
        {storage && (
          <div className="external-storage">
            <Inventory
              title={storage.label}
              icon={<Package />}
              items={storage.items}
              weightLabel={t("weight")}
              maxWeight={storage.maxWeight}
              selectedItem={selectedRight}
              setSelectedItem={setSelectedRight}
              panel="right"
              onSlotPointerDown={startDrag}
              onDropItem={handleStorageTake}
              dropLabel={t("take")}
              amount={amount}
              setAmount={setAmount}
              amountLabel={t("amount")}
              slotCount={Math.max(storage.slots, ...storage.items.map((item) => item.slot + 1))}
            />
          </div>
        )}
        {viewConfig.mode === "grid" && (
          <div className="inventory-quick-access" aria-label={t("quickAccess")}>
            {Array.from({ length: 5 }, (_, n) => {
              const index = n + 1
              const key = hotbar[index]
              const item = key ? (items.find((item) => itemKey(item) === key) ?? null) : null
              return (
                <InventorySlot
                  key={index}
                  {...slotProps(playerProps, item, n)}
                  variant="quick"
                  shortcut={index}
                  dropZone={`hotbar:${index}`}
                />
              )
            })}
          </div>
        )}
        <footer className="inventory-controls">
          <span>
            <kbd>1–{viewConfig.mode === "radial" ? 8 : 5}</kbd>
            {t("use")}
          </span>
          <span>
            <kbd>ESC</kbd>
            {t("close")}
          </span>
          <span>
            {items.reduce((sum, item) => sum + item.weight * item.count, 0).toFixed(2)} / {maxWeight} kg
          </span>
        </footer>
        {drag && <DragGhost drag={drag} />}
        {toast}
      </div>
    </ItemImageContext.Provider>
  )
}
