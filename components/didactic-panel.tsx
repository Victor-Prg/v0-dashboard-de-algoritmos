"use client"

import { cn } from "@/lib/utils"
import { algorithmsInfo, type SortingStep } from "@/lib/sorting-algorithms"
import type { AlgorithmName } from "@/lib/types"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"

interface DidacticPanelProps {
  algorithm: AlgorithmName
  currentDescription: string
  currentLine: number
  currentArray: number[]
  auxiliaryArrays: { name: string; data: number[] }[]
  heapTree?: SortingStep["heapTree"]
  comparisons: number
  swaps: number
  elapsedTime: number
}

export function DidacticPanel({
  algorithm,
  currentDescription,
  currentLine,
  currentArray,
  auxiliaryArrays,
  heapTree,
  comparisons,
  swaps,
  elapsedTime,
}: DidacticPanelProps) {
  const info = algorithmsInfo[algorithm]
  const n = currentArray.length

  // Função para calcular o valor aproximado da complexidade baseado em N
  const calculateComplexityValue = (complexity: string) => {
    if (!n) return 0
    const clean = complexity.replace(/O\(|\)/g, "")
    if (clean === "1") return 1
    if (clean === "n") return n
    if (clean === "n²") return n * n
    if (clean === "n log n") return Math.round(n * Math.log2(n))
    if (clean === "log n") return Math.round(Math.log2(n))
    return 0
  }

  const bestVal = calculateComplexityValue(info.timeComplexity.best)
  const avgVal = calculateComplexityValue(info.timeComplexity.average)
  const worstVal = calculateComplexityValue(info.timeComplexity.worst)

  // Determina qual caso está mais próximo do progresso atual
  const getProgressColor = (theoretical: number) => {
    if (comparisons === 0) return ""
    const ratio = comparisons / theoretical
    if (ratio > 0.8 && ratio < 1.2) return "bg-primary/10"
    return ""
  }

  return (
    <ScrollArea className="h-full">
      <div className="space-y-4 p-1">
        {/* Métricas em tempo real */}
        <div>
          <h4 className="mb-2 text-xs font-medium text-muted-foreground uppercase tracking-wide">
            Métricas
          </h4>
          <div className="grid grid-cols-3 gap-2">
            <div className="rounded-md border border-border bg-card/50 px-2 py-1.5 text-center">
              <p className="text-lg font-semibold text-foreground">{comparisons}</p>
              <p className="text-[10px] text-muted-foreground">Comparações</p>
            </div>
            <div className="rounded-md border border-border bg-card/50 px-2 py-1.5 text-center">
              <p className="text-lg font-semibold text-foreground">{swaps}</p>
              <p className="text-[10px] text-muted-foreground">Trocas</p>
            </div>
            <div className="rounded-md border border-border bg-card/50 px-2 py-1.5 text-center">
              <p className="text-lg font-semibold text-foreground">
                {(elapsedTime / 1000).toFixed(1)}s
              </p>
              <p className="text-[10px] text-muted-foreground">Tempo</p>
            </div>
          </div>
        </div>

        <Separator />

        {/* Narração do passo atual */}
        <div>
          <h4 className="mb-2 text-xs font-medium text-muted-foreground uppercase tracking-wide">
            Passo Atual
          </h4>
          <div className="rounded-md border border-cyan-500/30 bg-cyan-500/5 p-2">
            <p className="text-sm text-foreground">{currentDescription || "Aguardando..."}</p>
          </div>
        </div>

        <Separator />

        {/* Estrutura de dados atual */}
        <div>
          <h4 className="mb-2 text-xs font-medium text-muted-foreground uppercase tracking-wide flex items-center justify-between">
            Array Atual
            <Badge variant="secondary" className="text-[9px] h-4">n = {n}</Badge>
          </h4>
          <div className="flex flex-wrap gap-1">
            {currentArray.slice(0, 30).map((value, index) => (
              <Badge
                key={index}
                variant="outline"
                className="font-mono text-[10px] px-1.5 py-0"
              >
                {value}
              </Badge>
            ))}
            {currentArray.length > 30 && (
              <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                +{currentArray.length - 30}
              </Badge>
            )}
          </div>
        </div>

        {/* Arrays auxiliares (Merge Sort) */}
        {auxiliaryArrays.length > 0 && (
          <>
            <Separator />
            <div>
              <h4 className="mb-2 text-xs font-medium text-muted-foreground uppercase tracking-wide">
                Arrays Auxiliares
              </h4>
              <div className="space-y-2">
                {auxiliaryArrays.map((aux, i) => (
                  <div key={i}>
                    <p className="text-[10px] text-muted-foreground mb-1">{aux.name}:</p>
                    <div className="flex flex-wrap gap-1">
                      {aux.data.map((value, index) => (
                        <Badge
                          key={index}
                          variant="secondary"
                          className="font-mono text-[10px] px-1.5 py-0"
                        >
                          {value}
                        </Badge>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {/* Árvore do Heap */}
        {heapTree && heapTree.length > 0 && (
          <>
            <Separator />
            <div>
              <h4 className="mb-2 text-xs font-medium text-muted-foreground uppercase tracking-wide">
                Heap Binário
              </h4>
              <div className="overflow-x-auto">
                <HeapTreeVisualization heapTree={heapTree} />
              </div>
            </div>
          </>
        )}

        <Separator />

        {/* Pseudocódigo */}
        <div>
          <h4 className="mb-2 text-xs font-medium text-muted-foreground uppercase tracking-wide">
            Pseudocódigo
          </h4>
          <div className="rounded-md border border-border bg-muted/30 p-2 font-mono text-[11px]">
            {info.pseudocode.map((line, index) => (
              <div
                key={index}
                className={cn(
                  "py-0.5 px-1 rounded transition-colors",
                  index === currentLine
                    ? "bg-primary/20 text-primary"
                    : "text-muted-foreground"
                )}
              >
                <span className="mr-2 text-muted-foreground/50">{index + 1}</span>
                {line}
              </div>
            ))}
          </div>
        </div>

        <Separator />

        {/* Complexidade */}
        <div>
          <h4 className="mb-2 text-xs font-medium text-muted-foreground uppercase tracking-wide">
            Complexidade
          </h4>
          <div className="space-y-1.5 text-xs">
            <div className={cn("flex justify-between items-center p-1 rounded transition-colors", getProgressColor(bestVal))}>
              <span className="text-muted-foreground">Melhor caso:</span>
              <div className="flex items-center gap-2">
                <span className="text-[10px] text-muted-foreground/50 font-mono">~{bestVal} ops</span>
                <span className="font-mono text-emerald-500 font-bold">{info.timeComplexity.best}</span>
              </div>
            </div>
            <div className={cn("flex justify-between items-center p-1 rounded transition-colors", getProgressColor(avgVal))}>
              <span className="text-muted-foreground">Caso médio:</span>
              <div className="flex items-center gap-2">
                <span className="text-[10px] text-muted-foreground/50 font-mono">~{avgVal} ops</span>
                <span className="font-mono text-amber-500 font-bold">{info.timeComplexity.average}</span>
              </div>
            </div>
            <div className={cn("flex justify-between items-center p-1 rounded transition-colors", getProgressColor(worstVal))}>
              <span className="text-muted-foreground">Pior caso:</span>
              <div className="flex items-center gap-2">
                <span className="text-[10px] text-muted-foreground/50 font-mono">~{worstVal} ops</span>
                <span className="font-mono text-destructive font-bold">{info.timeComplexity.worst}</span>
              </div>
            </div>
            <div className="flex justify-between items-center p-1">
              <span className="text-muted-foreground">Espaço:</span>
              <span className="font-mono text-cyan-500 font-bold">{info.spaceComplexity}</span>
            </div>
          </div>
        </div>

        <Separator />

        {/* Explicação */}
        <div>
          <h4 className="mb-2 text-xs font-medium text-muted-foreground uppercase tracking-wide">
            Como Funciona
          </h4>
          <p className="text-xs text-muted-foreground leading-relaxed">
            {info.explanation}
          </p>
        </div>
      </div>
    </ScrollArea>
  )
}

function HeapTreeVisualization({ heapTree }: { heapTree: SortingStep["heapTree"] }) {
  if (!heapTree || heapTree.length === 0) return null

  // Calcular níveis da árvore
  const levels: typeof heapTree[] = []
  let levelStart = 0
  let levelSize = 1

  while (levelStart < heapTree.length) {
    levels.push(heapTree.slice(levelStart, levelStart + levelSize))
    levelStart += levelSize
    levelSize *= 2
  }

  return (
    <div className="flex flex-col items-center gap-1 min-w-fit">
      {levels.map((level, levelIndex) => (
        <div
          key={levelIndex}
          className="flex justify-center gap-1"
          style={{ gap: `${Math.pow(2, levels.length - levelIndex - 1) * 4}px` }}
        >
          {level.map((node) => (
            <div
              key={node.index}
              className="flex h-6 w-6 items-center justify-center rounded-full border border-border bg-card text-[10px] font-mono"
            >
              {node.value}
            </div>
          ))}
        </div>
      ))}
    </div>
  )
}
