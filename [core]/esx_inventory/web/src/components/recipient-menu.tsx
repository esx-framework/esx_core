/* SPDX-License-Identifier: GPL-3.0-only */
import { useEffect, useState, type ReactNode } from "react"
import { fetchNui } from "@/lib/nui"
import type { NearbyPlayer } from "@/lib/types"
import {
  DropdownMenuItem,
  DropdownMenuPortal,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
} from "./ui/dropdown-menu"

export default function RecipientMenu({
  label,
  icon,
  loadingLabel,
  emptyLabel,
  onGive,
}: {
  label: string
  icon: ReactNode
  loadingLabel: string
  emptyLabel: string
  onGive: (id: number) => void
}) {
  const [open, setOpen] = useState(false)
  const [players, setPlayers] = useState<NearbyPlayer[] | null>(null)
  useEffect(() => {
    if (!open) return
    let cancelled = false
    setPlayers(null)
    fetchNui<NearbyPlayer[]>("getNearbyPlayers").then((result) => {
      if (!cancelled) setPlayers(Array.isArray(result) ? result : [])
    })
    return () => {
      cancelled = true
    }
  }, [open])
  return (
    <DropdownMenuSub open={open} onOpenChange={setOpen}>
      <DropdownMenuSubTrigger>
        {icon}
        {label}
      </DropdownMenuSubTrigger>
      <DropdownMenuPortal>
        <DropdownMenuSubContent className="item-context-menu recipient-menu" sideOffset={5} collisionPadding={12}>
          {players === null ? (
            <DropdownMenuItem disabled>{loadingLabel}</DropdownMenuItem>
          ) : players.length === 0 ? (
            <DropdownMenuItem disabled>{emptyLabel}</DropdownMenuItem>
          ) : (
            players.map((player) => (
              <DropdownMenuItem key={player.id} onSelect={() => onGive(player.id)}>
                <span>{player.name}</span>
                <small>{player.distance.toFixed(1)} m</small>
              </DropdownMenuItem>
            ))
          )}
        </DropdownMenuSubContent>
      </DropdownMenuPortal>
    </DropdownMenuSub>
  )
}
