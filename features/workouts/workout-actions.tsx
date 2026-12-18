"use client"

import { createContext, useContext } from "react"
import { addSet, updateSet, finishWorkout, addCardio } from "./actions"

export const WorkoutActions = createContext({
  addSet, updateSet, addCardio,
  finishWorkout: finishWorkout as (data: FormData) => Promise<void>,
})

export function useWorkoutActions() {
  return useContext(WorkoutActions)
}
