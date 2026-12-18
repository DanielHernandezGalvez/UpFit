export function getSupabaseEnv() {
  if (process.env.NEXT_PUBLIC_UPFIT_DEMO === "1") throw new Error("Supabase desactivado en la demo")
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!url || !key) {
    throw new Error("Faltan NEXT_PUBLIC_SUPABASE_URL o la publishable key.")
  }

  return { url, key }
}
