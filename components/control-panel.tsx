"use client"

import { Button } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"
import { Play, Pause, SkipForward, RotateCcw } from "lucide-react"

interface ControlPanelProps {
  isRunning: boolean
  isPaused: boolean
  onPlay: () => void
  onPause: () => void
  onStep: () => void
  onReset: () => void
  speed: number
  onSpeedChange: (speed: number) => void
  disabled: boolean
  currentStep: number
  totalSteps: number
}

export function ControlPanel({
  isRunning,
  isPaused,
  onPlay,
  onPause,
  onStep,
  onReset,
  speed,
  onSpeedChange,
  disabled,
  currentStep,
  totalSteps,
}: ControlPanelProps) {
  // Inverter a escala: slider baixo = lento (2000ms), slider alto = rápido (10ms)
  const sliderValue = 2010 - speed
  const handleSliderChange = (value: number[]) => {
    onSpeedChange(2010 - value[0])
  }

  return (
    <div className="space-y-4">
      {/* Botões de controle */}
      <div className="flex items-center gap-2">
        {isRunning && !isPaused ? (
          <Button
            size="sm"
            variant="secondary"
            onClick={onPause}
            disabled={disabled}
            className="gap-1.5"
          >
            <Pause className="h-3.5 w-3.5" />
            Pausar
          </Button>
        ) : (
          <Button
            size="sm"
            onClick={onPlay}
            disabled={disabled}
            className="gap-1.5"
          >
            <Play className="h-3.5 w-3.5" />
            {isPaused ? "Continuar" : "Executar"}
          </Button>
        )}

        <Button
          size="sm"
          variant="outline"
          onClick={onStep}
          disabled={disabled || isRunning}
          className="gap-1.5"
        >
          <SkipForward className="h-3.5 w-3.5" />
          Passo
        </Button>

        <Button
          size="sm"
          variant="ghost"
          onClick={onReset}
          disabled={disabled}
          className="gap-1.5"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reiniciar
        </Button>
      </div>

      {/* Slider de velocidade */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="text-muted-foreground">Velocidade</span>
          <span className="font-mono text-muted-foreground">{speed}ms</span>
        </div>
        <Slider
          value={[sliderValue]}
          onValueChange={handleSliderChange}
          min={10}
          max={2000}
          step={10}
          className="w-full"
          disabled={disabled}
        />
        <div className="flex justify-between text-[10px] text-muted-foreground">
          <span>Lento</span>
          <span>Rápido</span>
        </div>
      </div>

      {/* Progresso */}
      {totalSteps > 0 && (
        <div className="space-y-1">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Progresso</span>
            <span>
              {currentStep + 1} / {totalSteps}
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
            <div
              className="h-full bg-primary transition-all duration-150"
              style={{ width: `${((currentStep + 1) / totalSteps) * 100}%` }}
            />
          </div>
        </div>
      )}
    </div>
  )
}
