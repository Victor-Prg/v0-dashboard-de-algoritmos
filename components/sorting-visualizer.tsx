"use client"

import { cn } from "@/lib/utils"
import { ui } from "@/lib/dashboard-ui"
import { getVisualizerDensity, densityStyles } from "@/lib/visualizer-density"
import type { PokemonData } from "@/lib/types"
import { PokemonBarFooter } from "@/components/pokemon-bar-footer"

interface SortingVisualizerProps {
  data: PokemonData[]
  currentArray: number[]
  comparing: number[]
  swapping: number[]
  sorted: number[]
  maxValue: number
}

export function SortingVisualizer({
  data,
  currentArray,
  comparing,
  swapping,
  sorted,
}: SortingVisualizerProps) {
  if (data.length === 0 || currentArray.length === 0) {
    return (
      <div className={ui.emptyState}>
        <p className="text-sm text-muted-foreground">
          Carregue os dados e selecione um algoritmo para começar
        </p>
      </div>
    )
  }

  const calculatedMaxValue = Math.max(...currentArray, 1)
  const density = getVisualizerDensity(data.length)
  const colMin = densityStyles[density].column

  const getBarColor = (index: number) => {
    if (swapping.includes(index)) return "bg-amber-500"
    if (comparing.includes(index)) return "bg-cyan-500"
    if (sorted.includes(index)) return "bg-emerald-500"
    return "bg-primary/50"
  }

  const getHighlightClass = (index: number) => {
    if (swapping.includes(index)) return "border-amber-500/60 bg-amber-500/5"
    if (comparing.includes(index)) return "border-cyan-500/60 bg-cyan-500/5"
    if (sorted.includes(index)) return "border-emerald-500/60 bg-emerald-500/5"
    return undefined
  }

  return (
    <div className="space-y-6">
      <div className={ui.legend}>
        <LegendItem color="bg-primary/50" label="Normal" />
        <LegendItem color="bg-cyan-500" label="Comparando" />
        <LegendItem color="bg-amber-500" label="Trocando" />
        <LegendItem color="bg-emerald-500" label="Ordenado" />
      </div>

      <div className={ui.visualizerContainer}>
        <div
          className={cn(
            "flex items-end gap-2 min-w-max lg:min-w-0",
            density === "minimal" ? "gap-1" : "gap-2 lg:gap-3"
          )}
        >
          {currentArray.map((value, index) => {
            const heightPercent = (value / calculatedMaxValue) * 100
            const originalIndex = data.findIndex((p) => p.sortValue === value)
            const pokemon = originalIndex !== -1 ? data[originalIndex] : data[index]
            const isHighlighted = comparing.includes(index) || swapping.includes(index)

            return (
              <div
                key={index}
                className={cn("flex flex-1 flex-col items-center", colMin)}
              >
                <div className="relative flex h-56 w-full flex-col justify-end group mb-4">
                  {pokemon && isHighlighted && (
                    <div className="absolute -top-14 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-lg border border-border bg-popover px-3 py-1.5 text-xs shadow-xl">
                      <p className="font-medium capitalize">{pokemon.name}</p>
                      <p className="text-muted-foreground">
                        ID #{pokemon.id} · Valor: {value}
                      </p>
                    </div>
                  )}

                  <div
                    className={cn(
                      "w-full min-w-1 rounded-t-sm transition-all duration-200",
                      getBarColor(index)
                    )}
                    style={{ height: `${heightPercent}%`, minHeight: "4px" }}
                  />
                </div>

                <span className="mb-2 text-[10px] font-mono text-muted-foreground/80">
                  {index}
                </span>

                {pokemon && (
                  <PokemonBarFooter
                    pokemon={pokemon}
                    sortValue={value}
                    count={data.length}
                    density={density}
                    highlightClass={getHighlightClass(index)}
                  />
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

function LegendItem({ color, label }: { color: string; label: string }) {
  return (
    <div className="flex items-center gap-2">
      <div className={cn("h-2.5 w-2.5 rounded-sm", color)} />
      <span>{label}</span>
    </div>
  )
}
