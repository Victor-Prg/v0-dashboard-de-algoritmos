"use client"



import { useState, useEffect, useMemo, useCallback } from "react"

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

import { Badge } from "@/components/ui/badge"

import { Spinner } from "@/components/ui/spinner"

import { Moon, Sun, Download, Shuffle } from "lucide-react"

import { useTheme } from "next-themes"

import { cn } from "@/lib/utils"

import { ui } from "@/lib/dashboard-ui"



import { usePokemonData, sortFieldLabels } from "@/hooks/use-pokemon-data"

import { useSortingVisualizer } from "@/hooks/use-sorting-visualizer"

import { algorithmsInfo } from "@/lib/sorting-algorithms"

import type { AlgorithmName, SortField } from "@/lib/types"



import { SortingVisualizer } from "@/components/sorting-visualizer"

import { ControlPanel } from "@/components/control-panel"

import { DidacticPanel } from "@/components/didactic-panel"

import { LiveSortingComparison } from "@/components/live-sorting-comparison"

import { SearchSection } from "@/components/search-section"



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

  const [mainTab, setMainTab] = useState<"sorting" | "search">("sorting")

  const [isListSorted, setIsListSorted] = useState(false)
  const [sortSessionKey, setSortSessionKey] = useState(0)



  const { pokemonData, isLoading, error, fetchPokemon, sortField } = usePokemonData()



  const {

    steps,

    currentStep,

    isRunning,

    isPaused,

    comparisons,

    swaps,

    liveComparisons,

    liveSwaps,

    elapsedTime,

    play,

    pause,

    step,

    reset,

    stopAndClear,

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



  const sortedPokemonData = useMemo(() => {

    if (!isListSorted || pokemonData.length === 0) return null

    return [...pokemonData].sort((a, b) => a.sortValue - b.sortValue)

  }, [isListSorted, pokemonData])



  useEffect(() => {

    if (isComplete) {

      setIsListSorted(true)

    }

  }, [isComplete])



  const handleMainTabChange = useCallback(

    (value: string) => {

      const next = value as "sorting" | "search"

      if (next === mainTab) return

      stopAndClear()

      setMainTab(next)

    },

    [mainTab, stopAndClear]

  )



  const handleLoadData = () => {

    stopAndClear()

    setIsListSorted(false)

    fetchPokemon(selectedSampleSize, selectedSortField)

  }



  const handleRunSort = () => {
    if (pokemonData.length > 0) {
      setSortSessionKey((k) => k + 1)
      runSort(selectedAlgorithm, pokemonData)
    }
  }



  const maxValue =

    pokemonData.length > 0 ? Math.max(...pokemonData.map((p) => p.sortValue)) : 0



  if (!mounted) return null



  return (

    <div className="min-h-screen bg-background">

      <header className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-md supports-[backdrop-filter]:bg-background/60">

        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-6 lg:px-8">

          <div className="flex items-center gap-3">

            <h1 className="text-sm font-semibold tracking-tight text-foreground">

              Dashboard de Algoritmos

            </h1>

            <Badge

              variant="secondary"

              className={cn(ui.badge, "border border-border bg-muted/50")}

            >

              PokeAPI

            </Badge>

          </div>

          <Button

            variant="ghost"

            size="sm"

            className={cn(ui.button, "h-9 w-9 p-0 hover:bg-muted/60")}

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



      <main className="mx-auto max-w-7xl px-6 py-8 lg:px-8 lg:py-10 space-y-8">

        {/* Dataset compartilhado */}

        <Card className={ui.card}>

          <CardHeader className={ui.cardHeader}>

            <CardTitle className={ui.cardTitle}>Dataset Pokémon</CardTitle>

            <p className="mt-1 text-xs text-muted-foreground">

              Carregue a amostra da PokeAPI — compartilhada entre ordenação e busca

            </p>

          </CardHeader>

          <CardContent className={cn(ui.cardContent, "pt-6")}>

            <div className={ui.controlGap}>

              <div>

                <label className={ui.label}>Tamanho</label>

                <Select

                  value={selectedSampleSize.toString()}

                  onValueChange={(v) => setSelectedSampleSize(Number(v))}

                >

                  <SelectTrigger className={cn("w-28", ui.selectTrigger)}>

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



              <div>

                <label className={ui.label}>Atributo</label>

                <Select

                  value={selectedSortField}

                  onValueChange={(v) => setSelectedSortField(v as SortField)}

                >

                  <SelectTrigger className={cn("w-40", ui.selectTrigger)}>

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



              <Button

                size="sm"

                variant="outline"

                onClick={handleLoadData}

                disabled={isLoading || isRunning}

                className={cn(ui.button, "h-9 gap-2 border-border hover:bg-muted/50")}

              >

                {isLoading ? (

                  <Spinner className="h-3.5 w-3.5" />

                ) : (

                  <Download className="h-3.5 w-3.5" />

                )}

                Carregar Dados

              </Button>

            </div>



            {pokemonData.length > 0 && (

              <div className="mt-6 flex flex-wrap gap-2">

                <Badge variant="outline" className={cn(ui.badge, "border-border")}>

                  {pokemonData.length} Pokémon carregados

                </Badge>

                <Badge variant="outline" className={cn(ui.badge, "border-border")}>

                  Campo: {sortFieldLabels[sortField]}

                </Badge>

                {isListSorted && (

                  <Badge className={cn(ui.badge, "bg-emerald-600/90 hover:bg-emerald-600/90")}>

                    Lista ordenada

                  </Badge>

                )}

              </div>

            )}



            {error && <p className="mt-4 text-xs text-destructive">{error}</p>}

          </CardContent>

        </Card>



        {/* Abas principais */}

        <Tabs value={mainTab} onValueChange={handleMainTabChange}>

          <TabsList className={ui.mainTabsList}>

            <TabsTrigger value="sorting" className={ui.tabsTrigger}>

              Algoritmos de Ordenação

            </TabsTrigger>

            <TabsTrigger value="search" className={ui.tabsTrigger}>

              Algoritmos de Busca

            </TabsTrigger>

          </TabsList>



          <TabsContent value="sorting" className="mt-8">

            <div className={ui.gridMain}>

              <div className={ui.gridMainCol}>

                <Card className={ui.card}>

                  <CardHeader className={ui.cardHeader}>

                    <CardTitle className={ui.cardTitle}>Configurações de Ordenação</CardTitle>

                  </CardHeader>

                  <CardContent className={cn(ui.cardContent, "pt-6")}>

                    <div className={ui.controlGap}>

                      <div>

                        <label className={ui.label}>Algoritmo</label>

                        <Select

                          value={selectedAlgorithm}

                          onValueChange={(v) => setSelectedAlgorithm(v as AlgorithmName)}

                        >

                          <SelectTrigger className={cn("w-44", ui.selectTrigger)}>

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



                      <Button

                        size="sm"

                        onClick={handleRunSort}

                        disabled={pokemonData.length === 0 || isLoading}

                        className={cn(ui.button, "h-9 gap-2")}

                      >

                        <Shuffle className="h-3.5 w-3.5" />

                        Iniciar Ordenação

                      </Button>

                    </div>



                    {isComplete && (

                      <Badge

                        className={cn(

                          ui.badge,

                          "mt-6 bg-emerald-600/90 hover:bg-emerald-600/90"

                        )}

                      >

                        Ordenação concluída!

                      </Badge>

                    )}

                  </CardContent>

                </Card>



                <div className={ui.sectionGap}>
                  <Card className={ui.card}>
                    <CardHeader className={ui.cardHeader}>
                      <CardTitle className={ui.cardTitle}>
                        {algorithmsInfo[selectedAlgorithm].name}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className={cn(ui.cardContent, "pt-6 space-y-8")}>
                      <SortingVisualizer
                        data={pokemonData}
                        currentArray={currentArray}
                        comparing={comparing}
                        swapping={swapping}
                        sorted={sorted}
                        maxValue={maxValue}
                      />

                      <LiveSortingComparison
                        pokemonData={pokemonData}
                        activeAlgorithm={selectedAlgorithm}
                        currentStep={currentStep}
                        totalSteps={steps.length}
                        isComplete={isComplete}
                        visible={steps.length > 0}
                        sortSessionKey={sortSessionKey}
                        liveComparisons={liveComparisons}
                        liveSwaps={liveSwaps}
                      />
                    </CardContent>
                  </Card>

                  <Card className={ui.card}>
                    <CardHeader className={ui.cardHeader}>
                      <CardTitle className={ui.cardTitle}>Controles de Execução</CardTitle>
                    </CardHeader>
                    <CardContent className={cn(ui.cardContent, "pt-6")}>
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
                </div>

              </div>



              <div className={cn(ui.gridSideCol, ui.sidePanelSticky)}>

                <Card className={cn(ui.card, "h-full")}>

                  <CardHeader className={ui.cardHeader}>

                    <CardTitle className={ui.cardTitle}>Painel Didático</CardTitle>

                  </CardHeader>

                  <CardContent className="h-[calc(100%-4.5rem)] overflow-hidden px-4 pb-6 lg:px-6">

                    <DidacticPanel

                      algorithm={selectedAlgorithm}

                      currentDescription={currentDescription}

                      currentLine={currentLine}

                      currentArray={currentArray}

                      auxiliaryArrays={auxiliaryArrays}

                      heapTree={heapTree}

                      comparisons={isComplete ? comparisons : liveComparisons}

                      swaps={isComplete ? swaps : liveSwaps}

                      elapsedTime={elapsedTime}
                    />

                  </CardContent>

                </Card>

              </div>

            </div>

          </TabsContent>



          <TabsContent value="search" className="mt-8">

            <SearchSection

              pokemonData={pokemonData}

              sortedPokemonData={sortedPokemonData}

              isListSorted={isListSorted}

              sortField={sortField}

              isActive={mainTab === "search"}

            />

          </TabsContent>

        </Tabs>

      </main>

    </div>

  )

}


