/* SPDX-License-Identifier: GPL-3.0-only */
import { useEffect, useState } from "react"
import { ChevronLeft, ChevronRight, Package } from "lucide-react"
import type { CSSProperties } from "react"
import InventorySlot from "./inventory-slot"
import ItemImage from "./item-image"
import { slotProps, type InventoryProps } from "./inventory"

// Exported reference geometry. Item images come from the existing icon pack.
const shapes = [
  [267.37, 22, 253.267, 180.35],
  [465.07, 50.77, 246.161, 246.161],
  [559.65, 241.37, 180.35, 253.267],
  [465.07, 439.07, 246.161, 246.161],
  [267.37, 533.65, 253.267, 180.35],
  [76.77, 439.07, 246.161, 246.161],
  [48, 241.37, 180.35, 253.267],
  [76.77, 50.77, 246.161, 246.161],
]
const centers = [
  [394, 110],
  [580.68, 187.32],
  [658, 374],
  [580.68, 560.68],
  [394, 638],
  [207.32, 560.68],
  [130, 374],
  [207.32, 187.32],
]

export default function RadialInventory(props: InventoryProps & { t: (key: string) => string; backpack?: boolean }) {
  const [page, setPage] = useState(0)
  const perPage = props.backpack ? 4 : 8
  const pages = Math.max(1, Math.ceil((props.slotCount ?? perPage) / perPage))
  const safePage = Math.min(page, pages - 1)
  useEffect(() => {
    setPage((current) => Math.min(current, pages - 1))
  }, [pages])
  useEffect(() => {
    if (props.backpack) return
    const handler = (event: KeyboardEvent) => {
      if ((event.target as HTMLElement).closest("input,select,textarea,[role=menu]")) return
      const number = Number(event.key)
      if (!event.repeat && number >= 1 && number <= 8) {
        const item = props.items.find((item) => item.slot === safePage * 8 + number - 1)
        if (item?.usable) props.onUseItem?.(item)
      }
    }
    window.addEventListener("keydown", handler)
    return () => window.removeEventListener("keydown", handler)
  }, [props, safePage])

  const selected = props.items.find((item) => `${item.type}:${item.name}` === props.selectedItem)
  const weight = props.items.reduce((sum, item) => sum + item.weight * item.count, 0)
  return (
    <section className={props.backpack ? "radial-backpack" : "radial-character"} aria-label={props.title}>
      <header className="radial-heading">
        {props.title}
        <strong>
          {weight.toFixed(2)} / {props.maxWeight} kg
        </strong>
      </header>
      <div className="radial-canvas">
        <div className="radial-detail">
          {props.backpack && <img src="./layout/shape-9.svg" alt="" className="backpack-ring" />}
          <img src={`./layout/shape-${props.backpack ? 10 : 8}.svg`} alt="" className="radial-detail-background" />
          {props.backpack ? (
            <>
              <ItemImage
                item={{ name: "backpack", label: props.t("backpack"), image: "" }}
                className="backpack-symbol"
              />
              <span>{props.t("backpack")}</span>
            </>
          ) : (
            <>
              <small>{props.t("selectedItem")}</small>
              {selected ? (
                <>
                  <ItemImage item={selected} className="selected-item-image" />
                  <h2>{selected.label}</h2>
                  <strong>×{selected.count}</strong>
                  <p>{selected.description ?? `${selected.weight} kg`}</p>
                </>
              ) : (
                <>
                  <Package className="empty-selection" />
                  <p>{props.t("selectItem")}</p>
                </>
              )}
            </>
          )}
        </div>
        {Array.from({ length: perPage }, (_, n) => {
          const index = (props.slotOffset ?? 0) + safePage * perPage + n
          if (index >= (props.slotOffset ?? 0) + (props.slotCount ?? perPage)) return null
          const item = props.items.find((item) => item.slot === index) ?? null
          const selected = !!item && `${item.type}:${item.name}` === props.selectedItem
          const [x, y, w, h] = props.backpack
            ? [
                [161, 46, 118, 118],
                [306, 191, 118, 118],
                [161, 336, 118, 118],
                [16, 191, 118, 118],
              ][n]
            : shapes[n]
          const [cx, cy] = props.backpack
            ? [
                [220, 105],
                [365, 250],
                [220, 395],
                [75, 250],
              ][n]
            : centers[n]
          return (
            <div key={index} className={`radial-segment${selected ? " is-selected" : ""}`}>
              <div
                className="radial-shape"
                style={
                  {
                    left: x,
                    top: y,
                    width: w,
                    height: h,
                    "--shape": `url('${new URL(`./layout/shape-${props.backpack ? 11 : n}.svg`, document.baseURI).href}')`,
                  } as CSSProperties
                }
              />
              <div className="radial-item" style={{ left: cx, top: cy }}>
                <InventorySlot
                  {...slotProps(props, item, index)}
                  variant={props.backpack ? "orbit" : "radial"}
                  shortcut={props.backpack ? undefined : n + 1}
                />
              </div>
            </div>
          )
        })}
      </div>
      {pages > 1 && (
        <nav className="radial-pagination">
          <button aria-label={props.t("previousPage")} disabled={safePage === 0} onClick={() => setPage(safePage - 1)}>
            <ChevronLeft />
          </button>
          <span>
            {safePage + 1} / {pages}
          </span>
          <button
            aria-label={props.t("nextPage")}
            disabled={safePage === pages - 1}
            onClick={() => setPage(safePage + 1)}
          >
            <ChevronRight />
          </button>
        </nav>
      )}
    </section>
  )
}
