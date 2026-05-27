"use client"

import { ThemeProvider } from "next-themes"
import { SortingDashboard } from "@/components/sorting-dashboard"

export default function Home() {
  return (
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
      <SortingDashboard />
    </ThemeProvider>
  )
}
