import assert from "node:assert/strict"
import test from "node:test"

import {
  clampSeries,
  elapsedSeconds,
  durationFields,
  formatDuration,
  historyDuration,
  isCardioOption,
  parseExercisePlan,
  suggestionForSet,
} from "./plan.ts"

test("series guide stays between 1 and 20", () => {
  assert.equal(clampSeries(0), 1)
  assert.equal(clampSeries(4.2), 4)
  assert.equal(clampSeries(40), 20)
})

test("parses the exercise plan and ignores duplicates", () => {
  const id = "11111111-1111-4111-8111-111111111111"
  const other = "22222222-2222-4222-8222-222222222222"
  assert.deepEqual(parseExercisePlan(`${id}:4,${id}:9,${other}:0`), [
    { id, series: 4 },
    { id: other, series: 1 },
  ])
})

test("uses the matching set from last time, then the last one", () => {
  const previous = [
    { peso: 60, repeticiones: 8 },
    { peso: 62, repeticiones: 6 },
  ]
  assert.deepEqual(suggestionForSet(previous, 0), previous[0])
  assert.deepEqual(suggestionForSet(previous, 1), previous[1])
  assert.deepEqual(suggestionForSet(previous, 3), previous[1])
  assert.equal(suggestionForSet([], 0), null)
})

test("el cronómetro conserva segundos al reanudar y supera las cinco horas", () => {
  assert.equal(elapsedSeconds(5000, 4999), 0)
  assert.equal(elapsedSeconds(5000, 65999), 60)
  assert.equal(formatDuration(0), "00:00")
  assert.equal(formatDuration(3599), "59:59")
  assert.equal(formatDuration(3600), "01:00:00")
  assert.equal(formatDuration(elapsedSeconds(0, 21601000)), "06:00:01")
})

test("el historial distingue sesiones antiguas, abiertas y breves", () => {
  assert.equal(historyDuration({ duracion_segundos: null, duracion_minutos: 45 }), "45 min")
  assert.equal(historyDuration({ duracion_segundos: null, duracion_minutos: null }), null)
  assert.equal(historyDuration({ duracion_segundos: 8, duracion_minutos: 1 }), "00:08")
})

test("guarda el tiempo antes y después de la migración de segundos", () => {
  assert.deepEqual(durationFields(8, {}), { duracion_minutos: 1 })
  assert.deepEqual(durationFields(21601, {}), { duracion_minutos: 300 })
  assert.deepEqual(durationFields(21601, { duracion_segundos: null }), {
    duracion_minutos: 360, duracion_segundos: 21601,
  })
  assert.equal(historyDuration({ duracion_minutos: 45 }), "45 min")
})

test("accepts the cardio options", () => {
  assert.equal(isCardioOption("Caminadora"), true)
  assert.equal(isCardioOption("Natación"), false)
})
