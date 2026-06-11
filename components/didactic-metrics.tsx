"use client"

import { cn } from "@/lib/utils"

interface MetricItem {
  label: string
  value: string | number
  accent?: boolean
}

interface DidacticMetricsProps {
  items: MetricItem[]
  layout?: "stack" | "grid"
}

export function DidacticMetrics({ items, layout = "stack" }: DidacticMetricsProps) {
  if (layout === "grid" && items.length <= 3) {
    return (
      <div className="grid grid-cols-2 gap-2">
        {items.map((item, i) => (
          <MetricTile
            key={item.label}
            {...item}
            className={i === 0 && items.length === 3 ? "col-span-2" : undefined}
          />
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-2">
      {items.map((item) => (
        <MetricTile key={item.label} {...item} />
      ))}
    </div>
  )
}

function MetricTile({
  label,
  value,
  accent,
  className,
}: MetricItem & { className?: string }) {
  return (
    <div
      className={cn(
        "flex min-w-0 items-center justify-between gap-3 rounded-xl border border-border",
        "bg-muted/50 px-4 py-3 transition-all duration-200",
        "hover:bg-muted/70 dark:bg-muted/25 dark:hover:bg-muted/40",
        accent && "border-primary/30 bg-primary/5 dark:bg-primary/10",
        className
      )}
    >
      <span className="min-w-0 text-xs leading-snug text-muted-foreground">{label}</span>
      <span className="shrink-0 text-lg font-semibold tabular-nums text-foreground">{value}</span>
    </div>
  )
}
