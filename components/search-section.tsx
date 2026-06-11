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
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { Search } from "lucide-react"
import { cn } from "@/lib/utils"
import { ui } from "@/lib/dashboard-ui"

import { useSearchVisualizer } from "@/hooks/use-search-visualizer"
import { searchAlgorithmsInfo } from "@/lib/search-algorithms"
import { sortFieldLabels } from "@/hooks/use-pokemon-data"
import type { PokemonData, SearchAlgorithmName, SearchMode, SortField } from "@/lib/types"

import { SearchVisualizer } from "@/components/search-visualizer"
import { ControlPanel } from "@/components/control-panel"
import { SearchDidacticPanel } from "@/components/search-didactic-panel"
import { SearchComparisonPanel } from "@/components/search-comparison-panel"

interface SearchSectionProps {
  pokemonData: PokemonData[]
  sortedPokemonData: PokemonData[] | null
  isListSorted: boolean
  sortField: SortField
  isActive: boolean
}

const searchAlgorithms: { value: SearchAlgorithmName; label: string }[] = [
  { value: "linear", label: "Busca Linear" },
  { value: "binary", label: "Busca Binária" },
]

const searchModes: { value: SearchMode; label: string }[] = [
  { value: "exact-value", label: "Valor exato (atributo)" },
  { value: "exact-name", label: "Nome exato" },
  { value: "partial-name", label: "Nome parcial (substring)" },
]

