import { Brand } from "@/components/brand"
export function AuthHeader({
  title,
  description,
}: {
  title: string
  description: string
}) {
  return (
    <header className="mb-8 space-y-2">
      <Brand />
      <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
      <p className="text-base leading-relaxed text-muted-foreground">
        {description}
      </p>
    </header>
  )
}
