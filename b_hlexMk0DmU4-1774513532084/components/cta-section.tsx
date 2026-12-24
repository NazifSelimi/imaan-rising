import { Button } from "@/components/ui/button"
import { ArrowRight, CheckCircle2 } from "lucide-react"

export function CTASection() {
  const benefits = [
    "100% Free to use",
    "No ads or distractions",
    "Works offline",
    "Privacy focused",
  ]

  return (
    <section id="download" className="py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-primary px-6 py-16 sm:px-16 sm:py-24">
          {/* Background pattern */}
          <div className="absolute inset-0 opacity-10">
            <svg className="h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
              <pattern id="pattern" patternUnits="userSpaceOnUse" width="20" height="20">
                <circle cx="10" cy="10" r="1" fill="currentColor" />
              </pattern>
              <rect width="100%" height="100%" fill="url(#pattern)" />
            </svg>
          </div>

          <div className="relative mx-auto max-w-2xl text-center">
            {/* Arabic text */}
            <p className="text-xl text-primary-foreground/80" dir="rtl" style={{ fontFamily: 'var(--font-arabic)' }}>
              وَمَن يَتَّقِ اللَّهَ يَجْعَل لَّهُ مَخْرَجًا
            </p>
            <p className="mt-1 text-sm text-primary-foreground/60">
              &ldquo;And whoever fears Allah, He will make for him a way out.&rdquo; - Quran 65:2
            </p>

            <h2 className="mt-8 text-balance text-3xl font-bold tracking-tight text-primary-foreground sm:text-4xl">
              Start Your Spiritual Journey Today
            </h2>
            <p className="mt-4 text-pretty text-lg text-primary-foreground/80">
              Join thousands of Muslims who are strengthening their faith with Imaan Rising.
            </p>

            {/* Benefits */}
            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              {benefits.map((benefit) => (
                <div key={benefit} className="flex items-center gap-2 text-sm text-primary-foreground/90">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>{benefit}</span>
                </div>
              ))}
            </div>

            {/* CTA buttons */}
            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Button size="lg" variant="secondary" className="gap-2 px-8 text-foreground">
                Download Now
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Button size="lg" variant="outline" className="gap-2 border-primary-foreground/20 bg-transparent px-8 text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground">
                Learn More
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
