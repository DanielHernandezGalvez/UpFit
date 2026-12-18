const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export type PlannedExercise = {
  id: string
  series: number
}

export function clampSeries(value: number) {
  if (!Number.isFinite(value)) return 3
  return Math.min(20, Math.max(1, Math.round(value)))
}

export function parseExercisePlan(value: string): PlannedExercise[] {
  const seen = new Set<string>()
  const plan: PlannedExercise[] = []

  for (const part of value.split(",")) {
    const [rawId, rawSeries] = part.split(":")
    const id = rawId?.trim() ?? ""
    if (!UUID_PATTERN.test(id) || seen.has(id)) continue
    seen.add(id)
    plan.push({ id, series: clampSeries(Number(rawSeries)) })
  }

  return plan
}

export function suggestionForSet(
  previous: { peso: number; repeticiones: number }[],
  loggedCount: number,
) {
  if (previous.length === 0) return null
  return previous[loggedCount] ?? previous[previous.length - 1]
}

export function elapsedSeconds(createdAtMs: number, nowMs: number) {
  const seconds = Math.floor((nowMs - createdAtMs) / 1000)
  return Number.isFinite(seconds) ? Math.max(0, seconds) : 0
}

export function formatDuration(seconds: number) {
  const parts = [Math.floor(seconds / 60) % 60, seconds % 60]
  if (seconds >= 3600) parts.unshift(Math.floor(seconds / 3600))
  return parts.map(n => String(n).padStart(2, "0")).join(":")
}

export function durationFields(seconds: number, session: object) {
  const minutes = Math.max(1, Math.round(seconds / 60))
  // Older installations accept only 1–300 minutes. A new session has a null seconds column after migration.
  return "duracion_segundos" in session
    ? { duracion_segundos: seconds, duracion_minutos: minutes }
    : { duracion_minutos: Math.min(300, minutes) }
}

export function historyDuration(session: { duracion_segundos?: number | null; duracion_minutos: number | null }) {
  if (session.duracion_segundos != null) return formatDuration(session.duracion_segundos)
  return session.duracion_minutos ? session.duracion_minutos + " min" : null
}

export const CARDIO_OPTIONS = [
  "Caminadora",
  "Bicicleta",
  "Elíptica",
  "Remo",
  "Cuerda",
  "Otro",
] as const

export type CardioOption = (typeof CARDIO_OPTIONS)[number]

export function isCardioOption(value: string): value is CardioOption {
  return CARDIO_OPTIONS.some((option) => option === value)
}
