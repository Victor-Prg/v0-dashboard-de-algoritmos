"use client"

import { useState, useCallback, useRef, useEffect } from "react"
import {
  runSearchAlgorithm,
  type SearchResult,
  type SearchStep,
} from "@/lib/search-algorithms"
import type { PokemonData, SearchAlgorithmName, SearchMode } from "@/lib/types"

interface UseSearchVisualizerReturn {
  steps: SearchStep[]
  currentStep: number
  isRunning: boolean
  isPaused: boolean
  comparisons: number
  elapsedTime: number
  play: () => void
  pause: () => void
  step: () => void
  reset: () => void
  stopAndClear: () => void
  setSpeed: (speed: number) => void
  speed: number
  runSearch: (
    algorithm: SearchAlgorithmName,
    data: PokemonData[],
    target: string,
    mode: SearchMode
  ) => void
  currentIndex: number | null
  rangeStart: number | null
  rangeMid: number | null
  rangeEnd: number | null
  discarded: number[]
  found: number[]
  currentDescription: string
  currentLine: number
  foundIndices: number[]
  isComplete: boolean
}

export function useSearchVisualizer(): UseSearchVisualizerReturn {
  const [steps, setSteps] = useState<SearchStep[]>([])
  const [currentStep, setCurrentStep] = useState(0)
  const [isRunning, setIsRunning] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [speed, setSpeedState] = useState(500)
  const [elapsedTime, setElapsedTime] = useState(0)
  const [searchResult, setSearchResult] = useState<SearchResult | null>(null)
  const [autoPlay, setAutoPlay] = useState(false)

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

  const runSearch = useCallback(
    (
      algorithm: SearchAlgorithmName,
      data: PokemonData[],
      target: string,
      mode: SearchMode
    ) => {
      clearIntervals()
      const result = runSearchAlgorithm(algorithm, data, target, mode)
      setSearchResult(result)
      setSteps(result.steps)
      setCurrentStep(0)
      setElapsedTime(0)
      setIsRunning(false)
      setIsPaused(false)
      elapsedRef.current = 0
      setAutoPlay(result.steps.length > 0)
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
    if (isRunning) pause()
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
    setSearchResult(null)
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

  useEffect(() => {
    if (autoPlay && steps.length > 0) {
      setAutoPlay(false)
      play()
    }
  }, [autoPlay, steps, play])

  const currentStepData = steps[currentStep] || {
    currentIndex: null,
    rangeStart: null,
    rangeMid: null,
    rangeEnd: null,
    discarded: [],
    found: [],
    description: "",
    currentLine: 0,
    comparisons: 0,
  }

  return {
    steps,
    currentStep,
    isRunning,
    isPaused,
    comparisons: currentStepData.comparisons,
    elapsedTime,
    play,
    pause,
    step,
    reset,
    stopAndClear,
    setSpeed,
    speed,
    runSearch,
    currentIndex: currentStepData.currentIndex,
    rangeStart: currentStepData.rangeStart,
    rangeMid: currentStepData.rangeMid,
    rangeEnd: currentStepData.rangeEnd,
    discarded: currentStepData.discarded,
    found: currentStepData.found,
    currentDescription: currentStepData.description,
    currentLine: currentStepData.currentLine,
    foundIndices:
      currentStepData.found.length > 0
        ? currentStepData.found
        : (searchResult?.foundIndices ?? []),
    isComplete: currentStep === steps.length - 1 && steps.length > 0,
  }
}
