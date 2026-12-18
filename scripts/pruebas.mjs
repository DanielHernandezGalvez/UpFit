import { execSync, spawn } from "node:child_process"
import { createClient } from "@supabase/supabase-js"

const cli = "npx --yes supabase@2.122.1"
const exclude = "realtime,storage-api,imgproxy,mailpit,postgres-meta,studio,edge-runtime,logflare,vector,supavisor"
const url = "http://127.0.0.1:54321"
const site = "http://127.0.0.1:3100"
const credentials = { email: "demo@upfit.test", password: "DemoUpFit2026!" }

function status() {
  return JSON.parse(execSync(cli + " status -o json", { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }))
}

let local
try {
  local = status()
} catch {
  console.log("Iniciando Supabase local. Docker Desktop debe estar abierto.")
  execSync(cli + " start -x " + exclude, { stdio: ["ignore", "ignore", "inherit"] })
  local = status()
}
const key = local.PUBLISHABLE_KEY || local.ANON_KEY
if (local.API_URL !== url || !key) throw Error("No se encontró la API de pruebas en " + url)
const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } })
let auth = await db.auth.signInWithPassword(credentials)
if (auth.error?.code === "invalid_credentials") {
  auth = await db.auth.signUp({ ...credentials, options: { data: { nombre: "Alex" } } })
}
if (auth.error || !auth.data.session) throw auth.error || Error("No hay sesión de prueba")
const user_id = auth.data.user.id
const existing = await db.from("routines").select("id").limit(1).throwOnError()
if (!existing.data.length) {
  const exercises = []
  for (const [nombre, grupo_muscular] of [
    ["Press de banca con barra", "Pecho"],
    ["Press inclinado con mancuernas", "Pecho"],
    ["Extensión de tríceps por encima de la cabeza con cuerda", "Tríceps"],
    ["Fondos en paralelas", "Tríceps"],
  ]) {
    const found = await db.from("exercises").select("id").eq("nombre", nombre).maybeSingle().throwOnError()
    const row = found.data || (await db.from("exercises").insert({ user_id, nombre, grupo_muscular }).select("id").single().throwOnError()).data
    exercises.push(row.id)
  }
  const { data: routine } = await db.from("routines").insert({ user_id, nombre: "Pecho y tríceps" }).select("id").single().throwOnError()
  const plan = exercises.slice(0, 3).map((exercise_id, i) => ({ exercise_id, orden: i + 1, series_objetivo: 3 }))
  await db.from("routine_exercises").insert(plan.map(x => ({ ...x, routine_id: routine.id }))).throwOnError()
  const { data: session } = await db.from("workout_sessions").insert({
    user_id, routine_id: routine.id, fecha: new Date().toLocaleDateString("sv-SE")
  }).select("id").single().throwOnError()
  await db.from("session_exercises").insert(plan.map(x => ({ ...x, session_id: session.id }))).throwOnError()
  await db.from("session_sets").insert({ session_id: session.id, exercise_id: exercises[0], numero_serie: 1, peso: 42.5, repeticiones: 10 }).throwOnError()
}

console.log("UpFit · Pruebas locales · " + site)
const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "dev", "-H", "127.0.0.1", "-p", "3100"], {
  stdio: "inherit",
  env: {
    ...process.env,
    NEXT_PUBLIC_SUPABASE_URL: url,
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: key,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: local.ANON_KEY || key,
    NEXT_PUBLIC_SITE_URL: site,
    UPFIT_LOCAL: "1",
    UPFIT_DEMO_EMAIL: credentials.email,
    UPFIT_DEMO_PASSWORD: credentials.password,
  }
})
server.on("exit", code => process.exitCode = code ?? 1)
