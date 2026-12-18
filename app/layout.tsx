import { APP_NAME } from "@/lib/app-name"
import { getActiveSession } from "@/features/workouts/active-session"
import type { Metadata, Viewport } from "next"
import { Poppins } from "next/font/google"

import { AppNav } from "@/components/app-nav"
import { InstallPrompt } from "@/components/install-prompt"
import { PwaRegister } from "@/components/pwa-register"
import { accessTokenNeedsRefresh } from "@/lib/supabase/access-token"
import { createClient } from "@/lib/supabase/server"
import "./globals.css"

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "900"],
  variable: "--font-poppins",
  display: "swap",
})

export const metadata: Metadata = {
  applicationName: APP_NAME,
  title: {
    default: APP_NAME,
    template: `%s · ${APP_NAME}`,
  },
  description: "Registra tus entrenamientos y sigue tu progreso en el gym.",
  appleWebApp: {
    capable: true,
    title: APP_NAME,
    statusBarStyle: "default",
  },
  icons: {
    icon: [
      { url: "/favicon.svg?v=3", sizes: "any", type: "image/svg+xml" },
      { url: "/icon-192.png?v=3", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png?v=3", sizes: "512x512", type: "image/png" },
    ],
    apple: { url: "/apple-touch-icon.png?v=3", sizes: "180x180", type: "image/png" },
  },
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  interactiveWidget: "resizes-content",
  themeColor: "#ffffff",
  colorScheme: "light",
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  if (process.env.NEXT_PUBLIC_UPFIT_DEMO === "1") {
    return (
      <html lang="es" className={poppins.variable}>
        <body className="min-h-dvh bg-background font-sans text-foreground antialiased">
          <div className="bg-foreground px-3 py-2 text-center text-xs text-white">{APP_NAME} · Pruebas · Solo en este dispositivo</div>
          {children}
        </body>
      </html>
    )
  }
  const supabase = await createClient()
  const {
    data: { session },
  } = await supabase.auth.getSession()
  const signedIn = Boolean(
    session?.access_token &&
      !accessTokenNeedsRefresh(session.access_token, Math.floor(Date.now() / 1000)),
  )

  return (
    <html lang="es" className={poppins.variable}>
      <body className="min-h-dvh bg-background font-sans text-foreground antialiased">
        {process.env.NEXT_PUBLIC_UPFIT_PREVIEW === "1" && <div className="bg-primary text-center">{APP_NAME} · Pruebas</div>}
        {process.env.UPFIT_LOCAL === "1" && (
          <div className="bg-foreground px-3 py-1 text-center text-xs text-white">{APP_NAME} · Pruebas locales · Datos de ejemplo</div>
        )}
        {signedIn ? <AppNav activeId={(await getActiveSession())?.id} /> : null}
        {children}
        <InstallPrompt />
        <PwaRegister />
      </body>
    </html>
  )
}
