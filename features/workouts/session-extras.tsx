"use client"

import { useState } from "react"

import { Button } from "@/components/ui/button"
import { StepButton } from "@/components/step-button"
import { useWorkoutActions } from "./workout-actions"
import { CARDIO_OPTIONS, type CardioOption } from "@/features/workouts/plan"

export function SessionExtras({
  sessionId,
  cardio,
}: {
  sessionId: string
  cardio: { id: string; tipo: string; minutos: number }[]
}) {
  const { finishWorkout, addCardio } = useWorkoutActions()
  const [cardioType, setCardioType] = useState<CardioOption>("Caminadora")
  const [cardioMinutes, setCardioMinutes] = useState(10)
  const [cardioOpen, setCardioOpen] = useState(false)

  return (
    <div className="flex flex-col gap-4">
      <section className="rounded-3xl border bg-card p-4 shadow-sm">
        <button
          type="button"
          className="flex w-full items-center justify-between gap-3 text-left"
          aria-expanded={cardioOpen}
          onClick={() => setCardioOpen((open) => !open)}
        >
          <h2 className="text-lg font-semibold">Cardio</h2>
          <span className="text-sm font-medium text-muted-foreground">
            {cardioOpen ? "Cerrar" : "Abrir"}
          </span>
        </button>
        {cardio.length > 0 ? (
          <ul className="mt-2 flex flex-col gap-1 text-sm text-muted-foreground">
            {cardio.map((item) => (
              <li key={item.id}>
                {item.tipo}: {item.minutos} min
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-1 text-sm text-muted-foreground">Opcional.</p>
        )}
        {cardioOpen ? (
          <>
            <div className="mt-3 grid grid-cols-1 min-[380px]:grid-cols-2 gap-2">
              {CARDIO_OPTIONS.map((option) => (
                <Button
                  key={option}
                  type="button"
                  variant={cardioType === option ? "default" : "outline"}
                  onClick={() => setCardioType(option)}
                >
                  {option}
                </Button>
              ))}
            </div>
            <div className="mt-3 flex items-center justify-between gap-4">
              <StepButton
                label="Menos minutos de cardio"
                symbol="−"
                onClick={() => setCardioMinutes((current) => Math.max(1, current - 1))}
              />
              <span className="min-w-16 text-center text-xl font-semibold tabular-nums">
                {cardioMinutes} min
              </span>
              <StepButton
                label="Más minutos de cardio"
                symbol="+"
                onClick={() => setCardioMinutes((current) => Math.min(300, current + 1))}
              />
            </div>
            <form action={addCardio} className="mt-3">
              <input type="hidden" name="sessionId" value={sessionId} />
              <input type="hidden" name="tipo" value={cardioType} />
              <input type="hidden" name="minutos" value={cardioMinutes} />
              <Button type="submit" variant="outline" size="touch" className="w-full">
                Agregar cardio
              </Button>
            </form>
          </>
        ) : null}
      </section>

      <form action={finishWorkout}>
        <input type="hidden" name="sessionId" value={sessionId} />
        <p className="mb-3 text-center text-sm text-muted-foreground">El cronómetro se detiene al confirmar.</p>
        <Button type="submit" size="touch" className="w-full">
          Confirmar y terminar
        </Button>
      </form>
    </div>
  )
}
