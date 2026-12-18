"use client"

import { useWorkoutActions } from "./workout-actions"
import { useState, useTransition } from "react"
import { Button } from "@/components/ui/button"
import { StepButton } from "@/components/step-button"
import { swapExercise } from "./actions"
import { suggestionForSet } from "./plan"
import { parseSet, type SetValues } from "@/packages/core/training"

export type Exercise = {
  id: string
  orden: number
  nombre: string
  grupo: string | null
  sets: (SetValues & { numero_serie: number })[]
  seriesObjetivo: number
  previousSets: SetValues[]
}

function Amount({ label, value, change, reps = false }: {
  label: string
  value: string
  change: (value: string) => void
  reps?: boolean
}) {
  function step(delta: number) {
    const current = Number(value.replace(",", "."))
    if (!Number.isFinite(current)) return
    const next = reps ? Math.round(current + delta) : Math.round((current + delta) * 100) / 100
    change(String(Math.max(reps ? 1 : 0, Math.min(reps ? 999 : 9999.99, next))))
  }
  return (
    <div className="grid grid-cols-[44px_minmax(0,1fr)_44px] items-center gap-1 min-[380px]:grid-cols-[1fr_44px_minmax(106px,1fr)_44px]">
      <span className="col-span-full text-sm font-medium min-[380px]:col-span-1">{label}</span>
      <StepButton symbol="−" label={`Restar ${label}`} onClick={() => step(-1)} />
      <input aria-label={label} inputMode={reps ? "numeric" : "decimal"}
        className="h-12 w-full min-w-0 rounded-xl text-center text-xl font-semibold tabular-nums focus:bg-muted"
        value={value} onFocus={e => e.target.select()} onChange={e => change(e.target.value)} />
      <StepButton symbol="+" label={`Sumar ${label}`} onClick={() => step(1)} />
    </div>
  )
}

export function SavedSetEditor({ sessionId, exerciseId, numeroSerie, peso, repeticiones }: SetValues & {
  sessionId: string
  exerciseId: string
  numeroSerie: number
}) {
  const { updateSet } = useWorkoutActions()
  const [editing, setEditing] = useState(false)
  const [weight, setWeight] = useState(String(peso))
  const [reps, setReps] = useState(String(repeticiones))
  const [error, setError] = useState("")
  const [pending, start] = useTransition()

  return (
    <li className="border-t py-2">
      {!editing ? (
        <button onClick={() => {
          setWeight(String(peso))
          setReps(String(repeticiones))
          setError("")
          setEditing(true)
        }} className="flex min-h-12 w-full flex-wrap items-center justify-between gap-2">
          <span>✓ {numeroSerie}. &nbsp; {peso} kg × {repeticiones}</span>
          <span className="text-sm text-muted-foreground">Editar ›</span>
        </button>
      ) : (
        <form onSubmit={event => {
          event.preventDefault()
          const values = parseSet(weight, reps)
          if (!values) return setError("Usa de 0 a 9999.99 kg y de 1 a 999 repeticiones enteras.")
          start(async () => {
            try {
              const result = await updateSet({ sessionId, exerciseId, numeroSerie, ...values })
              if (result.error) return setError(result.error)
              setEditing(false)
            } catch {
              setError("No se pudo confirmar el cambio. Revisa tu conexión.")
            }
          })
        }}>
          <fieldset disabled={pending} className="flex min-w-0 flex-col gap-3">
            <legend className="font-semibold">Editar serie {numeroSerie}</legend>
            <Amount label="Peso (kg)" value={weight} change={setWeight} />
            <Amount label="Reps" value={reps} change={setReps} reps />
            {error && <p role="alert">{error}</p>}
            <Button type="submit" size="touch">{pending ? "Guardando…" : "Guardar cambios"}</Button>
            <Button type="button" variant="ghost" onClick={() => setEditing(false)}>Cancelar</Button>
          </fieldset>
        </form>
      )}
    </li>
  )
}

