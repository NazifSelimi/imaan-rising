import { Card, CardContent } from "@/components/ui/card"
import { Clock, BookOpen, Compass, MessageSquareQuote, Bell, BarChart3 } from "lucide-react"

export function FeaturesSection() {
  const features = [
    {
      icon: Clock,
      title: "Accurate Prayer Times",
      description: "Get precise prayer times based on your location with multiple calculation methods for worldwide accuracy.",
      highlight: "Region-specific methods",
    },
    {
      icon: BookOpen,
      title: "Quran Reader",
      description: "Beautiful Quran reading experience with translations, transliteration, audio recitation, and progress tracking.",
      highlight: "Track your hasanat",
    },
    {
      icon: Compass,
      title: "Qibla Compass",
      description: "Find the accurate direction to Kaaba from anywhere in the world using your device compass.",
      highlight: "Works offline",
    },
    {
      icon: MessageSquareQuote,
      title: "Hadith Collection",
      description: "Access authentic hadith from major collections including Sahih Bukhari, Muslim, and more.",
      highlight: "Daily hadith notifications",
    },
    {
      icon: Bell,
      title: "Prayer Reminders",
      description: "Never miss a prayer with customizable notifications and adhan alerts for all five daily prayers.",
      highlight: "Custom adhan sounds",
    },
    {
      icon: BarChart3,
      title: "Progress Tracking",
      description: "Track your spiritual journey with detailed statistics for prayers completed and Quran reading.",
      highlight: "Build prayer streaks",
    },
  ]

  return (
    <section id="features" className="py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        {/* Section header */}
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-wide text-primary">Features</p>
          <h2 className="mt-2 text-balance text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Everything You Need for Your Spiritual Journey
          </h2>
          <p className="mt-4 text-pretty text-lg text-muted-foreground">
            Comprehensive tools designed to help you maintain and strengthen your connection with Allah.
          </p>
        </div>

        {/* Features grid */}
        <div className="mx-auto mt-16 grid max-w-5xl grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => (
            <Card key={feature.title} className="group relative overflow-hidden border-border/50 bg-card transition-all hover:border-primary/20 hover:shadow-lg">
              <CardContent className="p-6">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  <feature.icon className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-semibold text-foreground">{feature.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{feature.description}</p>
                <p className="mt-4 inline-block rounded-full bg-accent/20 px-3 py-1 text-xs font-medium text-accent-foreground">
                  {feature.highlight}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}
