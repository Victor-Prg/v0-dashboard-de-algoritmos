"use client"

import { useState, useCallback, useRef, useEffect, useMemo } from "react"
import { runAlgorithm, type SortingResult, type SortingStep } from "@/lib/sorting-algorithms"
import type { AlgorithmName, PokemonData } from "@/lib/types"

interface UseSortingVisualizerReturn {
  steps: SortingStep[]
  currentStep: number
  isRunning: boolean
  isPaused: boolean
  comparisons: number
  swaps: number
  liveComparisons: number
  liveSwaps: number
  elapsedTime: number
  play: () => void
  pause: () => void
  step: () => void
  reset: () => void
  stopAndClear: () => void
  setSpeed: (speed: number) => void
  speed: number
  runSort: (algorithm: AlgorithmName, data: PokemonData[]) => void
  currentArray: number[]
  comparing: number[]
  swapping: number[]
  sorted: number[]
  currentDescription: string
  currentLine: number
  auxiliaryArrays: { name: string; data: number[] }[]
  heapTree: SortingStep["heapTree"]
  isComplete: boolean
}

export function useSortingVisualizer(): UseSortingVisualizerReturn {
  const [steps, setSteps] = useState<SortingStep[]>([])
  const [currentStep, setCurrentStep] = useState(0)
  const [isRunning, setIsRunning] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [speed, setSpeedState] = useState(500)
  const [comparisons, setComparisons] = useState(0)
  const [swaps, setSwaps] = useState(0)
  const [elapsedTime, setElapsedTime] = useState(0)
  const [sortResult, setSortResult] = useState<SortingResult | null>(null)

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const startTimeRef = useRef<number>(0)
  const elapsedRef = useRef<number>(0)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const clearIntervals = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
    if (timerRef.current) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }
  }, [])

  const runSort = useCallback(
    (algorithm: AlgorithmName, data: PokemonData[]) => {
      clearIntervals()
      const values = data.map((p) => p.sortValue)
      const result = runAlgorithm(algorithm, values)
      setSortResult(result)
      setSteps(result.steps)
      setCurrentStep(0)
      setComparisons(result.comparisons)
      setSwaps(result.swaps)
      setElapsedTime(0)
      setIsRunning(false)
      setIsPaused(false)
      elapsedRef.current = 0
    },
    [clearIntervals]
  )

  const play = useCallback(() => {
    if (steps.length === 0) return
    if (currentStep >= steps.length - 1) {
      setCurrentStep(0)
      elapsedRef.current = 0
    }

    setIsRunning(true)
    setIsPaused(false)
    startTimeRef.current = Date.now()

    timerRef.current = setInterval(() => {
      setElapsedTime(elapsedRef.current + (Date.now() - startTimeRef.current))
    }, 100)

    intervalRef.current = setInterval(() => {
      setCurrentStep((prev) => {
        if (prev >= steps.length - 1) {
          clearIntervals()
          setIsRunning(false)
          elapsedRef.current = elapsedRef.current + (Date.now() - startTimeRef.current)
          return prev
        }
        return prev + 1
      })
    }, speed)
  }, [steps, currentStep, speed, clearIntervals])

  const pause = useCallback(() => {
    clearIntervals()
    setIsPaused(true)
    setIsRunning(false)
    elapsedRef.current = elapsedRef.current + (Date.now() - startTimeRef.current)
  }, [clearIntervals])

  const step = useCallback(() => {
    if (steps.length === 0) return
    if (isRunning) {
      pause()
    }
    setCurrentStep((prev) => Math.min(prev + 1, steps.length - 1))
  }, [steps, isRunning, pause])

  const reset = useCallback(() => {
    clearIntervals()
    setCurrentStep(0)
    setIsRunning(false)
    setIsPaused(false)
    setElapsedTime(0)
    elapsedRef.current = 0
  }, [clearIntervals])

  const stopAndClear = useCallback(() => {
    clearIntervals()
    setSteps([])
    setSortResult(null)
    setCurrentStep(0)
    setIsRunning(false)
    setIsPaused(false)
    setElapsedTime(0)
    elapsedRef.current = 0
  }, [clearIntervals])

  const setSpeed = useCallback(
    (newSpeed: number) => {
      setSpeedState(newSpeed)
      if (isRunning && !isPaused) {
        clearIntervals()
        startTimeRef.current = Date.now()

        timerRef.current = setInterval(() => {
          setElapsedTime(elapsedRef.current + (Date.now() - startTimeRef.current))
        }, 100)

        intervalRef.current = setInterval(() => {
          setCurrentStep((prev) => {
            if (prev >= steps.length - 1) {
              clearIntervals()
              setIsRunning(false)
              elapsedRef.current = elapsedRef.current + (Date.now() - startTimeRef.current)
              return prev
            }
            return prev + 1
          })
        }, newSpeed)
      }
    },
    [isRunning, isPaused, steps, clearIntervals]
  )

  useEffect(() => {
    return () => clearIntervals()
  }, [clearIntervals])

  const currentStepData = steps[currentStep] || {
    array: [],
    comparing: [],
    swapping: [],
    sorted: [],
    description: "",
    currentLine: 0,
    auxiliaryArrays: [],
    heapTree: [],
  }

  const { liveComparisons, liveSwaps } = useMemo(() => {
    if (!sortResult || steps.length === 0) {
      return { liveComparisons: 0, liveSwaps: 0 }
    }

    if (currentStep >= steps.length - 1) {
      return {
        liveComparisons: sortResult.comparisons,
        liveSwaps: sortResult.swaps,
      }
    }

    const countEvents = (key: "comparing" | "swapping") => {
      let seen = 0
      for (let i = 0; i <= currentStep; i++) {
        if (steps[i][key].length > 0) seen++
      }
      const total = steps.reduce((acc, s) => acc + (s[key].length > 0 ? 1 : 0), 0)
      const final = key === "comparing" ? sortResult.comparisons : sortResult.swaps
      return total > 0 ? Math.round((seen / total) * final) : 0
    }

    return {
      liveComparisons: countEvents("comparing"),
      liveSwaps: countEvents("swapping"),
    }
  }, [sortResult, steps, currentStep])

  return {
    steps,
    currentStep,
    isRunning,
    isPaused,
    comparisons: sortResult?.comparisons ?? 0,
    swaps: sortResult?.swaps ?? 0,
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
    currentArray: currentStepData.array,
    comparing: currentStepData.comparing,
    swapping: currentStepData.swapping,
    sorted: currentStepData.sorted,
    currentDescription: currentStepData.description,
    currentLine: currentStepData.currentLine,
    auxiliaryArrays: currentStepData.auxiliaryArrays || [],
    heapTree: currentStepData.heapTree,
    isComplete: currentStep === steps.length - 1 && steps.length > 0,
  }
}
