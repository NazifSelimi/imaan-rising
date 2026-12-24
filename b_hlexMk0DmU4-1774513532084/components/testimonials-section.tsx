import { Card, CardContent } from "@/components/ui/card"
import { Star } from "lucide-react"

export function TestimonialsSection() {
  const testimonials = [
    {
      name: "Ahmed Hassan",
      location: "London, UK",
      content: "This app has transformed my daily routine. The prayer reminders and Quran tracking keep me consistent in my ibadah. Alhamdulillah!",
      rating: 5,
      avatar: "AH",
    },
    {
      name: "Fatima Al-Rashid",
      location: "Dubai, UAE",
      content: "The Qibla compass is incredibly accurate, and I love how the app tracks my Quran reading progress. It motivates me to read more every day.",
      rating: 5,
      avatar: "FA",
    },
    {
      name: "Omar Ibrahim",
      location: "Toronto, Canada",
      content: "Finally an Islamic app that works beautifully and has accurate prayer times for my location. The hadith of the day feature is my favorite.",
      rating: 5,
      avatar: "OI",
    },
  ]

  return (
    <section id="testimonials" className="bg-secondary/30 py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        {/* Section header */}
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-wide text-primary">Testimonials</p>
          <h2 className="mt-2 text-balance text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Loved by Muslims Worldwide
          </h2>
          <p className="mt-4 text-pretty text-lg text-muted-foreground">
            See how Imaan Rising is helping our community strengthen their faith.
          </p>
        </div>

        {/* Testimonials grid */}
        <div className="mx-auto mt-16 grid max-w-5xl grid-cols-1 gap-8 md:grid-cols-3">
          {testimonials.map((testimonial) => (
            <Card key={testimonial.name} className="border-border/50 bg-card">
              <CardContent className="p-6">
                {/* Rating */}
                <div className="mb-4 flex gap-1">
                  {Array.from({ length: testimonial.rating }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-accent text-accent" />
                  ))}
                </div>

                {/* Content */}
                <p className="text-sm text-muted-foreground">&ldquo;{testimonial.content}&rdquo;</p>

                {/* Author */}
                <div className="mt-6 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                    {testimonial.avatar}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">{testimonial.name}</p>
                    <p className="text-xs text-muted-foreground">{testimonial.location}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}
