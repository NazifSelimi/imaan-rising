import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ArrowRight, Play, Star } from "lucide-react"

export function HeroSection() {
  return (
    <section className="relative overflow-hidden px-6 py-24 sm:py-32 lg:px-8">
      {/* Background decorative elements */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-0 -translate-x-1/2 h-[600px] w-[600px] rounded-full bg-primary/5 blur-3xl" />
        <div className="absolute right-0 top-1/4 h-[400px] w-[400px] rounded-full bg-accent/10 blur-3xl" />
      </div>

      <div className="mx-auto max-w-7xl">
        <div className="mx-auto max-w-3xl text-center">
          {/* Badge */}
          <Badge variant="secondary" className="mb-6 gap-2 px-4 py-2">
            <Star className="h-3.5 w-3.5 fill-accent text-accent" />
            <span>Trusted by 50,000+ Muslims worldwide</span>
          </Badge>

          {/* Main headline */}
          <h1 className="text-balance text-4xl font-bold tracking-tight text-foreground sm:text-6xl lg:text-7xl">
            Strengthen Your <span className="text-primary">Faith</span> Daily
          </h1>

          {/* Arabic calligraphy */}
          <p className="mt-4 text-2xl text-accent sm:text-3xl" dir="rtl" style={{ fontFamily: 'var(--font-arabic)' }}>
            بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ
          </p>

          {/* Subheadline */}
          <p className="mt-6 text-pretty text-lg leading-8 text-muted-foreground sm:text-xl">
            Your complete companion for spiritual growth. Track prayers, read Quran with progress tracking, find Qibla direction, and explore authentic Hadith.
          </p>

          {/* CTA buttons */}
          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Button size="lg" className="gap-2 px-8">
              Download Free
              <ArrowRight className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="lg" className="gap-2 px-8">
              <Play className="h-4 w-4" />
              Watch Demo
            </Button>
          </div>

          {/* App store badges */}
          <div className="mt-8 flex items-center justify-center gap-4">
            <AppStoreBadge />
            <PlayStoreBadge />
          </div>
        </div>

        {/* App preview mockup */}
        <div className="mt-16 flex justify-center">
          <div className="relative">
            {/* Phone mockup */}
            <div className="relative mx-auto w-[280px] sm:w-[320px]">
              <div className="overflow-hidden rounded-[3rem] border-8 border-foreground/10 bg-card shadow-2xl">
                <div className="aspect-[9/19] bg-gradient-to-b from-primary/10 to-accent/10 p-4">
                  {/* Mock app content */}
                  <div className="space-y-4">
                    {/* Header */}
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs text-muted-foreground">Next Prayer</p>
                        <p className="text-lg font-semibold text-foreground">Dhuhr</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-muted-foreground">Time Left</p>
                        <p className="text-lg font-semibold text-primary">2:34:15</p>
                      </div>
                    </div>

                    {/* Prayer times card */}
                    <div className="rounded-2xl bg-card/80 p-4 shadow-sm backdrop-blur">
                      <h3 className="mb-3 text-sm font-medium text-foreground">Today&apos;s Prayers</h3>
                      <div className="space-y-2">
                        {[
                          { name: "Fajr", time: "5:23 AM", done: true },
                          { name: "Dhuhr", time: "12:45 PM", done: false },
                          { name: "Asr", time: "4:15 PM", done: false },
                          { name: "Maghrib", time: "6:48 PM", done: false },
                          { name: "Isha", time: "8:15 PM", done: false },
                        ].map((prayer) => (
                          <div key={prayer.name} className="flex items-center justify-between text-sm">
                            <span className={prayer.done ? "text-muted-foreground line-through" : "text-foreground"}>
                              {prayer.name}
                            </span>
                            <span className={prayer.done ? "text-primary" : "text-muted-foreground"}>
                              {prayer.time}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Quran progress card */}
                    <div className="rounded-2xl bg-card/80 p-4 shadow-sm backdrop-blur">
                      <h3 className="mb-2 text-sm font-medium text-foreground">Quran Progress</h3>
                      <div className="mb-2 h-2 overflow-hidden rounded-full bg-secondary">
                        <div className="h-full w-[35%] rounded-full bg-primary" />
                      </div>
                      <p className="text-xs text-muted-foreground">35% Complete - 2,183 Hasanat earned</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Floating elements */}
            <div className="absolute -left-8 top-1/4 hidden rounded-xl bg-card p-3 shadow-lg sm:block">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10">
                  <CompassIcon className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <p className="text-xs font-medium text-foreground">Qibla</p>
                  <p className="text-xs text-muted-foreground">245° NE</p>
                </div>
              </div>
            </div>

            <div className="absolute -right-8 top-1/2 hidden rounded-xl bg-card p-3 shadow-lg sm:block">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-accent/20">
                  <BookIcon className="h-4 w-4 text-accent" />
                </div>
                <div>
                  <p className="text-xs font-medium text-foreground">Hadith of Day</p>
                  <p className="text-xs text-muted-foreground">Sahih Bukhari</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function AppStoreBadge() {
  return (
    <button className="flex h-12 items-center gap-2 rounded-lg bg-foreground px-4 text-background transition-opacity hover:opacity-90">
      <svg className="h-6 w-6" viewBox="0 0 24 24" fill="currentColor">
        <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z" />
      </svg>
      <div className="text-left">
        <p className="text-[10px] leading-none">Download on the</p>
        <p className="text-sm font-semibold leading-tight">App Store</p>
      </div>
    </button>
  )
}

function PlayStoreBadge() {
  return (
    <button className="flex h-12 items-center gap-2 rounded-lg bg-foreground px-4 text-background transition-opacity hover:opacity-90">
      <svg className="h-6 w-6" viewBox="0 0 24 24" fill="currentColor">
        <path d="M3,20.5V3.5C3,2.91 3.34,2.39 3.84,2.15L13.69,12L3.84,21.85C3.34,21.6 3,21.09 3,20.5M16.81,15.12L6.05,21.34L14.54,12.85L16.81,15.12M20.16,10.81C20.5,11.08 20.75,11.5 20.75,12C20.75,12.5 20.53,12.9 20.18,13.18L17.89,14.5L15.39,12L17.89,9.5L20.16,10.81M6.05,2.66L16.81,8.88L14.54,11.15L6.05,2.66Z" />
      </svg>
      <div className="text-left">
        <p className="text-[10px] leading-none">GET IT ON</p>
        <p className="text-sm font-semibold leading-tight">Google Play</p>
      </div>
    </button>
  )
}

function CompassIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="10" />
      <polygon points="16.24,7.76 14.12,14.12 7.76,16.24 9.88,9.88" fill="currentColor" />
    </svg>
  )
}

function BookIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
    </svg>
  )
}
