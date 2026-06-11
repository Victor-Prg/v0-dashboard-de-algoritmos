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
import { countSearchComparisons } from "@/lib/search-algorithms"
import type { PokemonData, SearchComparisonResult } from "@/lib/types"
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

interface SearchComparisonPanelProps {
  pokemonData: PokemonData[]
}

const sampleSizes = [10, 50, 100, 500]

export function SearchComparisonPanel({ pokemonData }: SearchComparisonPanelProps) {
  const [results, setResults] = useState<SearchComparisonResult[]>([])
  const [isRunning, setIsRunning] = useState(false)

  const runComparison = useCallback(async () => {
    if (pokemonData.length === 0) return

    setIsRunning(true)
    setResults([])

    const sorted = [...pokemonData].sort((a, b) => a.sortValue - b.sortValue)
    const newResults: SearchComparisonResult[] = []

    for (const size of sampleSizes) {
      if (sorted.length < size) continue

      const subset = sorted.slice(0, size)
      const target = String(subset[Math.floor(size / 2)].sortValue)

      const linearComparisons = countSearchComparisons(
        "linear",
        subset,
        target,
        "exact-value"
      )
      const binaryComparisons = countSearchComparisons(
        "binary",
        subset,
        target,
        "exact-value"
      )

      newResults.push({ sampleSize: size, linearComparisons, binaryComparisons })
      setResults([...newResults])
      await new Promise((resolve) => setTimeout(resolve, 100))
    }

    setIsRunning(false)
  }, [pokemonData])

  const chartData = results.map((r) => ({
    name: `${r.sampleSize} itens`,
    "Busca Linear": r.linearComparisons,
    "Busca Binária": r.binaryComparisons,
  }))

  const maxAvailable = Math.max(...sampleSizes.filter((s) => pokemonData.length >= s), 0)

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-medium">Comparação de Desempenho</h3>
          <p className="text-xs text-muted-foreground">
            Compara o número de comparações entre Busca Linear e Busca Binária por tamanho de
            amostra (lista ordenada, busca por valor exato)
          </p>
        </div>
        <Button
          size="sm"
          onClick={runComparison}
          disabled={isRunning || maxAvailable === 0}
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
              Comparar
            </>
          )}
        </Button>
      </div>

      {maxAvailable === 0 && pokemonData.length > 0 && (
        <p className="text-xs text-amber-500">
          Carregue pelo menos 10 Pokémon para executar a comparação.
        </p>
      )}

      {results.length > 0 && (
        <>
          <div className="rounded-lg border border-border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-xs">Amostra</TableHead>
                  <TableHead className="text-xs text-right">Busca Linear</TableHead>
                  <TableHead className="text-xs text-right">Busca Binária</TableHead>
                  <TableHead className="text-xs text-right">Ganho</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {results.map((result) => {
                  const gain =
                    result.linearComparisons > 0
                      ? (
                          ((result.linearComparisons - result.binaryComparisons) /
                            result.linearComparisons) *
                          100
                        ).toFixed(0)
                      : "0"
                  return (
                    <TableRow key={result.sampleSize}>
                      <TableCell className="text-xs font-medium">
                        {result.sampleSize} itens
                      </TableCell>
                      <TableCell className="text-xs text-right font-mono">
                        {result.linearComparisons}
                      </TableCell>
                      <TableCell className="text-xs text-right font-mono">
                        {result.binaryComparisons}
                      </TableCell>
                      <TableCell className="text-right">
                        <Badge variant="outline" className="text-[10px] font-mono">
                          −{gain}%
                        </Badge>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>

          <div className="rounded-lg border border-border bg-card/50 p-4">
            <h4 className="mb-3 text-xs font-medium text-muted-foreground">
              Comparações por Tamanho de Amostra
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
                  <Bar
                    dataKey="Busca Linear"
                    fill="hsl(var(--chart-1))"
                    radius={[2, 2, 0, 0]}
                  />
                  <Bar
                    dataKey="Busca Binária"
                    fill="hsl(var(--chart-2))"
                    radius={[2, 2, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </>
      )}

      {results.length === 0 && !isRunning && (
        <div className="flex h-48 items-center justify-center rounded-lg border border-dashed border-border">
          <p className="text-sm text-muted-foreground">
            Clique em &quot;Comparar&quot; para analisar os algoritmos de busca
          </p>
        </div>
      )}
    </div>
  )
}
