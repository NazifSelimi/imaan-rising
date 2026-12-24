export function StatsSection() {
  const stats = [
    { value: "50K+", label: "Active Users" },
    { value: "1M+", label: "Prayers Tracked" },
    { value: "500K+", label: "Quran Verses Read" },
    { value: "4.9", label: "App Store Rating" },
  ]

  return (
    <section className="border-y border-border bg-secondary/30 py-12">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label} className="text-center">
              <p className="text-3xl font-bold text-primary sm:text-4xl">{stat.value}</p>
              <p className="mt-1 text-sm text-muted-foreground">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
