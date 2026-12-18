import { ActiveSession } from "@/features/workouts/active-session"
import Link from "next/link"
import { redirect } from "next/navigation"

import { Button } from "@/components/ui/button"
import { StartRoutineList } from "@/features/workouts/start-routine-list"
import { getRequestAuth } from "@/lib/supabase/request-auth"

export default async function WorkoutPage() {
  const { supabase, user } = await getRequestAuth()

  if (!user) {
    redirect("/auth/login")
  }

  const { data: routines } = await supabase
    .from("routines")
    .select("id, nombre")
    .order("created_at", { ascending: true })

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-6 px-4 pt-8 pb-[calc(7.5rem+env(safe-area-inset-bottom))] md:max-w-3xl md:pb-10">
      <header className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight">Iniciar rutina</h1>
      </header>
      <ActiveSession />

      {!routines?.length ? (
        <p className="text-base leading-relaxed text-muted-foreground">
          Todavía no tienes rutinas. Crea la primera para poder empezarla aquí.
        </p>
      ) : (
        <StartRoutineList routines={routines} />
      )}

      {!routines?.length ? (
        <Button
          nativeButton={false}
          render={<Link href="/routines/new" />}
          size="touch"
          className="w-full"
        >
          Crear rutina
        </Button>
      ) : null}
    </main>
  )
}
