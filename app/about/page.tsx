"use client"

import { Card, CardContent } from "@/components/ui/card"
import { TreePine, Target, Eye, Heart, Shield, Users, Lightbulb, Handshake } from "lucide-react"

const CORE_VALUES = [
  { icon: Heart, title: "Compassion", description: "We care deeply about the communities we serve and strive to uplift every life we touch." },
  { icon: Shield, title: "Integrity", description: "We operate with transparency and honesty in all our community service endeavors." },
  { icon: Users, title: "Collaboration", description: "We believe in the power of working together to achieve greater impact." },
  { icon: Lightbulb, title: "Innovation", description: "We continuously seek creative solutions to address community needs." },
  { icon: Handshake, title: "Commitment", description: "We are dedicated to sustainable, long-term community development." },
  { icon: TreePine, title: "Stewardship", description: "We take responsibility for protecting and preserving our environment." },
]

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-12 text-center">
        <h1 className="mb-3 text-3xl font-bold text-foreground md:text-4xl" style={{ fontFamily: "var(--font-heading)" }}>
          About Climbs Cares
        </h1>
        <p className="mx-auto max-w-2xl text-muted-foreground leading-relaxed">
          The Community Service Department of Climbs Life and General Insurance Cooperative,
          dedicated to building stronger, more resilient communities across the Philippines.
        </p>
      </div>

      <div className="mb-12 grid gap-6 md:grid-cols-2">
        <Card className="relative overflow-hidden">
          <div className="absolute right-0 top-0 h-32 w-32 rounded-bl-full bg-primary/5" />
          <CardContent className="flex flex-col gap-4 p-8">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
              <Target className="h-6 w-6 text-primary" />
            </div>
            <h2 className="text-xl font-bold text-foreground" style={{ fontFamily: "var(--font-heading)" }}>
              Our Mission
            </h2>
            <p className="leading-relaxed text-muted-foreground">
              To mobilize Climbs cooperative members and community partners in creating meaningful,
              sustainable impact through organized community service programs, environmental initiatives,
              disaster response, and outreach activities.
            </p>
          </CardContent>
        </Card>

        <Card className="relative overflow-hidden">
          <div className="absolute right-0 top-0 h-32 w-32 rounded-bl-full bg-accent/5" />
          <CardContent className="flex flex-col gap-4 p-8">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent/10">
              <Eye className="h-6 w-6 text-accent" />
            </div>
            <h2 className="text-xl font-bold text-foreground" style={{ fontFamily: "var(--font-heading)" }}>
              Our Vision
            </h2>
            <p className="leading-relaxed text-muted-foreground">
              A thriving cooperative community where every member is empowered to create positive change,
              fostering a culture of service, environmental stewardship, and collective growth that extends
              beyond the cooperative to benefit society as a whole.
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="mb-12">
        <Card>
          <CardContent className="p-8">
            <div className="mb-6 text-center">
              <h2 className="mb-2 text-xl font-bold text-foreground" style={{ fontFamily: "var(--font-heading)" }}>
                Our Purpose
              </h2>
              <p className="mx-auto max-w-3xl leading-relaxed text-muted-foreground">
                Climbs Cares was established to channel the cooperative spirit of Climbs Life and General
                Insurance Cooperative into tangible community impact. We believe that as a cooperative,
                our responsibility extends beyond financial services to actively improving the quality of
                life in the communities we serve. Through organized events, volunteer programs, and
                strategic partnerships, we aim to address pressing social and environmental challenges
                while fostering a culture of giving back among our members.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div>
        <h2 className="mb-6 text-center text-xl font-bold text-foreground" style={{ fontFamily: "var(--font-heading)" }}>
          Core Values
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CORE_VALUES.map((value) => (
            <Card key={value.title} className="transition-all hover:shadow-lg hover:shadow-primary/5">
              <CardContent className="flex items-start gap-4 p-6">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                  <value.icon className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h3 className="mb-1 text-sm font-semibold text-foreground">{value.title}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">{value.description}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}
