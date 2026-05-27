"use client"

import { useState, useCallback } from "react"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Spinner } from "@/components/ui/spinner"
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
} from "recharts"
import { Play } from "lucide-react"

interface ComparisonPanelProps {
  pokemonData: PokemonData[]
}

const algorithms: AlgorithmName[] = ["bubble", "selection", "insertion", "merge", "quick", "heap"]

export function ComparisonPanel({ pokemonData }: ComparisonPanelProps) {
  const [results, setResults] = useState<ComparisonResult[]>([])
  const [isRunning, setIsRunning] = useState(false)

  const runComparison = useCallback(async () => {
    if (pokemonData.length === 0) return

    setIsRunning(true)
    setResults([])

    const values = pokemonData.map((p) => p.sortValue)
    const newResults: ComparisonResult[] = []

    for (const alg of algorithms) {
      const startTime = performance.now()
      const result = runAlgorithm(alg, [...values])
      const endTime = performance.now()

      newResults.push({
        algorithm: alg,
        algorithmName: algorithmsInfo[alg].name,
        comparisons: result.comparisons,
        swaps: result.swaps,
        executionTime: Math.round((endTime - startTime) * 100) / 100,
        timeComplexity: algorithmsInfo[alg].timeComplexity.average,
      })

      setResults([...newResults])

      // Pequeno delay para visualização
      await new Promise((resolve) => setTimeout(resolve, 100))
    }

    setIsRunning(false)
  }, [pokemonData])

  const chartData = results.map((r) => ({
    name: r.algorithmName.split(" ")[0],
    Comparações: r.comparisons,
    Trocas: r.swaps,
    "Tempo (ms)": r.executionTime,
  }))

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-medium">Comparação de Desempenho</h3>
          <p className="text-xs text-muted-foreground">
            Execute todos os algoritmos no mesmo dataset para comparar
          </p>
        </div>
        <Button
          size="sm"
          onClick={runComparison}
          disabled={isRunning || pokemonData.length === 0}
          className="gap-1.5"
        >
          {isRunning ? (
            <>
              <Spinner className="h-3.5 w-3.5" />
              Executando...
            </>
          ) : (
            <>
              <Play className="h-3.5 w-3.5" />
              Comparar Todos
            </>
          )}
        </Button>
      </div>

      {results.length > 0 && (
        <>
          {/* Tabela de resultados */}
          <div className="rounded-lg border border-border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-xs">Algoritmo</TableHead>
                  <TableHead className="text-xs text-right">Comparações</TableHead>
                  <TableHead className="text-xs text-right">Trocas</TableHead>
                  <TableHead className="text-xs text-right">Tempo (ms)</TableHead>
                  <TableHead className="text-xs text-right">Complexidade</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {results.map((result) => (
                  <TableRow key={result.algorithm}>
                    <TableCell className="text-xs font-medium">{result.algorithmName}</TableCell>
                    <TableCell className="text-xs text-right font-mono">
                      {result.comparisons.toLocaleString()}
                    </TableCell>
                    <TableCell className="text-xs text-right font-mono">
                      {result.swaps.toLocaleString()}
                    </TableCell>
                    <TableCell className="text-xs text-right font-mono">
                      {result.executionTime}
                    </TableCell>
                    <TableCell className="text-right">
                      <Badge variant="outline" className="text-[10px] font-mono">
                        {result.timeComplexity}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Gráfico */}
          <div className="rounded-lg border border-border bg-card/50 p-4">
            <h4 className="mb-3 text-xs font-medium text-muted-foreground">
              Comparação Visual
            </h4>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 10 }}
                    className="fill-muted-foreground"
                  />
                  <YAxis tick={{ fontSize: 10 }} className="fill-muted-foreground" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--popover))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "6px",
                      fontSize: "12px",
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: "11px" }} />
                  <Bar dataKey="Comparações" fill="hsl(var(--chart-1))" radius={[2, 2, 0, 0]} />
                  <Bar dataKey="Trocas" fill="hsl(var(--chart-2))" radius={[2, 2, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </>
      )}

      {results.length === 0 && !isRunning && (
        <div className="flex h-48 items-center justify-center rounded-lg border border-dashed border-border">
          <p className="text-sm text-muted-foreground">
            Clique em &quot;Comparar Todos&quot; para executar a análise
          </p>
        </div>
      )}
    </div>
  )
}
