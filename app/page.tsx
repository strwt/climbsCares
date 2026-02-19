"use client"

import { useApp } from "@/lib/app-context"
import { useRouter } from "next/navigation"
import { useEffect } from "react"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { TreePine, Flame, Users, Heart, ArrowRight, Shield } from "lucide-react"

const FEATURES = [
  {
    icon: TreePine,
    title: "Tree Planting",
    description: "Restoring our environment one tree at a time through reforestation initiatives.",
    color: "bg-emerald-100 text-emerald-600",
  },
  {
    icon: Flame,
    title: "Fire Response",
    description: "Rapid community response and fire safety awareness programs.",
    color: "bg-red-100 text-red-600",
  },
  {
    icon: Users,
    title: "Volunteer (Kusgan)",
    description: "Empowering communities through dedicated volunteer service programs.",
    color: "bg-blue-100 text-blue-600",
  },
  {
    icon: Heart,
    title: "Outreach",
    description: "Extending care and support to underprivileged communities.",
    color: "bg-amber-100 text-amber-600",
  },
]

export default function LandingPage() {
  const { currentUser } = useApp()
  const router = useRouter()

  useEffect(() => {
    if (currentUser) {
      router.replace(currentUser.role === "admin" ? "/admin" : "/dashboard")
    }
  }, [currentUser, router])

  if (currentUser) return null

  return (
    <div className="flex flex-col">
      <section className="relative overflow-hidden bg-gradient-to-b from-primary/5 via-background to-background px-4 py-20 md:py-32">
        <div className="absolute inset-0 -z-10 opacity-30">
          <div className="absolute left-1/4 top-1/4 h-64 w-64 rounded-full bg-primary/10 blur-3xl" />
          <div className="absolute right-1/4 bottom-1/4 h-64 w-64 rounded-full bg-accent/10 blur-3xl" />
        </div>
        <div className="mx-auto flex max-w-4xl flex-col items-center text-center">
          <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary">
            <TreePine className="h-8 w-8 text-primary-foreground" />
          </div>
          <h1 className="mb-4 text-4xl font-bold tracking-tight text-foreground md:text-6xl text-balance" style={{ fontFamily: "var(--font-heading)" }}>
            Building Stronger Communities Together
          </h1>
          <p className="mb-8 max-w-2xl text-lg leading-relaxed text-muted-foreground">
            Climbs Cares is the community service hub of Climbs Life and General Insurance Cooperative.
            Create, manage, and participate in meaningful events that make a difference.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link href="/register">
              <Button size="lg" className="gap-2">
                Get Started
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/login">
              <Button variant="outline" size="lg">
                Sign In
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <section className="px-4 py-16 md:py-24">
        <div className="mx-auto max-w-6xl">
          <div className="mb-12 text-center">
            <h2 className="mb-3 text-2xl font-bold text-foreground md:text-3xl" style={{ fontFamily: "var(--font-heading)" }}>
              Our Programs
            </h2>
            <p className="text-muted-foreground">
              Making an impact through dedicated community service categories.
            </p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((feature) => (
              <div
                key={feature.title}
                className="group flex flex-col items-center rounded-xl border border-border bg-card p-6 text-center transition-all hover:shadow-lg hover:shadow-primary/5"
              >
                <div className={`mb-4 flex h-12 w-12 items-center justify-center rounded-xl ${feature.color}`}>
                  <feature.icon className="h-6 w-6" />
                </div>
                <h3 className="mb-2 text-base font-semibold text-foreground">{feature.title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-border bg-card px-4 py-16">
        <div className="mx-auto flex max-w-4xl flex-col items-center text-center">
          <Shield className="mb-4 h-10 w-10 text-primary" />
          <h2 className="mb-3 text-2xl font-bold text-foreground" style={{ fontFamily: "var(--font-heading)" }}>
            Trusted by the Climbs Community
          </h2>
          <p className="mb-6 max-w-lg text-muted-foreground">
            Join hundreds of cooperative members in creating lasting positive impact in our communities.
          </p>
          <Link href="/register">
            <Button className="gap-2">
              Join Now <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </section>

      <footer className="border-t border-border bg-card px-4 py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 text-center md:flex-row md:text-left">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
              <TreePine className="h-4 w-4 text-primary-foreground" />
            </div>
            <span className="text-sm font-semibold text-foreground">
              Climbs <span className="text-primary">Cares</span>
            </span>
          </div>
          <p className="text-xs text-muted-foreground">
            Climbs Life and General Insurance Cooperative - Community Service Department
          </p>
        </div>
      </footer>
    </div>
  )
}
