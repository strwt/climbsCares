"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { TreePine, Flame, Users, Heart, CheckCircle } from "lucide-react"

const SERVICES = [
  {
    icon: TreePine,
    title: "Tree Planting",
    color: "bg-emerald-100 text-emerald-600",
    borderColor: "border-emerald-200",
    description: "Our reforestation and urban greening programs aim to combat climate change and restore natural habitats across the Philippines.",
    features: [
      "Mangrove restoration along coastal areas",
      "Urban tree planting in cities and communities",
      "Fruit-bearing tree distribution programs",
      "Environmental education and awareness",
    ],
  },
  {
    icon: Flame,
    title: "Fire Response",
    color: "bg-red-100 text-red-600",
    borderColor: "border-red-200",
    description: "Comprehensive fire safety programs that protect communities through prevention, training, and emergency response support.",
    features: [
      "Fire safety awareness campaigns",
      "Community fire drill coordination",
      "Fire extinguisher distribution",
      "First aid training and certification",
    ],
  },
  {
    icon: Users,
    title: "Volunteer (Kusgan)",
    color: "bg-blue-100 text-blue-600",
    borderColor: "border-blue-200",
    description: "Our signature volunteer program, Kusgan, brings together cooperative members and communities for impactful service days.",
    features: [
      "Community cleanup and beautification",
      "Infrastructure improvement projects",
      "Skills-sharing and mentorship programs",
      "Cultural preservation activities",
    ],
  },
  {
    icon: Heart,
    title: "Outreach",
    color: "bg-amber-100 text-amber-600",
    borderColor: "border-amber-200",
    description: "Direct assistance programs reaching underserved communities with essential resources, education, and support services.",
    features: [
      "School supply distribution drives",
      "Medical and dental mission support",
      "Feeding programs for communities",
      "Livelihood training and assistance",
    ],
  },
]

export default function ServicesPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-12 text-center">
        <h1 className="mb-3 text-3xl font-bold text-foreground md:text-4xl" style={{ fontFamily: "var(--font-heading)" }}>
          Our Services
        </h1>
        <p className="mx-auto max-w-2xl text-muted-foreground leading-relaxed">
          Four pillars of community service that drive our mission to build stronger, more resilient communities.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {SERVICES.map((service) => (
          <Card key={service.title} className={`overflow-hidden transition-all hover:shadow-lg hover:shadow-primary/5`}>
            <CardHeader className="pb-3">
              <div className="flex items-center gap-3">
                <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${service.color}`}>
                  <service.icon className="h-6 w-6" />
                </div>
                <div>
                  <CardTitle className="text-lg">{service.title}</CardTitle>
                </div>
              </div>
              <CardDescription className="mt-2 leading-relaxed">
                {service.description}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="flex flex-col gap-2">
                {service.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2 text-sm text-muted-foreground">
                    <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