export function ExerciseLogger({ sessionId, exercise, catalog, advance, last }: {
  sessionId: string
  exercise: Exercise
  catalog: { id: string; nombre: string }[]
  advance: () => void
  last: boolean
}) {
  const { addSet } = useWorkoutActions()
  const { id: exerciseId, sets, previousSets, seriesObjetivo } = exercise
  const initial = sets.at(-1) ?? suggestionForSet(previousSets, sets.length)
  const [weight, setWeight] = useState(String(initial?.peso ?? 20))
  const [reps, setReps] = useState(String(initial?.repeticiones ?? 8))
  const [error, setError] = useState("")
  const [pending, start] = useTransition()
  const complete = sets.length >= seriesObjetivo

  function save() {
    const values = parseSet(weight, reps)
    if (!values) {
      setError("Usa de 0 a 9999.99 kg y de 1 a 999 repeticiones enteras.")
      return
    }
    setError("")
    start(async () => {
      try {
        const data = new FormData()
        data.set("sessionId", sessionId)
        data.set("exerciseId", exerciseId)
        data.set("peso", String(values.peso))
        data.set("repeticiones", String(values.repeticiones))
        const result = await addSet(null, data)
        if (result?.error) return setError(result.error)
        setWeight(String(values.peso))
        setReps(String(values.repeticiones))
      } catch {
        setError("No se pudo confirmar el guardado. Revisa tu conexión y las series registradas.")
      }
    })
  }

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-3xl leading-tight font-bold tracking-tight">{exercise.nombre}</h1>
      {previousSets.length > 0 && <p className="text-sm text-muted-foreground">
        Última sesión · {previousSets.map(s => `${s.peso} kg × ${s.repeticiones}`).join(", ")}
      </p>}
      {complete && (
        <Button disabled={pending} size="touch" onClick={advance}>
          {last ? "Ver resumen" : "Siguiente ejercicio →"}
        </Button>
      )}
      <form onSubmit={event => { event.preventDefault(); save() }}>
        <fieldset disabled={pending} className="flex min-w-0 flex-col gap-3 rounded-3xl border bg-card p-4 shadow-sm">
          <h2 className="text-lg font-semibold">{complete ? "Serie adicional" : `Serie ${sets.length + 1} de ${seriesObjetivo}`}</h2>
          <Amount label="Peso (kg)" value={weight} change={setWeight} />
          <Amount label="Reps" value={reps} change={setReps} reps />
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <Button type="submit" size="touch" variant={complete ? "outline" : "default"}>
            {pending ? "Guardando…" : "Registrar serie"}
          </Button>
        </fieldset>
      </form>
      <section className="rounded-3xl border bg-card p-4" aria-live="polite">
        <h2 className="font-semibold">Series registradas · {sets.length}</h2>
        <ul>
          {sets.map(s => (
            <SavedSetEditor key={s.numero_serie} sessionId={sessionId} exerciseId={exerciseId}
              numeroSerie={s.numero_serie} peso={s.peso} repeticiones={s.repeticiones} />
          ))}
        </ul>
      </section>
      {catalog.length > 0 && (
        <details>
          <summary className="min-h-11 cursor-pointer py-2">Sustituir ejercicio</summary>
          {sets.length > 0 && <p className="mb-3 text-sm">Las series ya registradas pasarán al ejercicio que elijas.</p>}
          <form action={swapExercise} className="max-h-52 overflow-auto">
            <input type="hidden" name="sessionId" value={sessionId} />
            <input type="hidden" name="orden" value={exercise.orden} />
            {catalog.filter(x => x.id !== exerciseId).map(x =>
              <button disabled={pending} key={x.id} name="exerciseId" value={x.id}
                className="min-h-12 w-full border-t py-2 text-left">{x.nombre}</button>)}
          </form>
        </details>
      )}
    </div>
  )
}
