"use client"

import { useEffect, useState } from "react"
import { Timer } from "lucide-react"
import { elapsedSeconds, formatDuration } from "./plan"

export function SessionTimer({ createdAt }: { createdAt: string }) {
  const [seconds, setSeconds] = useState<number | null>(null)
  useEffect(() => {
    const start = Date.parse(createdAt)
    const tick = () => setSeconds(elapsedSeconds(start, Date.now()))
    tick()
    const interval = window.setInterval(tick, 1000)
    document.addEventListener("visibilitychange", tick)
    return () => {
      window.clearInterval(interval)
      document.removeEventListener("visibilitychange", tick)
    }
  }, [createdAt])

  return (
    <span role="timer" aria-label="Tiempo de entrenamiento"
      className="inline-flex items-center gap-1.5 rounded-full bg-foreground px-3 py-2 text-sm font-semibold text-background tabular-nums">
      <Timer className="size-4 text-primary" aria-hidden />
      {seconds === null ? "--:--" : formatDuration(seconds)}
    </span>
  )
}
