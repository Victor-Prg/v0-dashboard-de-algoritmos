"use client"

import { cn } from "@/lib/utils"
import { ui } from "@/lib/dashboard-ui"
import { algorithmsInfo, type SortingStep } from "@/lib/sorting-algorithms"
import type { AlgorithmName } from "@/lib/types"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { DidacticMetrics } from "@/components/didactic-metrics"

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

  const getProgressColor = (theoretical: number) => {
    if (comparisons === 0) return ""
    const ratio = comparisons / theoretical
    if (ratio > 0.8 && ratio < 1.2) return "bg-primary/10"
    return ""
  }

  return (
    <ScrollArea className="h-full">
      <div className="space-y-6 pr-1">
        <section>
          <h4 className={ui.label}>Métricas</h4>
          <DidacticMetrics
            items={[
              { label: "Comparações", value: comparisons, accent: comparisons > 0 },
              { label: "Trocas", value: swaps, accent: swaps > 0 },
              { label: "Tempo", value: `${(elapsedTime / 1000).toFixed(1)}s` },
            ]}
          />
        </section>

        <Separator className={ui.separator} />

        <section>
          <h4 className={ui.label}>Passo Atual</h4>
          <div className={ui.stepBox}>
            <p className="text-sm leading-relaxed text-foreground">
              {currentDescription || "Aguardando..."}
            </p>
          </div>
        </section>

        <Separator className={ui.separator} />

        <section>
          <div className="mb-3 flex items-center justify-between gap-2">
            <h4 className={cn(ui.label, "mb-0")}>Array Atual</h4>
            <Badge variant="secondary" className="shrink-0 text-[9px] h-5">
              n = {n}
            </Badge>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {currentArray.slice(0, 30).map((value, index) => (
              <Badge
                key={index}
                variant="outline"
                className="font-mono text-[10px] px-2 py-0.5"
              >
                {value}
              </Badge>
            ))}
            {currentArray.length > 30 && (
              <Badge variant="secondary" className="text-[10px] px-2 py-0.5">
                +{currentArray.length - 30}
              </Badge>
            )}
          </div>
        </section>

        {auxiliaryArrays.length > 0 && (
          <>
            <Separator className={ui.separator} />
            <section>
              <h4 className={ui.label}>Arrays Auxiliares</h4>
              <div className="space-y-3">
                {auxiliaryArrays.map((aux, i) => (
                  <div key={i}>
                    <p className="mb-2 text-[10px] text-muted-foreground">{aux.name}:</p>
                    <div className="flex flex-wrap gap-1.5">
                      {aux.data.map((value, index) => (
                        <Badge
                          key={index}
                          variant="secondary"
                          className="font-mono text-[10px] px-2 py-0.5"
                        >
                          {value}
                        </Badge>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}

        {heapTree && heapTree.length > 0 && (
          <>
            <Separator className={ui.separator} />
            <section>
              <h4 className={ui.label}>Heap Binário</h4>
              <div className="overflow-x-auto rounded-lg border border-border bg-muted/30 p-3">
                <HeapTreeVisualization heapTree={heapTree} />
              </div>
            </section>
          </>
        )}

        <Separator className={ui.separator} />

        <section>
          <h4 className={ui.label}>Pseudocódigo</h4>
          <div className={ui.pseudocode}>
            {info.pseudocode.map((line, index) => (
              <div
                key={index}
                className={cn(
                  "rounded px-2 py-1 transition-colors duration-200",
                  index === currentLine ? ui.pseudocodeLineActive : ui.pseudocodeLine
                )}
              >
                <span className="mr-2 select-none text-muted-foreground/60">{index + 1}</span>
                {line}
              </div>
            ))}
          </div>
        </section>

        <Separator className={ui.separator} />

        <section>
          <h4 className={ui.label}>Complexidade</h4>
          <div className="space-y-2 text-xs">
            <ComplexityRow
              label="Melhor caso"
              ops={bestVal}
              value={info.timeComplexity.best}
              color="text-emerald-600 dark:text-emerald-500"
              highlight={getProgressColor(bestVal)}
            />
            <ComplexityRow
              label="Caso médio"
              ops={avgVal}
              value={info.timeComplexity.average}
              color="text-amber-600 dark:text-amber-500"
              highlight={getProgressColor(avgVal)}
            />
            <ComplexityRow
              label="Pior caso"
              ops={worstVal}
              value={info.timeComplexity.worst}
              color="text-destructive"
              highlight={getProgressColor(worstVal)}
            />
            <div className="flex items-center justify-between rounded-lg px-2 py-1.5">
              <span className="text-muted-foreground">Espaço:</span>
              <span className="font-mono font-semibold text-cyan-600 dark:text-cyan-500">
                {info.spaceComplexity}
              </span>
            </div>
          </div>
        </section>

        <Separator className={ui.separator} />

        <section>
          <h4 className={ui.label}>Como Funciona</h4>
          <p className="text-xs leading-relaxed text-muted-foreground">{info.explanation}</p>
        </section>
      </div>
    </ScrollArea>
  )
}

function ComplexityRow({
  label,
  ops,
  value,
  color,
  highlight,
}: {
  label: string
  ops: number
  value: string
  color: string
  highlight: string
}) {
  return (
    <div
      className={cn(
        "flex items-center justify-between rounded-lg px-2 py-1.5 transition-colors",
        highlight
      )}
    >
      <span className="text-muted-foreground">{label}:</span>
      <div className="flex items-center gap-2">
        {ops > 0 && (
          <span className="text-[10px] font-mono text-muted-foreground/60">~{ops} ops</span>
        )}
        <span className={cn("font-mono font-semibold", color)}>{value}</span>
      </div>
    </div>
  )
}

function HeapTreeVisualization({ heapTree }: { heapTree: SortingStep["heapTree"] }) {
  if (!heapTree || heapTree.length === 0) return null

  const levels: NonNullable<typeof heapTree>[] = []
  let levelStart = 0
  let levelSize = 1

  while (levelStart < heapTree.length) {
    levels.push(heapTree.slice(levelStart, levelStart + levelSize))
    levelStart += levelSize
    levelSize *= 2
  }

  return (
    <div className="flex min-w-fit flex-col items-center gap-2">
      {levels.map((level, levelIndex) => (
        <div
          key={levelIndex}
          className="flex justify-center"
          style={{ gap: `${Math.pow(2, levels.length - levelIndex - 1) * 6}px` }}
        >
          {level.map((node) => (
            <div
              key={node.index}
              className="flex h-7 w-7 items-center justify-center rounded-full border border-border bg-background text-[10px] font-mono text-foreground"
            >
              {node.value}
            </div>
          ))}
        </div>
      ))}
    </div>
  )
}
