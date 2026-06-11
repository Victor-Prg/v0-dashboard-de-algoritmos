"use client"

import { cn } from "@/lib/utils"
import { ui } from "@/lib/dashboard-ui"
import { getVisualizerDensity, densityStyles } from "@/lib/visualizer-density"
import type { PokemonData, SearchAlgorithmName } from "@/lib/types"
import { PokemonBarFooter } from "@/components/pokemon-bar-footer"

interface SearchVisualizerProps {
  data: PokemonData[]
  algorithm: SearchAlgorithmName
  currentIndex: number | null
  rangeStart: number | null
  rangeMid: number | null
  rangeEnd: number | null
  discarded: number[]
  found: number[]
  hasActiveSearch?: boolean
}

export function SearchVisualizer({
  data,
  algorithm,
  currentIndex,
  rangeStart,
  rangeMid,
  rangeEnd,
  discarded,
  found,
  hasActiveSearch = false,
}: SearchVisualizerProps) {
  if (data.length === 0) {
    return (
      <div className={ui.emptyState}>
        <p className="text-sm text-muted-foreground">
          Carregue os dados e configure a busca para começar
        </p>
      </div>
    )
  }

  const maxValue = Math.max(...data.map((p) => p.sortValue), 1)
  const density = getVisualizerDensity(data.length)
  const colMin = densityStyles[density].column
  const idle = !hasActiveSearch

  const getBarColor = (index: number) => {
    if (idle) return "bg-primary/40"
    if (found.includes(index)) return "bg-emerald-500"
    if (algorithm === "binary") {
      if (index === rangeMid) return "bg-amber-500"
      if (index === rangeStart) return "bg-sky-500"
      if (index === rangeEnd) return "bg-violet-500"
    }
    if (currentIndex === index) return "bg-cyan-500"
    return "bg-primary/50"
  }

  const getHighlightClass = (index: number) => {
    if (idle) return undefined
    if (found.includes(index)) return "border-emerald-500/60 bg-emerald-500/5"
    if (currentIndex === index) return "border-cyan-500/60 bg-cyan-500/5"
    if (index === rangeMid) return "border-amber-500/60 bg-amber-500/5"
    if (index === rangeStart) return "border-sky-500/60 bg-sky-500/5"
    if (index === rangeEnd) return "border-violet-500/60 bg-violet-500/5"
    return undefined
  }

  const isDiscarded = (index: number) => !idle && discarded.includes(index)

  return (
    <div className="space-y-6">
      <div className={ui.legend}>
        {algorithm === "linear" ? (
          <LegendItem color="bg-cyan-500" label="Verificando" />
        ) : (
          <>
            <LegendItem color="bg-sky-500" label="Início" />
            <LegendItem color="bg-amber-500" label="Meio (pivô)" />
            <LegendItem color="bg-violet-500" label="Fim" />
            <LegendItem color="bg-primary/20" label="Descartado" />
          </>
        )}
        <LegendItem color="bg-emerald-500" label="Encontrado" />
      </div>

      <div className={ui.visualizerContainer}>
        <div
          className={cn(
            "flex items-end gap-2 min-w-max lg:min-w-0",
            density === "minimal" ? "gap-1" : "gap-2 lg:gap-3"
          )}
        >
          {data.map((pokemon, index) => {
            const heightPercent = (pokemon.sortValue / maxValue) * 100
            const faded = isDiscarded(index)
            const highlighted =
              !idle &&
              (currentIndex === index ||
                found.includes(index) ||
                index === rangeStart ||
                index === rangeMid ||
                index === rangeEnd)

            return (
              <div
                key={index}
                className={cn("flex flex-1 flex-col items-center", colMin)}
              >
                <div className="relative flex h-56 w-full flex-col justify-end group mb-4">
                  {highlighted && (
                    <div className="absolute -top-14 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-lg border border-border bg-popover px-3 py-1.5 text-xs shadow-xl">
                      <p className="font-medium capitalize">{pokemon.name}</p>
                      <p className="text-muted-foreground">
                        ID #{pokemon.id} · Valor: {pokemon.sortValue}
                      </p>
                    </div>
                  )}

                  <div
                    className={cn(
                      "w-full min-w-1 rounded-t-sm transition-all duration-200",
                      getBarColor(index),
                      faded && "opacity-25"
                    )}
                    style={{ height: `${heightPercent}%`, minHeight: "4px" }}
                  />
                </div>

                <span className="mb-2 text-[10px] font-mono text-muted-foreground/80">
                  {index}
                </span>

                <PokemonBarFooter
                  pokemon={pokemon}
                  sortValue={pokemon.sortValue}
                  count={data.length}
                  density={density}
                  highlightClass={getHighlightClass(index)}
                  faded={faded}
                />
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
