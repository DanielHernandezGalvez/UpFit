export type SetValues = { peso: number; repeticiones: number }

export function parseSet(weight: string, reps: string): SetValues | null {
  if (!/^\d+([.,]\d{1,2})?$/.test(weight.trim()) || !/^\d+$/.test(reps.trim())) return null
  const peso = Number(weight.replace(",", "."))
  const repeticiones = Number(reps)
  if (peso > 9999.99 || repeticiones < 1 || repeticiones > 999) return null
  return { peso, repeticiones }
}

export function sessionTotals(items: { sets: SetValues[]; seriesObjetivo: number }[]) {
  return {
    completed: items.reduce((n, x) => n + x.sets.length, 0),
    target: items.reduce((n, x) => n + x.seriesObjetivo, 0),
    volume: Math.round(items.reduce((sum, x) =>
      x.sets.reduce((n, s) => n + s.peso * s.repeticiones, sum), 0) * 100) / 100,
  }
}
