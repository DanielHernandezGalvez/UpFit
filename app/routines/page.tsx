import { ActiveSession } from "@/features/workouts/active-session"
import { StartRoutineList } from "@/features/workouts/start-routine-list"
import Link from "next/link"
import { redirect } from "next/navigation"

import { Button } from "@/components/ui/button"
import { PublishRoutineButton } from "@/features/routines/publish-controls"
import { ImportRoutineForm, ShareRoutineButton } from "@/features/routines/share-controls"
import { getRequestAuth } from "@/lib/supabase/request-auth"

export default async function RoutinesPage() {
  const { supabase, user } = await getRequestAuth()

  if (!user) {
    redirect("/auth/login")
  }

  const [{ data: routines }, publications] = await Promise.all([
    supabase
      .from("routines")
      .select("id, nombre, routine_exercises(id)")
      .order("created_at", { ascending: true }),
    supabase.from("routine_publications").select("routine_id"),
  ])
  const publishedIds = new Set((publications.data ?? []).map((item) => item.routine_id))
  const canPublish = !publications.error

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-6 px-4 pt-8 pb-[calc(7.5rem+env(safe-area-inset-bottom))] md:max-w-3xl md:pb-10">
      <header className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight">Rutinas</h1>
      </header>

      <ActiveSession />

      {!routines?.length ? (
        <p className="text-base leading-relaxed text-muted-foreground">
          Crea la primera con un nombre y los ejercicios que vas a hacer.
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {routines.map((routine) => {
            const count = routine.routine_exercises?.length ?? 0
            const detail =
              count === 1 ? "1 ejercicio" : `${count} ejercicios`

            return (
              <li key={routine.id}>
                <div className="flex flex-col gap-3 rounded-3xl border bg-card px-4 py-4 shadow-sm">
                  <Link href={`/routines/${routine.id}`} className="flex min-h-12 items-center justify-between gap-3">
                    <span className="[overflow-wrap:anywhere] text-base font-medium">
                      {routine.nombre}
                    </span>
                    <span className="shrink-0 text-sm text-muted-foreground">
                      {detail}
                    </span>
                  </Link>
                  {count > 0 && <StartRoutineList routines={[routine]} compact />}
                  <details>
                    <summary className="cursor-pointer py-3 text-sm font-medium">{canPublish ? "Compartir y publicar" : "Compartir"}</summary>
                    <ShareRoutineButton routineId={routine.id} />
                    {canPublish ? (
                      <PublishRoutineButton
                        routineId={routine.id}
                        published={publishedIds.has(routine.id)}
                      />
                    ) : null}
                  </details>
                </div>
              </li>
            )
          })}
        </ul>
      )}

      <Button
        nativeButton={false}
        render={<Link href="/routines/new" />}
        size="touch"
        className="mt-2 w-full"
      >
        Crear rutina
      </Button>
      <Button
        nativeButton={false}
        render={<Link href="/datos" />}
        variant="outline"
        size="touch"
        className="w-full"
      >
        Generar con tus datos
      </Button>

      <details>
        <summary className="cursor-pointer py-3">Importar con código</summary>
        <ImportRoutineForm />
      </details>
    </main>
  )
}
