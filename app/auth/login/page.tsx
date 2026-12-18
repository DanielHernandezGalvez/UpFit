import { APP_NAME } from "@/lib/app-name"
import type { Metadata } from "next"

import { AuthHeader } from "@/features/auth/auth-header"
import { LoginForm } from "@/features/auth/login-form"

export const metadata: Metadata = {
  title: "Entrar",
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  const demo = process.env.UPFIT_LOCAL === "1" && process.env.NEXT_PUBLIC_SUPABASE_URL === "http://127.0.0.1:54321"
  const { error } = await searchParams
  const initialError =
    error === "enlace"
      ? "No pudimos abrir ese enlace. Entra con tu correo y contraseña."
      : undefined

  return (
    <>
      <AuthHeader
        title="Entrar"
        description={demo ? `Pulsa Entrar para probar ${APP_NAME} con la cuenta de ejemplo.` : "Usa el correo y la contraseña de tu cuenta."}
      />
      <LoginForm initialError={initialError} demo={demo ? { email: process.env.UPFIT_DEMO_EMAIL, password: process.env.UPFIT_DEMO_PASSWORD } : undefined} />
    </>
  )
}
