"use client"

import { useState } from "react"

import { Button } from "@/components/ui/button"
import { exportWorkoutHistory } from "@/features/history/export-actions"

export function ExportHistoryButton() {
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string>()

  async function download() {
    setPending(true)
    setError(undefined)
    const result = await exportWorkoutHistory()
    setPending(false)

    if ("error" in result) {
      setError(result.error)
      return
    }

    const blob = new Blob([`\uFEFF${result.csv}`], { type: "text/csv;charset=utf-8" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = "entrenamientos.csv"
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <Button type="button" variant="outline" onClick={() => void download()} disabled={pending}>
        {pending ? "Exportando..." : "Exportar CSV"}
      </Button>
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
    </div>
  )
}
