import assert from "node:assert/strict"
import test from "node:test"

import { workoutsToCsv, type ExportSession } from "./export-csv.ts"

const session: ExportSession = {
  fecha: "2026-10-05",
  rutina: "Push, fuerza",
  duracionMinutos: 45,
  series: [
    { ejercicio: "Press banca", serie: 2, peso: 60.5, repeticiones: 8 },
    { ejercicio: "Press banca", serie: 1, peso: 60, repeticiones: 10 },
  ],
  cardio: [{ tipo: "Caminadora", minutos: 10 }],
}

test("exports one row per set and one per cardio block", () => {
  const csv = workoutsToCsv([session])
  const lines = csv.split("\n")

  assert.equal(
    lines[0],
    "fecha,rutina,duracion_minutos,ejercicio,serie,peso_kg,repeticiones,cardio,cardio_minutos",
  )
  assert.equal(lines[1], '2026-10-05,"Push, fuerza",45,Press banca,1,60,10,,')
  assert.equal(lines[2], '2026-10-05,"Push, fuerza",45,Press banca,2,60.5,8,,')
  assert.equal(lines[3], '2026-10-05,"Push, fuerza",45,,,,,Caminadora,10')
})

test("an empty history still includes the header", () => {
  assert.equal(
    workoutsToCsv([]),
    "fecha,rutina,duracion_minutos,ejercicio,serie,peso_kg,repeticiones,cardio,cardio_minutos",
  )
})
