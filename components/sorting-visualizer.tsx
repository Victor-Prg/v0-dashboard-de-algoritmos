"use client"

import { cn } from "@/lib/utils"
import type { PokemonData } from "@/lib/types"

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
  maxValue,
}: SortingVisualizerProps) {
  if (data.length === 0 || currentArray.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center rounded-lg border border-border bg-card/50">
        <p className="text-sm text-muted-foreground">
          Carregue os dados e selecione um algoritmo para começar
        </p>
      </div>
    )
  }

  // Calcula o maior valor do array atual para normalizar as alturas das barras
  const calculatedMaxValue = Math.max(...currentArray, 1)

  const getBarColor = (index: number) => {
    if (swapping.includes(index)) return "bg-amber-500"
    if (comparing.includes(index)) return "bg-cyan-500"
    if (sorted.includes(index)) return "bg-emerald-500"
    return "bg-primary/60"
  }

  const getBarLabel = (index: number) => {
    if (swapping.includes(index)) return "Trocando"
    if (comparing.includes(index)) return "Comparando"
    if (sorted.includes(index)) return "Ordenado"
    return ""
  }

  return (
    <div className="space-y-3">
      {/* Legenda */}
      <div className="flex flex-wrap gap-4 text-xs">
        <div className="flex items-center gap-1.5">
          <div className="h-3 w-3 rounded bg-primary/60" />
          <span className="text-muted-foreground">Normal</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="h-3 w-3 rounded bg-cyan-500" />
          <span className="text-muted-foreground">Comparando</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="h-3 w-3 rounded bg-amber-500" />
          <span className="text-muted-foreground">Trocando</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="h-3 w-3 rounded bg-emerald-500" />
          <span className="text-muted-foreground">Ordenado</span>
        </div>
      </div>

      {/* Visualização em barras e cards */}
      <div className="rounded-lg border border-border bg-card/30 p-4 overflow-x-auto">
        <div className="flex h-auto items-end gap-1 min-w-max lg:min-w-0">
          {currentArray.map((value, index) => {
            const heightPercent = (value / calculatedMaxValue) * 100
            
            // Busca o Pokémon correto baseado no valor para manter a associação visual
            const originalIndex = data.findIndex((p) => p.sortValue === value)
            const pokemon = originalIndex !== -1 ? data[originalIndex] : data[index]
            const isHighlighted = comparing.includes(index) || swapping.includes(index)

            return (
              <div
                key={index}
                className="flex flex-1 flex-col items-center gap-3"
              >
                {/* Área da Barra */}
                <div className="relative flex h-64 w-full flex-col justify-end group">
                  {/* Tooltip */}
                  {pokemon && isHighlighted && (
                    <div className="absolute -top-12 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded bg-popover px-2 py-1 text-xs shadow-lg">
                      <p className="font-medium capitalize">{pokemon.name}</p>
                      <p className="text-muted-foreground">Valor: {value}</p>
                    </div>
                  )}

                  {/* Barra */}
                  <div
                    className={cn(
                      "w-full min-w-1 rounded-t transition-all duration-150",
                      getBarColor(index)
                    )}
                    style={{ height: `${heightPercent}%`, minHeight: "4px" }}
                  />
                </div>

                {/* Índice */}
                <span className="text-[10px] text-muted-foreground">{index}</span>

                {/* Card de Pokémon (apenas para amostra <= 12) */}
                {data.length <= 12 && (
                  <div
                    className={cn(
                      "flex w-full min-w-16 flex-col items-center rounded-lg border-2 p-2 transition-all",
                      swapping.includes(index)
                        ? "border-amber-500 bg-amber-500/10"
                        : comparing.includes(index)
                          ? "border-cyan-500 bg-cyan-500/10"
                          : sorted.includes(index)
                            ? "border-emerald-500 bg-emerald-500/10"
                            : "border-border bg-card/50"
                    )}
                  >
                    {pokemon?.sprite && (
                      <img
                        src={pokemon.sprite}
                        alt={pokemon.name}
                        className="h-10 w-10"
                        style={{ imageRendering: "pixelated" }}
                        crossOrigin="anonymous"
                      />
                    )}
                    <span className="mt-1 truncate text-xs font-medium text-foreground">{value}</span>
                    <span className="truncate text-[10px] capitalize text-muted-foreground">{pokemon?.name}</span>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
