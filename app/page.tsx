import { PreviewWorkout } from "@/features/workouts/preview-workout"
import { ActiveSession } from "@/features/workouts/active-session"
import { Brand } from "@/components/brand"
import { Suspense } from "react"
import { Check, Flame, LogOut, Trophy } from "lucide-react"

import { logout } from "@/features/auth/actions"
import { formatKg, isoDate } from "@/features/dashboard/stats"
import { getDashboard } from "@/features/dashboard/get-dashboard"
import { LandingPage } from "@/features/landing/landing-page"
import { PublicRoutinesSection } from "@/features/routines/public-routines-section"

function initials(nombre: string) {
  const parts = nombre.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return "UF"
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
}

function daysLabel(count: number) {
  return count === 1 ? "día entrenado" : "días entrenados"
}

function HomeFallback() {
  return (
    <div className="flex flex-col gap-4" aria-hidden="true">
      <div className="h-12 w-2/3 animate-pulse rounded-full bg-muted" />
      <div className="h-52 animate-pulse rounded-3xl bg-muted" />
      <div className="h-40 animate-pulse rounded-3xl bg-muted" />
    </div>
  )
}

export default function HomePage() {
  if (process.env.NEXT_PUBLIC_UPFIT_DEMO === "1") return <PreviewWorkout />
  return (
    <Suspense
      fallback={
        <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-4 pt-6 pb-[calc(7.5rem+env(safe-area-inset-bottom))] md:max-w-3xl md:pt-8 md:pb-10">
          <HomeFallback />
        </main>
      }
    >
      <HomeContent />
    </Suspense>
  )
}

async function HomeContent() {
  const dashboard = await getDashboard()

  if (!dashboard) {
    return <LandingPage />
  }

  if ("unavailable" in dashboard) {
    return (
      <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-4 pt-6 pb-[calc(7.5rem+env(safe-area-inset-bottom))] md:max-w-3xl md:pt-8 md:pb-10">
        <h1 className="text-2xl font-semibold tracking-tight">Inicio</h1>
        <p className="mt-3 text-base leading-relaxed text-muted-foreground">
          No pudimos cargar tus marcas. Recarga la página.
        </p>
      </main>
    )
  }

  const todayIso = isoDate(new Date())

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-4 pt-6 pb-[calc(7.5rem+env(safe-area-inset-bottom))] md:max-w-3xl md:pt-8 md:pb-10">
      <header className="flex items-center gap-3">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-foreground text-sm font-semibold text-background">
          {initials(dashboard.nombre)}
        </span>
        <div className="min-w-0 flex-1">
          <Brand />
          <h1 className="truncate text-2xl font-semibold tracking-tight">
            Hola, {dashboard.nombre}
          </h1>
        </div>
        <form action={logout}>
          <button
            type="submit"
            aria-label="Salir"
            className="inline-flex size-11 items-center justify-center rounded-full text-muted-foreground hover:bg-muted"
          >
            <LogOut className="size-5" />
          </button>
        </form>
      </header>
      <ActiveSession home />

      <section className="mt-6 rounded-3xl border bg-card p-4 shadow-sm">
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs font-medium tracking-[0.14em] text-muted-foreground uppercase">
            Últimos 7 días
          </p>
          {dashboard.streakActive ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-[oklch(0.95_0.04_55)] px-2.5 py-1 text-xs font-medium text-[oklch(0.42_0.12_45)]">
              <Flame className="size-3.5 fill-current" />
              Racha activa
            </span>
          ) : null}
        </div>
        <p className="mt-3 flex items-baseline gap-2">
          <span className="text-5xl font-semibold tracking-tight tabular-nums">
            {dashboard.trainingDays}
          </span>
          <span className="text-base text-muted-foreground">
            {daysLabel(dashboard.trainingDays)}
          </span>
        </p>
        <ol className="mt-5 grid grid-cols-7 gap-1">
          {dashboard.weekDays.map((day) => (
            <li key={day.iso} className="flex flex-col items-center gap-2">
              <span
                className={
                  day.iso === todayIso
                    ? "text-xs font-semibold text-foreground"
                    : "text-xs font-medium text-muted-foreground"
                }
              >
                {day.label}
              </span>
              <span
                className={
                  day.status === "trained"
                    ? "flex size-8 items-center justify-center rounded-full bg-primary text-primary-foreground"
                    : day.status === "future" || day.status === "today"
                      ? "flex size-8 items-center justify-center rounded-full border border-dashed border-foreground/15"
                      : "flex size-8 items-center justify-center text-muted-foreground"
                }
              >
                {day.status === "trained" ? (
                  <Check className="size-4" strokeWidth={3} />
                ) : day.status === "missed" ? (
                  "–"
                ) : null}
              </span>
            </li>
          ))}
        </ol>
        <p className="mt-4 text-sm text-muted-foreground">
          {dashboard.trainingDaysThisYear}{" "}
          {dashboard.trainingDaysThisYear === 1 ? "día" : "días"} en{" "}
          {dashboard.year}
        </p>
      </section>

      <section className="mt-4 rounded-3xl border bg-card p-4 shadow-sm">
        <div className="flex items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 text-lg font-semibold">
            <Trophy className="size-5 text-[oklch(0.72_0.14_85)]" />
            Mejores marcas
          </h2>
          <span className="text-sm font-medium text-muted-foreground">PRs</span>
        </div>
        {dashboard.records.length === 0 ? (
          <p className="mt-3 text-base leading-relaxed text-muted-foreground">
            Cuando registres series, aquí verás los 5 ejercicios con más peso.
          </p>
        ) : (
          <ol className="mt-4 flex flex-col gap-4">
            {dashboard.records.map((record, index) => (
              <li
                key={record.exerciseId}
                className="flex items-center justify-between gap-3"
              >
                <span className="flex min-w-0 items-center gap-3">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-sm font-semibold">
                    {index + 1}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-base font-medium">
                      {record.nombre}
                    </span>
                    {record.grupo ? (
                      <span className="block truncate text-sm text-muted-foreground">
                        {record.grupo}
                      </span>
                    ) : null}
                  </span>
                </span>
                <span className="shrink-0 text-base font-semibold">
                  {formatKg(record.peso)}
                </span>
              </li>
            ))}
          </ol>
        )}
      </section>

      <Suspense
        fallback={<div className="mt-4 h-40 animate-pulse rounded-3xl bg-muted" aria-hidden="true" />}
      >
        <PublicRoutinesSection />
      </Suspense>
    </main>
  )
}
