import { cache } from "react"
import Link from "next/link"
import { getRequestAuth } from "@/lib/supabase/request-auth"

export const getActiveSession = cache(async () => {
  const { supabase, user } = await getRequestAuth()
  if (!user) return null
  const { data } = await supabase.from("workout_sessions")
    .select("id, routines(nombre)")
    .eq("user_id", user.id)
    .is("duracion_minutos", null)
    .gte("created_at", new Date(Date.now() - 86400000).toISOString())
    .order("created_at", { ascending: false }).limit(1).maybeSingle()
  if (!data) return null
  const routine = Array.isArray(data.routines) ? data.routines[0] : data.routines
  return { id: data.id, name: routine?.nombre ?? "Entrenamiento" }
})

export async function ActiveSession({ home = false }: { home?: boolean }) {
  const active = await getActiveSession()
  if (!active && !home) return null
  return (
    <section className={`rounded-3xl bg-[#20221f] p-5 text-white ${home ? "mt-6" : ""}`}>
      <p className="text-xs font-semibold tracking-wider text-white/80 uppercase">{active ? "En curso" : "Hoy"}</p>
      <h2 className="mt-2 text-2xl font-bold tracking-tight [overflow-wrap:anywhere]">{active?.name ?? "Tu entrenamiento"}</h2>
      <Link className="mt-4 flex min-h-14 items-center justify-center rounded-2xl bg-primary px-3 py-2 text-center font-semibold text-foreground"
        href={active ? `/workout/${active.id}` : "/workout"}>
        {active ? "Continuar entrenamiento" : "Elegir rutina"} →
      </Link>
    </section>
  )
}
