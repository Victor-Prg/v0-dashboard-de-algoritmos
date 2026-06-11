"use client"

import { cn } from "@/lib/utils"
import {
  getVisualizerDensity,
  densityStyles,
  type VisualizerDensity,
} from "@/lib/visualizer-density"
import type { PokemonData } from "@/lib/types"

interface PokemonBarFooterProps {
  pokemon: PokemonData
  sortValue: number
  count: number
  density?: VisualizerDensity
  highlightClass?: string
  faded?: boolean
}

export function PokemonBarFooter({
  pokemon,
  sortValue,
  count,
  density: densityProp,
  highlightClass,
  faded,
}: PokemonBarFooterProps) {
  const density = densityProp ?? getVisualizerDensity(count)
  const styles = densityStyles[density]

  return (
    <div
      className={cn(
        "flex w-full flex-col items-center border transition-all duration-200",
        styles.card,
        styles.column,
        highlightClass ?? "border-border bg-muted/30",
        faded && "opacity-25"
      )}
      title={`${pokemon.name} — ID #${pokemon.id}`}
    >
      {pokemon.sprite && (
        <img
          src={pokemon.sprite}
          alt={pokemon.name}
          className={cn(styles.sprite, "shrink-0")}
          style={{ imageRendering: "pixelated" }}
          crossOrigin="anonymous"
          loading="lazy"
        />
      )}
      <span className="mt-1 text-[10px] font-mono font-semibold text-foreground">
        #{pokemon.id}
      </span>
      {density === "full" && (
        <>
          <span className="mt-0.5 truncate text-xs font-semibold text-foreground">{sortValue}</span>
          <span className="max-w-full truncate text-[10px] capitalize text-muted-foreground">
            {pokemon.name}
          </span>
        </>
      )}
      {density === "compact" && (
        <span className="mt-0.5 max-w-full truncate text-[9px] capitalize text-muted-foreground">
          {pokemon.name}
        </span>
      )}
    </div>
  )
}