export function SearchSection({
  pokemonData,
  sortedPokemonData,
  isListSorted,
  sortField,
  isActive,
}: SearchSectionProps) {
  const [selectedAlgorithm, setSelectedAlgorithm] = useState<SearchAlgorithmName>("linear")
  const [searchMode, setSearchMode] = useState<SearchMode>("exact-value")
  const [searchTarget, setSearchTarget] = useState("")

  const {
    steps,
    currentStep,
    isRunning,
    isPaused,
    comparisons,
    elapsedTime,
    play,
    pause,
    step,
    reset,
    stopAndClear,
    setSpeed,
    speed,
    runSearch,
    currentIndex,
    rangeStart,
    rangeMid,
    rangeEnd,
    discarded,
    found,
    currentDescription,
    currentLine,
    foundIndices,
    isComplete,
  } = useSearchVisualizer()

  useEffect(() => {
    if (!isActive) {
      stopAndClear()
    }
  }, [isActive, stopAndClear])

  const displayData =
    selectedAlgorithm === "binary" && sortedPokemonData ? sortedPokemonData : pokemonData

  const binaryDisabled =
    !isListSorted || searchMode !== "exact-value" || pokemonData.length === 0

  const binaryTooltip = !isListSorted
    ? "A lista precisa estar totalmente ordenada antes de executar a Busca Binária"
    : searchMode !== "exact-value"
      ? "A Busca Binária só funciona com busca por valor exato"
      : ""

  const handleAlgorithmChange = (value: SearchAlgorithmName) => {
    if (value === "binary" && binaryDisabled) return
    setSelectedAlgorithm(value)
    reset()
  }

  const handleRunSearch = () => {
    if (!searchTarget.trim() || displayData.length === 0) return
    runSearch(selectedAlgorithm, displayData, searchTarget.trim(), searchMode)
  }

  const searchPlaceholder =
    searchMode === "exact-value"
      ? `Ex: ${displayData[0]?.sortValue ?? "25"}`
      : searchMode === "partial-name"
        ? 'Ex: "char"'
        : 'Ex: "pikachu"'

  return (
    <div className={ui.gridMain}>
      <div className={ui.gridMainCol}>
        <Card className={ui.card}>
          <CardHeader className={ui.cardHeader}>
            <CardTitle className={ui.cardTitle}>Configurações de Busca</CardTitle>
          </CardHeader>
          <CardContent className={cn(ui.cardContent, "pt-6")}>
            <div className={ui.controlGap}>
              <div>
                <label className={ui.label}>Tipo de busca</label>
                <Select
                  value={searchMode}
                  onValueChange={(v) => {
                    setSearchMode(v as SearchMode)
                    reset()
                    if (v !== "exact-value" && selectedAlgorithm === "binary") {
                      setSelectedAlgorithm("linear")
                    }
                  }}
                >
                  <SelectTrigger className={cn("w-52", ui.selectTrigger)}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {searchModes.map((mode) => (
                      <SelectItem key={mode.value} value={mode.value}>
                        {mode.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className={ui.label}>Algoritmo</label>
                <TooltipProvider>
                  <div className="flex gap-2">
                    {searchAlgorithms.map((alg) => {
                      const isBinary = alg.value === "binary"
                      const disabled = isBinary && binaryDisabled

                      const button = (
                        <Button
                          key={alg.value}
                          size="sm"
                          variant={selectedAlgorithm === alg.value ? "default" : "outline"}
                          className={cn(
                            ui.button,
                            "h-9 text-xs",
                            selectedAlgorithm !== alg.value &&
                              "border-neutral-800 hover:bg-neutral-800/40"
                          )}
                          disabled={disabled}
                          onClick={() => handleAlgorithmChange(alg.value)}
                        >
                          {alg.label}
                        </Button>
                      )

                      if (disabled && isBinary) {
                        return (
                          <Tooltip key={alg.value}>
                            <TooltipTrigger asChild>
                              <span tabIndex={0}>{button}</span>
                            </TooltipTrigger>
                            <TooltipContent side="bottom" className="max-w-xs text-xs">
                              {binaryTooltip}
                            </TooltipContent>
                          </Tooltip>
                        )
                      }

                      return button
                    })}
                  </div>
                </TooltipProvider>
              </div>

              <div>
                <label className={ui.label}>Termo de busca</label>
                <Input
                  className={cn("w-44", ui.input)}
                  placeholder={searchPlaceholder}
                  value={searchTarget}
                  onChange={(e) => setSearchTarget(e.target.value)}
                  disabled={pokemonData.length === 0}
                />
              </div>

              <Button
                size="sm"
                onClick={handleRunSearch}
                disabled={
                  pokemonData.length === 0 ||
                  !searchTarget.trim() ||
                  (selectedAlgorithm === "binary" && binaryDisabled)
                }
                className={cn(ui.button, "h-9 gap-2")}
              >
                <Search className="h-3.5 w-3.5" />
                Iniciar Busca
              </Button>
            </div>

            {pokemonData.length > 0 && (
              <div className="mt-6 flex flex-wrap gap-2">
                <Badge variant="outline" className={cn(ui.badge, "border-neutral-800")}>
                  {pokemonData.length} Pokémon carregados
                </Badge>
                <Badge variant="outline" className={cn(ui.badge, "border-neutral-800")}>
                  Atributo: {sortFieldLabels[sortField]}
                </Badge>
                {isListSorted ? (
                  <Badge className={cn(ui.badge, "bg-emerald-600/90 hover:bg-emerald-600/90")}>
                    Lista ordenada
                  </Badge>
                ) : (
                  <Badge
                    variant="secondary"
                    className={cn(ui.badge, "border border-neutral-800/50")}
                  >
                    Lista não ordenada
                  </Badge>
                )}
                {isComplete && foundIndices.length > 0 && (
                  <Badge className={cn(ui.badge, "bg-emerald-600/90 hover:bg-emerald-600/90")}>
                    {foundIndices.length} resultado(s) encontrado(s)
                  </Badge>
                )}
                {isComplete && foundIndices.length === 0 && steps.length > 0 && (
                  <Badge variant="destructive" className={ui.badge}>
                    Nenhum resultado
                  </Badge>
                )}
              </div>
            )}

            {!isListSorted && searchMode === "exact-value" && (
              <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
                Para usar a Busca Binária, ordene a lista na aba &quot;Algoritmos de
                Ordenação&quot; até a conclusão.
              </p>
            )}
          </CardContent>
        </Card>

        <Tabs defaultValue="visualization" className={ui.sectionGap}>
          <TabsList className={ui.tabsList}>
            <TabsTrigger value="visualization" className={ui.tabsTrigger}>
              Visualização
            </TabsTrigger>
            <TabsTrigger value="comparison" className={ui.tabsTrigger}>
              Comparação
            </TabsTrigger>
          </TabsList>

          <TabsContent value="visualization" className={ui.sectionGap}>
            <Card className={ui.card}>
              <CardHeader className={ui.cardHeader}>
                <CardTitle className={ui.cardTitle}>
                  {searchAlgorithmsInfo[selectedAlgorithm].name}
                </CardTitle>
              </CardHeader>
              <CardContent className={cn(ui.cardContent, "pt-6")}>
                <SearchVisualizer
                  data={displayData}
                  algorithm={selectedAlgorithm}
                  currentIndex={currentIndex}
                  rangeStart={rangeStart}
                  rangeMid={rangeMid}
                  rangeEnd={rangeEnd}
                  discarded={discarded}
                  found={found}
                  hasActiveSearch={steps.length > 0}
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
          </TabsContent>

          <TabsContent value="comparison">
            <Card className={ui.card}>
              <CardContent className={ui.cardContent}>
                <SearchComparisonPanel pokemonData={pokemonData} />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      <div className={cn(ui.gridSideCol, ui.sidePanelSticky)}>
        <Card className={cn(ui.card, "h-full")}>
          <CardHeader className={ui.cardHeader}>
            <CardTitle className={ui.cardTitle}>Painel Didático</CardTitle>
          </CardHeader>
          <CardContent className="h-[calc(100%-4.5rem)] overflow-hidden px-4 pb-6 lg:px-6">
            <SearchDidacticPanel
              algorithm={selectedAlgorithm}
              currentDescription={currentDescription}
              currentLine={currentLine}
              comparisons={comparisons}
              elapsedTime={elapsedTime}
              dataLength={displayData.length}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
