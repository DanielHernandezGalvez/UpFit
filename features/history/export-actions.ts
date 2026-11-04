"use server"

import { workoutsToCsv, type ExportSession } from "@/features/history/export-csv"
import { getRequestAuth } from "@/lib/supabase/request-auth"
import { redirect } from "next/navigation"

type NameEmbed = { nombre: string } | { nombre: string }[] | null

function oneName(value: NameEmbed) {
  if (!value) return null
  if (Array.isArray(value)) return value[0]?.nombre ?? null
  return value.nombre
}

export async function exportWorkoutHistory(): Promise<{ csv: string } | { error: string }> {
  const { supabase, user } = await getRequestAuth()
  if (!user) redirect("/auth/login")

  const { data, error } = await supabase
    .from("workout_sessions")
    .select(
      "fecha, duracion_minutos, routines(nombre), session_sets(numero_serie, peso, repeticiones, exercises(nombre)), session_cardio(tipo, minutos)",
    )
    .order("fecha", { ascending: false })
    .order("created_at", { ascending: false })

  if (error) {
    return { error: "No se pudo exportar el historial." }
  }

  const sessions: ExportSession[] = (data ?? []).flatMap((session) => {
    const series = (session.session_sets ?? []).map((set) => ({
      ejercicio: oneName(set.exercises as NameEmbed) ?? "Ejercicio",
      serie: set.numero_serie,
      peso: Number(set.peso),
      repeticiones: set.repeticiones,
    }))
    const cardio = (session.session_cardio ?? []).map((block) => ({
      tipo: block.tipo,
      minutos: block.minutos,
    }))
    if (series.length === 0 && cardio.length === 0) return []
    return [
      {
        fecha: session.fecha,
        rutina: oneName(session.routines as NameEmbed) ?? "Sin rutina",
        duracionMinutos: session.duracion_minutos,
        series,
        cardio,
      },
    ]
  })

  return { csv: workoutsToCsv(sessions) }
}
