"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { Spinner } from "@/components/ui/spinner"
import { Moon, Sun, Download, Shuffle } from "lucide-react"
import { useTheme } from "next-themes"

import { usePokemonData, sortFieldLabels } from "@/hooks/use-pokemon-data"
import { useSortingVisualizer } from "@/hooks/use-sorting-visualizer"
import { algorithmsInfo } from "@/lib/sorting-algorithms"
import type { AlgorithmName, SortField } from "@/lib/types"

import { SortingVisualizer } from "@/components/sorting-visualizer"
import { ControlPanel } from "@/components/control-panel"
import { DidacticPanel } from "@/components/didactic-panel"
import { ComparisonPanel } from "@/components/comparison-panel"

const sampleSizes = [10, 50, 100, 500]
const algorithms: { value: AlgorithmName; label: string }[] = [
  { value: "bubble", label: "Bubble Sort" },
  { value: "selection", label: "Selection Sort" },
  { value: "insertion", label: "Insertion Sort" },
  { value: "merge", label: "Merge Sort" },
  { value: "quick", label: "Quick Sort" },
  { value: "heap", label: "Heap Sort" },
]

export function SortingDashboard() {
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  const [selectedAlgorithm, setSelectedAlgorithm] = useState<AlgorithmName>("bubble")
  const [selectedSampleSize, setSelectedSampleSize] = useState<number>(10)
  const [selectedSortField, setSelectedSortField] = useState<SortField>("id")

  const {
    pokemonData,
    originalData,
    isLoading,
    error,
    fetchPokemon,
    sortField,
    count,
  } = usePokemonData()

  const {
    steps,
    currentStep,
    isRunning,
    isPaused,
    comparisons,
    swaps,
    elapsedTime,
    play,
    pause,
    step,
    reset,
    setSpeed,
    speed,
    runSort,
    currentArray,
    comparing,
    swapping,
    sorted,
    currentDescription,
    currentLine,
    auxiliaryArrays,
    heapTree,
    isComplete,
  } = useSortingVisualizer()

  useEffect(() => {
    setMounted(true)
  }, [])

  const handleLoadData = () => {
    // Limpa o estado do visualizador antes de carregar novos dados
    reset()
    fetchPokemon(selectedSampleSize, selectedSortField)
  }

  const handleRunSort = () => {
    if (pokemonData.length > 0) {
      runSort(selectedAlgorithm, pokemonData)
    }
  }

  const maxValue = pokemonData.length > 0 ? Math.max(...pokemonData.map((p) => p.sortValue)) : 0

  if (!mounted) return null

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-12 items-center justify-between px-4">
          <div className="flex items-center gap-3">
            <h1 className="text-sm font-semibold tracking-tight">
              Dashboard de Algoritmos de Ordenação
            </h1>
            <Badge variant="secondary" className="text-[10px]">
              PokeAPI
            </Badge>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </Button>
        </div>
      </header>

      <main className="container px-4 py-4">
        <div className="grid gap-4 lg:grid-cols-[1fr_280px]">
          {/* Coluna principal */}
          <div className="space-y-4">
            {/* Configurações */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm">Configurações</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-wrap gap-3">
                  {/* Tamanho da amostra */}
                  <div className="space-y-1">
                    <label className="text-xs text-muted-foreground">Tamanho</label>
                    <Select
                      value={selectedSampleSize.toString()}
                      onValueChange={(v) => setSelectedSampleSize(Number(v))}
                    >
                      <SelectTrigger className="w-24 h-8 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {sampleSizes.map((size) => (
                          <SelectItem key={size} value={size.toString()}>
                            {size} itens
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Campo de ordenação */}
                  <div className="space-y-1">
                    <label className="text-xs text-muted-foreground">Ordenar por</label>
                    <Select
                      value={selectedSortField}
                      onValueChange={(v) => setSelectedSortField(v as SortField)}
                    >
                      <SelectTrigger className="w-36 h-8 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {(Object.keys(sortFieldLabels) as SortField[]).map((field) => (
                          <SelectItem key={field} value={field}>
                            {sortFieldLabels[field]}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Algoritmo */}
                  <div className="space-y-1">
                    <label className="text-xs text-muted-foreground">Algoritmo</label>
                    <Select
                      value={selectedAlgorithm}
                      onValueChange={(v) => setSelectedAlgorithm(v as AlgorithmName)}
                    >
                      <SelectTrigger className="w-40 h-8 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {algorithms.map((alg) => (
                          <SelectItem key={alg.value} value={alg.value}>
                            {alg.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Botões */}
                  <div className="flex items-end gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={handleLoadData}
                      disabled={isLoading || isRunning}
                      className="gap-1.5"
                    >
                      {isLoading ? (
                        <Spinner className="h-3.5 w-3.5" />
                      ) : (
                        <Download className="h-3.5 w-3.5" />
                      )}
                      Carregar Dados
                    </Button>
                    <Button
                      size="sm"
                      onClick={handleRunSort}
                      disabled={pokemonData.length === 0 || isLoading}
                      className="gap-1.5"
                    >
                      <Shuffle className="h-3.5 w-3.5" />
                      Iniciar Ordenação
                    </Button>
                  </div>
                </div>

                {/* Status */}
                {pokemonData.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    <Badge variant="outline" className="text-[10px]">
                      {pokemonData.length} Pokémon carregados
                    </Badge>
                    <Badge variant="outline" className="text-[10px]">
                      Campo: {sortFieldLabels[sortField]}
                    </Badge>
                    {isComplete && (
                      <Badge className="text-[10px] bg-emerald-500">
                        Ordenação concluída!
                      </Badge>
                    )}
                  </div>
                )}

                {error && (
                  <p className="text-xs text-destructive">{error}</p>
                )}
              </CardContent>
            </Card>

            {/* Tabs: Visualização e Comparação */}
            <Tabs defaultValue="visualization" className="space-y-4">
              <TabsList className="grid w-full max-w-md grid-cols-2">
                <TabsTrigger value="visualization" className="text-xs">
                  Visualização
                </TabsTrigger>
                <TabsTrigger value="comparison" className="text-xs">
                  Comparação
                </TabsTrigger>
              </TabsList>

              <TabsContent value="visualization" className="space-y-4">
                {/* Visualizador */}
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm">
                      {algorithmsInfo[selectedAlgorithm].name}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <SortingVisualizer
                      data={pokemonData}
                      currentArray={currentArray}
                      comparing={comparing}
                      swapping={swapping}
                      sorted={sorted}
                      maxValue={maxValue}
                    />
                  </CardContent>
                </Card>

                {/* Controles */}
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm">Controles de Execução</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ControlPanel
                      isRunning={isRunning}
                      isPaused={isPaused}
                      onPlay={play}
                      onPause={pause}
                      onStep={step}
                      onReset={reset}
                      speed={speed}
                      onSpeedChange={setSpeed}
                      disabled={steps.length === 0}
                      currentStep={currentStep}
                      totalSteps={steps.length}
                    />
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="comparison">
                <Card>
                  <CardContent className="pt-6">
                    <ComparisonPanel pokemonData={pokemonData} />
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>

          {/* Painel lateral didático */}
          <div className="lg:sticky lg:top-16 lg:h-[calc(100vh-5rem)]">
            <Card className="h-full">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Painel Didático</CardTitle>
              </CardHeader>
              <CardContent className="h-[calc(100%-3.5rem)] overflow-hidden">
                <DidacticPanel
                  algorithm={selectedAlgorithm}
                  currentDescription={currentDescription}
                  currentLine={currentLine}
                  currentArray={currentArray}
                  auxiliaryArrays={auxiliaryArrays}
                  heapTree={heapTree}
                  comparisons={comparisons}
                  swaps={swaps}
                  elapsedTime={elapsedTime}
                />
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
