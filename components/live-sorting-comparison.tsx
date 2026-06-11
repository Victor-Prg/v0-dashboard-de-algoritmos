"use client"

import { useMemo } from "react"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { runAlgorithm, algorithmsInfo } from "@/lib/sorting-algorithms"
import type { AlgorithmName, ComparisonResult, PokemonData } from "@/lib/types"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
} from "recharts"
import { cn } from "@/lib/utils"
import { ui } from "@/lib/dashboard-ui"

const algorithms: AlgorithmName[] = [
  "bubble",
  "selection",
  "insertion",
  "merge",
  "quick",
  "heap",
]

interface LiveSortingComparisonProps {
  pokemonData: PokemonData[]
  activeAlgorithm: AlgorithmName
  currentStep: number
  totalSteps: number
  isComplete: boolean
  visible: boolean
  sortSessionKey: number
  liveComparisons: number
  liveSwaps: number
}

export function LiveSortingComparison({
  pokemonData,
  activeAlgorithm,
  currentStep,
  totalSteps,
  isComplete,
  visible,
  sortSessionKey,
  liveComparisons,
  liveSwaps,
}: LiveSortingComparisonProps) {
  const benchmarks = useMemo<ComparisonResult[]>(() => {
    if (!visible || pokemonData.length === 0) return []

    const values = pokemonData.map((p) => p.sortValue)
    return algorithms.map((alg) => {
      const startTime = performance.now()
      const result = runAlgorithm(alg, [...values])
      const endTime = performance.now()

      return {
        algorithm: alg,
        algorithmName: algorithmsInfo[alg].name,
        comparisons: result.comparisons,
        swaps: result.swaps,
        executionTime: Math.round((endTime - startTime) * 100) / 100,
        timeComplexity: algorithmsInfo[alg].timeComplexity.average,
      }
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps -- recalcula a cada nova sessão de ordenação
  }, [pokemonData, visible, sortSessionKey])

  const liveResults = useMemo(() => {
    return benchmarks.map((b) => {
      const isActive = b.algorithm === activeAlgorithm

      return {
        ...b,
        liveComparisons: isActive ? liveComparisons : b.comparisons,
        liveSwaps: isActive ? liveSwaps : b.swaps,
        isActive,
      }
    })
  }, [benchmarks, activeAlgorithm, liveComparisons, liveSwaps])

  const chartData = liveResults.map((r) => ({
    name: r.algorithmName.split(" ")[0],
    Comparações: r.liveComparisons,
    Trocas: r.liveSwaps,
    isActive: r.isActive,
  }))

  if (!visible) return null

  return (
    <div className="space-y-6 border-t border-border/60 pt-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
      <div>
        <h3 className="text-sm font-semibold tracking-tight">Comparação de Desempenho</h3>
        <p className="mt-1 text-xs text-muted-foreground">
          Acompanhamento ao vivo — o algoritmo em execução atualiza conforme a animação avança
        </p>
      </div>

      <div className="rounded-xl border border-border/60 overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="border-border/60 hover:bg-transparent">
              <TableHead className="text-xs">Algoritmo</TableHead>
              <TableHead className="text-xs text-right">Comparações</TableHead>
              <TableHead className="text-xs text-right">Trocas</TableHead>
              <TableHead className="text-xs text-right">Tempo (ms)</TableHead>
              <TableHead className="text-xs text-right">Complexidade</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {liveResults.map((result) => (
              <TableRow
                key={result.algorithm}
                className={cn(
                  "border-border/40 transition-colors duration-200",
                  result.isActive && "bg-primary/5"
                )}
              >
                <TableCell className="text-xs font-medium">
                  <span className="flex items-center gap-2">
                    {result.algorithmName}
                    {result.isActive && (
                      <Badge className={cn(ui.badge, "bg-primary/20 text-primary hover:bg-primary/20")}>
                        Ao vivo
                      </Badge>
                    )}
                  </span>
                </TableCell>
                <TableCell className="text-xs text-right font-mono tabular-nums">
                  {result.liveComparisons.toLocaleString()}
                  {result.isActive && currentStep < totalSteps - 1 && (
                    <span className="ml-1 text-muted-foreground/50">
                      / {result.comparisons.toLocaleString()}
                    </span>
                  )}
                </TableCell>
                <TableCell className="text-xs text-right font-mono tabular-nums">
                  {result.liveSwaps.toLocaleString()}
                  {result.isActive && currentStep < totalSteps - 1 && (
                    <span className="ml-1 text-muted-foreground/50">
                      / {result.swaps.toLocaleString()}
                    </span>
                  )}
                </TableCell>
                <TableCell className="text-xs text-right font-mono tabular-nums">
                  {result.executionTime}
                </TableCell>
                <TableCell className="text-right">
                  <Badge variant="outline" className="text-[10px] font-mono border-border">
                    {result.timeComplexity}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <div className="rounded-xl border border-border/60 bg-muted/20 p-6">
        <h4 className="mb-4 text-xs font-medium uppercase tracking-wider text-muted-foreground">
          Comparação Visual
        </h4>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
              <XAxis dataKey="name" tick={{ fontSize: 10 }} fill="hsl(var(--muted-foreground))" />
              <YAxis tick={{ fontSize: 10 }} fill="hsl(var(--muted-foreground))" />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--popover))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "8px",
                  fontSize: "12px",
                }}
              />
              <Legend wrapperStyle={{ fontSize: "11px" }} />
              <Bar dataKey="Comparações" radius={[4, 4, 0, 0]}>
                {chartData.map((entry, index) => (
                  <Cell
                    key={`comp-${index}`}
                    fill={entry.isActive ? "hsl(var(--chart-1))" : "hsl(220 50% 50% / 0.3)"}
                  />
                ))}
              </Bar>
              <Bar dataKey="Trocas" radius={[4, 4, 0, 0]}>
                {chartData.map((entry, index) => (
                  <Cell
                    key={`swap-${index}`}
                    fill={entry.isActive ? "hsl(var(--chart-2))" : "hsl(160 45% 45% / 0.3)"}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )

}
