/*
 * SPDX-License-Identifier: GPL-3.0-only
 * Copyright (C) 2022-2026 ESX Framework
 */

import { createContext, useContext, useEffect, useRef, useState } from "react"
import { Package } from "lucide-react"
import {
  DEFAULT_ICON_CONFIG,
  getItemImageSources,
  imageRecentlyFailed,
  markImageFailed,
  type IconConfig,
} from "@/lib/item-images"

export const ItemImageContext = createContext<{ config: IconConfig; pack: string }>({ config: DEFAULT_ICON_CONFIG, pack: "default" })

export default function ItemImage({ item, className }: { item: { name: string; label: string; image: string }; className: string }) {
  const { config, pack } = useContext(ItemImageContext)
  const sources = getItemImageSources(item, config, pack)
  // Remount the loader on item, override or pack changes, including reused slots.
  return <ImageLoader key={JSON.stringify(sources)} sources={sources} label={item.label} className={className} />
}

function ImageLoader({ sources, label, className }: { sources: string[]; label: string; className: string }) {
  const [index, setIndex] = useState(0)
  const imageRef = useRef<HTMLImageElement>(null)
  let candidate = index
  while (candidate < sources.length && imageRecentlyFailed(sources[candidate])) candidate++
  const src = sources[candidate]

  // A stalled external image must also fall back, even without an error event.
  useEffect(() => { if (!src) return; const timer = window.setTimeout(() => { if (imageRef.current?.complete && imageRef.current.naturalWidth > 0) return; markImageFailed(src); setIndex(candidate + 1) }, 4000); return () => window.clearTimeout(timer) }, [src, candidate])

  if (!src) return <Package aria-label={label} className={className + " text-light/60"} />

  return <img key={src} ref={imageRef} src={src} alt={label} draggable={false} referrerPolicy="no-referrer" className={className} onError={() => { markImageFailed(src); setIndex(candidate + 1) }} />
}
