export type ExportSet = {
  ejercicio: string
  serie: number
  peso: number
  repeticiones: number
}

export type ExportCardio = {
  tipo: string
  minutos: number
}

export type ExportSession = {
  fecha: string
  rutina: string
  duracionMinutos: number | null
  series: ExportSet[]
  cardio: ExportCardio[]
}

const HEADERS = [
  "fecha",
  "rutina",
  "duracion_minutos",
  "ejercicio",
  "serie",
  "peso_kg",
  "repeticiones",
  "cardio",
  "cardio_minutos",
]

function cell(value: string | number | null | undefined) {
  const text = value == null ? "" : String(value)
  if (/[",\n\r]/.test(text)) return `"${text.replace(/"/g, '""')}"`
  return text
}

function line(values: (string | number | null | undefined)[]) {
  return values.map(cell).join(",")
}

export function workoutsToCsv(sessions: ExportSession[]) {
  const rows = [line(HEADERS)]

  for (const session of sessions) {
    const series = [...session.series].sort((a, b) => a.serie - b.serie)
    for (const set of series) {
      rows.push(
        line([
          session.fecha,
          session.rutina,
          session.duracionMinutos,
          set.ejercicio,
          set.serie,
          set.peso,
          set.repeticiones,
          "",
          "",
        ]),
      )
    }
    for (const block of session.cardio) {
      rows.push(
        line([
          session.fecha,
          session.rutina,
          session.duracionMinutos,
          "",
          "",
          "",
          "",
          block.tipo,
          block.minutos,
        ]),
      )
    }
  }

  return rows.join("\n")
}
