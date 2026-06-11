export type VisualizerDensity = "full" | "compact" | "minimal"

export function getVisualizerDensity(count: number): VisualizerDensity {
  if (count <= 12) return "full"
  if (count <= 100) return "compact"
  return "minimal"
}

export const densityStyles = {
  full: {
    column: "min-w-[4.5rem]",
    sprite: "h-10 w-10",
    card: "p-3 rounded-xl",
  },
  compact: {
    column: "min-w-[3.25rem]",
    sprite: "h-8 w-8",
    card: "p-2 rounded-lg",
  },
  minimal: {
    column: "min-w-[2.5rem]",
    sprite: "h-6 w-6",
    card: "p-1.5 rounded-md",
  },
} as const
