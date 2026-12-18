// A preview must never fall back to Supabase credentials inherited from production.
const preview = process.env.VERCEL_ENV === "preview" ||
  process.env.VERCEL_GIT_COMMIT_REF === "codex/pruebas"
const url = process.env.UPFIT_PREVIEW_SUPABASE_URL
const key = process.env.UPFIT_PREVIEW_SUPABASE_KEY
const demo = preview && !(url && key)
if (preview && !demo && new URL(url).origin === new URL(process.env.NEXT_PUBLIC_SUPABASE_URL || "https://unset.invalid").origin) {
  throw new Error("La vista previa requiere una base distinta a la configurada por defecto.")
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  agentRules: false,
  env: {
    NEXT_PUBLIC_UPFIT_DEMO: demo ? "1" : "0",
    NEXT_PUBLIC_UPFIT_PREVIEW: preview ? "1" : "0",
    ...(preview ? {
      NEXT_PUBLIC_SUPABASE_URL: demo ? "https://preview.invalid" : url,
      NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: demo ? "disabled" : key,
      NEXT_PUBLIC_SUPABASE_ANON_KEY: demo ? "disabled" : key,
      NEXT_PUBLIC_SITE_URL: process.env.VERCEL_BRANCH_URL ? "https://" + process.env.VERCEL_BRANCH_URL : "",
    } : {}),
  },
}

export default nextConfig
