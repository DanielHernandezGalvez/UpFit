import assert from "node:assert/strict"
import test from "node:test"
import { parseSet, sessionTotals } from "../../packages/core/training.ts"

test("permite decimales locales y rechaza valores ambiguos", () => {
  assert.deepEqual(parseSet("42,25", "12"), { peso: 42.25, repeticiones: 12 })
  assert.ok(parseSet("0", "1"))
  assert.ok(parseSet("9999.99", "999"))
  for (const w of ["", "-1", "1.234", "10000", "1e2"]) assert.equal(parseSet(w, "1"), null)
  for (const r of ["", "0", "1.5", "1000"]) assert.equal(parseSet("10", r), null)
})

test("el resumen incluye series adicionales y ejercicios pendientes", () => {
  const set = { peso: 12.5, repeticiones: 5 }
  assert.deepEqual(sessionTotals([{ sets: [set, set], seriesObjetivo: 1 }, { sets: [], seriesObjetivo: 3 }]),
    { completed: 2, target: 4, volume: 125 })
})
