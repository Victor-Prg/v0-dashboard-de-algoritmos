/** Classes Tailwind compartilhadas — compatíveis com light e dark mode */
export const ui = {
  label:
    "text-xs text-muted-foreground mb-2 uppercase tracking-wider font-medium block",
  card: "rounded-2xl border border-border bg-card shadow-sm overflow-hidden",
  cardHeader: "px-6 pt-6 pb-0 lg:px-8 lg:pt-8",
  cardContent: "p-6 lg:p-8",
  cardTitle: "text-sm font-semibold tracking-tight text-foreground",
  selectTrigger:
    "h-9 text-xs transition-all duration-200 hover:border-muted-foreground/30 focus:ring-1 focus:ring-ring",
  button: "transition-all duration-200",
  input:
    "h-9 text-xs transition-all duration-200 hover:border-muted-foreground/30 focus-visible:ring-1 focus-visible:ring-ring",
  badge: "text-[10px] font-medium tracking-wide",
  tabsList:
    "grid w-full max-w-lg grid-cols-2 rounded-xl bg-muted/60 p-1 border border-border",
  tabsTrigger:
    "text-xs rounded-lg transition-all duration-200 data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm",
  mainTabsList:
    "grid w-full max-w-xl grid-cols-2 rounded-xl bg-muted/60 p-1 border border-border",
  sectionGap: "space-y-6",
  controlGap: "flex flex-wrap items-end gap-5 lg:gap-6",
  gridMain: "grid grid-cols-1 gap-6 lg:grid-cols-[1fr_minmax(300px,380px)] lg:gap-8",
  gridMainCol: "min-w-0 space-y-6",
  gridSideCol: "min-w-0",
  sidePanelSticky: "lg:sticky lg:top-20 lg:h-[calc(100vh-6rem)]",
  pseudocode:
    "rounded-lg border border-border bg-muted/70 dark:bg-muted/30 p-4 font-mono text-xs leading-relaxed",
  pseudocodeLine: "text-foreground/85 dark:text-foreground/80",
  pseudocodeLineActive: "bg-primary/15 text-primary dark:bg-primary/20",
  visualizerContainer:
    "rounded-xl border border-border bg-muted/30 dark:bg-muted/10 p-6 overflow-x-auto",
  legend: "flex flex-wrap gap-5 text-xs text-muted-foreground",
  emptyState:
    "flex h-72 items-center justify-center rounded-xl border border-dashed border-border bg-muted/20",
  separator: "bg-border",
  stepBox: "rounded-xl border border-cyan-500/25 bg-cyan-500/8 dark:bg-cyan-500/5 p-4",
} as const
