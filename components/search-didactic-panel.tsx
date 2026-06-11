"use client"

import { cn } from "@/lib/utils"
import { ui } from "@/lib/dashboard-ui"
import { searchAlgorithmsInfo } from "@/lib/search-algorithms"
import type { SearchAlgorithmName } from "@/lib/types"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { DidacticMetrics } from "@/components/didactic-metrics"

interface SearchDidacticPanelProps {
  algorithm: SearchAlgorithmName
  currentDescription: string
  currentLine: number
  comparisons: number
  elapsedTime: number
  dataLength: number
}

export function SearchDidacticPanel({
  algorithm,
  currentDescription,
  currentLine,
  comparisons,
  elapsedTime,
  dataLength,
}: SearchDidacticPanelProps) {
  const info = searchAlgorithmsInfo[algorithm]
  const n = dataLength

  const calculateComplexityValue = (complexity: string) => {
    if (!n) return 0
    const clean = complexity.replace(/O\(|\)/g, "")
    if (clean === "1") return 1
    if (clean === "n") return n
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
            <h4 className={cn(ui.label, "mb-0")}>Lista de Busca</h4>
            <Badge variant="secondary" className="shrink-0 text-[9px] h-5">
              n = {n}
            </Badge>
          </div>
          <p className="text-xs leading-relaxed text-muted-foreground">
            {algorithm === "binary"
              ? "A busca binária opera sobre índices de uma lista ordenada."
              : "A busca linear percorre cada elemento sequencialmente."}
          </p>
        </section>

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
              value={info.timeComplexity.best}
              color="text-emerald-600 dark:text-emerald-500"
              highlight={getProgressColor(bestVal)}
            />
            <ComplexityRow
              label="Caso médio"
              value={info.timeComplexity.average}
              color="text-amber-600 dark:text-amber-500"
              highlight={getProgressColor(avgVal)}
            />
            <ComplexityRow
              label="Pior caso"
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
  value,
  color,
  highlight,
}: {
  label: string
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
      <span className={cn("font-mono font-semibold", color)}>{value}</span>
    </div>
  )
}
