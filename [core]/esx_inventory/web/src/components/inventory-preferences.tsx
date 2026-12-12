/* SPDX-License-Identifier: GPL-3.0-only */
import { useEffect, useRef } from "react"
import { ChevronDown, CircleDot, Grid2X2, X } from "lucide-react"
import { ICON_PACKS, type IconConfig } from "@/lib/item-images"
import type { InventoryView, ViewConfig } from "@/lib/types"

interface Props {
  t: (key: string) => string
  config: ViewConfig
  changing: boolean
  onChangeView: (mode: InventoryView) => void
  iconConfig: IconConfig
  iconPreference: string
  onChangeIcons: (value: string) => void
  onClose: () => void
}

export default function InventoryPreferences({
  t,
  config,
  changing,
  onChangeView,
  iconConfig,
  iconPreference,
  onChangeIcons,
  onClose,
}: Props) {
  const dialog = useRef<HTMLElement>(null)
  useEffect(() => {
    dialog.current?.focus()
  }, [])
  return (
    <div className="inventory-preferences-backdrop">
      <section
        className="inventory-preferences"
        role="dialog"
        aria-modal="true"
        aria-labelledby="inventory-preferences-title"
        tabIndex={-1}
        ref={dialog}
        onKeyDown={(event) => {
          if (event.key !== "Tab") return
          const controls = dialog.current?.querySelectorAll<HTMLElement>("button:not(:disabled),select")
          if (!controls?.length) return
          const first = controls[0],
            last = controls[controls.length - 1]
          if (event.shiftKey && (document.activeElement === first || document.activeElement === dialog.current)) {
            event.preventDefault()
            last.focus()
          } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault()
            first.focus()
          }
        }}
      >
        <header>
          <h2 id="inventory-preferences-title">{t("preferences")}</h2>
          <button onClick={onClose} aria-label={t("close")}>
            <X />
          </button>
        </header>
        <div className="preferences-section">
          <h3>{t("inventoryView")}</h3>
          <div className="view-switch">
            {config.allowed.map((mode) => (
              <button
                key={mode}
                disabled={changing || config.allowed.length < 2}
                aria-pressed={mode === config.mode}
                onClick={() => onChangeView(mode)}
              >
                {mode === "radial" ? <CircleDot /> : <Grid2X2 />}
                {t(mode)}
              </button>
            ))}
          </div>
          {config.allowed.length < 2 && <p>{t("serverControlled")}</p>}
        </div>
        <div className="preferences-section">
          <label htmlFor="inventory-icon-style">{t("iconStyle")}</label>
          {iconConfig.allowPlayerSelection ? (
            <div className="preferences-select">
              <select
                id="inventory-icon-style"
                value={iconPreference}
                onChange={(event) => onChangeIcons(event.target.value)}
              >
                <option value="server">{t("defaultIconStyle")}</option>
                {ICON_PACKS.map((pack) => (
                  <option key={pack.id} value={pack.id}>
                    {pack.label}
                  </option>
                ))}
                <option value="local">{t("localIconStyle")}</option>
              </select>
              <ChevronDown aria-hidden="true" />
            </div>
          ) : (
            <p>{t("serverControlled")}</p>
          )}
        </div>
      </section>
    </div>
  )
}
