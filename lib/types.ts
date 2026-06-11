import type { SortingStep } from "@/lib/sorting-algorithms"

export interface Pokemon {
  id: number
  name: string
  height: number
  weight: number
  base_experience: number
  sprites: {
    front_default: string
  }
}

export interface PokemonData {
  id: number
  name: string
  height: number
  weight: number
  baseExperience: number
  sprite: string
  sortValue: number
}

export type SortField = "id" | "weight" | "height" | "baseExperience"

export type AlgorithmName = "bubble" | "selection" | "insertion" | "merge" | "quick" | "heap"

export type SearchAlgorithmName = "linear" | "binary"

export type SearchMode = "exact-value" | "exact-name" | "partial-name"

export interface SearchComparisonResult {
  sampleSize: number
  linearComparisons: number
  binaryComparisons: number
}

export interface SortingState {
  isRunning: boolean
  isPaused: boolean
  currentStep: number
  steps: SortingStep[]
  speed: number
  comparisons: number
  swaps: number
  elapsedTime: number
  selectedAlgorithm: AlgorithmName
}

export interface ComparisonResult {
  algorithm: AlgorithmName
  algorithmName: string
  comparisons: number
  swaps: number
  executionTime: number
  timeComplexity: string
}
