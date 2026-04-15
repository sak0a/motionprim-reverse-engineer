type DemoSectionProps = {
  title: string
  description: string
  children: React.ReactNode
}

export function DemoSection({ title, description, children }: DemoSectionProps) {
  return (
    <section className="mb-16">
      <h2 className="mb-1 text-xl font-semibold">{title}</h2>
      <p className="mb-6 text-sm text-zinc-400">{description}</p>
      <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-8">
        {children}
      </div>
    </section>
  )
}
