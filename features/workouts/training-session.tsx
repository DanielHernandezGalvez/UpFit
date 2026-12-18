"use client"

import { APP_NAME } from "@/lib/app-name"
import { SessionTimer } from "./session-timer"
import Link from "next/link"
import { useState, type ComponentProps } from "react"
import { Brand } from "@/components/brand"
import { Button } from "@/components/ui/button"
import { sessionTotals } from "@/packages/core/training"
import { ExerciseLogger, type Exercise } from "./exercise-logger"
import { SessionExtras } from "./session-extras"

export function TrainingSession({ exercises, title, catalog, createdAt, ...extras }: ComponentProps<typeof SessionExtras> & {
  createdAt: string
  exercises: Exercise[]
  title: string
  catalog: { id: string; nombre: string }[]
}) {
  const [index, setIndex] = useState(() => Math.max(0, exercises.findIndex(x => x.sets.length < x.seriesObjetivo)))
  const [view, setView] = useState<"list" | "work" | "summary">(exercises.length ? "work" : "summary")
  const current = exercises[index]
  const totals = sessionTotals(exercises)
  const next = exercises.findIndex((x, i) => i > index && x.sets.length < x.seriesObjetivo)
  const remaining = next >= 0 ? next : exercises.findIndex((x, i) => i !== index && x.sets.length < x.seriesObjetivo)

  function show(mode: typeof view, position = index) {
    setIndex(position)
    setView(mode)
    window.scrollTo(0, 0)
  }

  const list = (
    <section className="rounded-3xl border bg-card p-4">
      <h2 className="mb-2 font-semibold">{title}</h2>
      {exercises.map((x, i) => (
        <button key={x.orden} onClick={() => show("work", i)}
          aria-current={index === i ? "step" : undefined}
          className="flex min-h-14 w-full items-center justify-between gap-2 rounded-xl p-2 text-left text-sm hover:bg-muted aria-current:bg-accent">
          <span>{x.nombre}</span>
          <span className="shrink-0">{x.sets.length >= x.seriesObjetivo && "✓ "}{x.sets.length}/{x.seriesObjetivo}</span>
        </button>
      ))}
    </section>
  )

  return (
    <div className="flex flex-col gap-4 [overflow-wrap:anywhere]">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <Link href="/" aria-label={`${APP_NAME} · Inicio`}><Brand /></Link>
        <SessionTimer createdAt={createdAt} />
        {view !== "summary" && <Button variant="ghost" className="px-1 text-sm" onClick={() => show("summary")}>Finalizar</Button>}
      </header>
      {view === "summary" || !current ? (
        <>
          <h1 className="text-3xl font-bold tracking-tight">Resumen de sesión</h1>
          <div className="rounded-3xl bg-foreground p-5 text-background">
            <p>{title}</p>
            <p className="my-2 text-2xl font-bold">{totals.completed} series · Meta {totals.target}</p>
            <p>{totals.volume.toLocaleString("es-MX")} kg de volumen</p>
          </div>
          {current && <Button variant="outline" onClick={() => show("work")}>Volver a entrenar</Button>}
          {current && list}
          {!totals.completed && !extras.cardio.length && <p>Al finalizar sin series ni cardio se descartará esta sesión vacía.</p>}
          <SessionExtras {...extras} />
        </>
      ) : view === "list" ? (
        <>
          {list}
          <Button size="touch" onClick={() => show("work")}>Continuar entrenamiento</Button>
          <Link className="py-3 text-center" href={process.env.NEXT_PUBLIC_UPFIT_DEMO === "1" ? "/" : "/routines"}>Mis rutinas</Link>
        </>
      ) : (
        <div className="grid items-start gap-6 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
          <aside className="hidden md:block">{list}</aside>
          <div className="flex min-w-0 flex-col gap-4">
            <div>
              <button onClick={() => show("list")} className="min-h-11 text-left text-sm font-semibold">
                ‹ {title} · {index + 1} de {exercises.length}
              </button>
              <div aria-hidden="true" className="flex gap-1">
                {exercises.map((x,i) => <span key={x.orden} className={`h-1.5 flex-1 rounded-full ${i === index ? "bg-primary" : x.sets.length >= x.seriesObjetivo ? "bg-foreground" : "bg-border"}`} />)}
              </div>
            </div>
            <ExerciseLogger key={current.id} sessionId={extras.sessionId} exercise={current}
              catalog={catalog} last={remaining < 0}
              advance={() => remaining < 0 ? show("summary") : show("work", remaining)} />
            <Button variant="outline" onClick={() => show("list")}>Ver todos los ejercicios</Button>
            <Button variant="ghost" onClick={() => show("summary")}>Cardio y tiempo</Button>
          </div>
        </div>
      )}
    </div>
  )
}
