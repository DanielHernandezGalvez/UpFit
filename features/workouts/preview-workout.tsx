"use client"

import { useEffect, useState } from "react"
import { Brand } from "@/components/brand"
import { Button } from "@/components/ui/button"
import { parseSet, sessionTotals } from "@/packages/core/training"
import { TrainingSession } from "./training-session"
import { WorkoutActions } from "./workout-actions"
import { elapsedSeconds, formatDuration } from "./plan"
import type { Exercise } from "./exercise-logger"

type Session = {
  createdAt: string
  exercises: Exercise[]
  cardio: { id: string; tipo: string; minutos: number }[]
  duration?: number
}

const storageKey = "upfit.preview.v1"
const title = "Pecho y tríceps"
const names = ["Press de banca con barra", "Press inclinado con mancuernas", "Extensión de tríceps con cuerda"]

export function PreviewWorkout() {
  const [sessions, setSessions] = useState<Session[]>([])
  const [ready, setReady] = useState(false)
  const [working, setWorking] = useState(false)
  const [warning, setWarning] = useState(false)
  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem(storageKey) ?? "[]")
      if (Array.isArray(stored)) setSessions(stored)
    } catch { setWarning(true) }
    setReady(true)
  }, [])

  function save(next: Session[]) {
    setSessions(next)
    try { localStorage.setItem(storageKey, JSON.stringify(next)) }
    catch { setWarning(true) }
  }

  const active = sessions[0]?.duration === undefined ? sessions[0] : undefined
  function start() {
    if (!active) {
      const exercises = names.map((nombre, i) => ({
        id: String(i), orden: i + 1, nombre, grupo: i === 2 ? "Tríceps" : "Pecho",
        seriesObjetivo: 3, sets: [], previousSets: sessions[0]?.exercises[i]?.sets ?? [],
      }))
      save([{ createdAt: new Date().toISOString(), exercises, cardio: [] }, ...sessions])
    }
    setWorking(true)
    window.scrollTo(0, 0)
  }

  return (
    <main className="mx-auto flex max-w-md flex-col gap-5 px-4 py-6 md:max-w-4xl">
      {warning && <p role="alert">El navegador no permite guardar estos datos. Podrías perderlos al recargar.</p>}
      {working && active ? (
        <WorkoutActions.Provider value={{
          async addSet(_, data) {
            const values = parseSet(String(data.get("peso")), String(data.get("repeticiones")))
            if (!values) return { error: "Verifica los valores." }
            const exercises = active.exercises.map(x => x.id !== data.get("exerciseId") ? x :
              { ...x, sets: [...x.sets, { ...values, numero_serie: x.sets.length + 1 }] })
            save([{ ...active, exercises }, ...sessions.slice(1)])
            return { savedId: crypto.randomUUID() }
          },
          async updateSet({ exerciseId, numeroSerie, peso, repeticiones }) {
            const exercises = active.exercises.map(x => x.id !== exerciseId ? x :
              { ...x, sets: x.sets.map(s => s.numero_serie === numeroSerie ? { ...s, peso, repeticiones } : s) })
            save([{ ...active, exercises }, ...sessions.slice(1)])
            return {}
          },
          async addCardio(data) {
            const item = { id: crypto.randomUUID(), tipo: String(data.get("tipo")), minutos: Number(data.get("minutos")) }
            save([{ ...active, cardio: [...active.cardio, item] }, ...sessions.slice(1)])
          },
          async finishWorkout() {
            const duration = elapsedSeconds(Date.parse(active.createdAt), Date.now())
            save(active.cardio.length || sessionTotals(active.exercises).completed
              ? [{ ...active, duration }, ...sessions.slice(1)] : sessions.slice(1))
            setWorking(false)
            window.scrollTo(0, 0)
          },
        }}>
          <TrainingSession title={title} sessionId={active.createdAt} createdAt={active.createdAt}
            exercises={active.exercises} cardio={active.cardio} catalog={[]} />
        </WorkoutActions.Provider>
      ) : (
        <>
          <Brand />
          <h1 className="text-3xl font-bold tracking-tight">Entrenamiento de prueba</h1>
          <section className="rounded-3xl bg-foreground p-5 text-background">
            <h2 className="text-2xl font-bold">{title}</h2>
            <p className="my-3 text-sm">3 ejercicios · 9 series sugeridas</p>
            <Button className="w-full" size="touch" disabled={!ready} onClick={start}>
              {active ? "Continuar entrenamiento" : "Iniciar rutina"} →
            </Button>
          </section>
          <p className="text-sm text-muted-foreground">Usa datos ficticios. Esta prueba guarda el historial en este navegador y no requiere una cuenta.</p>
          {sessions.some(s => s.duration !== undefined) && <h2 className="text-xl font-semibold">Historial de pruebas</h2>}
          {sessions.filter(s => s.duration !== undefined).map(s => (
            <details key={s.createdAt} className="rounded-2xl border bg-card p-4">
              <summary>{new Date(s.createdAt).toLocaleDateString("es-MX")} · {formatDuration(s.duration ?? 0)} · {sessionTotals(s.exercises).completed} series</summary>
              {s.exercises.map(x => x.sets.length ? <p key={x.id}>{x.nombre} · {x.sets.map(v => v.peso + " kg × " + v.repeticiones).join(", ")}</p> : null)}
              {s.cardio.map(c => <p key={c.id}>{c.tipo} · {c.minutos} min</p>)}
            </details>
          ))}
        </>
      )}
    </main>
  )
}
