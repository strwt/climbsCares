"use client"

import { useApp } from "@/lib/app-context"
import { useRouter } from "next/navigation"
import { useEffect, useMemo } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { EventCard } from "@/components/event-card"
import { EVENT_CATEGORIES } from "@/lib/types"
import Link from "next/link"
import {
  Calendar,
  Plus,
  Heart,
  CheckCircle,
  Clock,
  TreePine,
  Flame,
  Users,
  Megaphone,
  ArrowRight,
  Briefcase,
  ShieldCheck,
  ShieldAlert,
} from "lucide-react"

const CATEGORY_ICONS: Record<string, typeof TreePine> = {
  "tree-planting": TreePine,
  "fire-response": Flame,
  "volunteer-kusgan": Users,
  outreach: Megaphone,
}

const CATEGORY_COLORS: Record<string, string> = {
  "tree-planting": "bg-emerald-100 text-emerald-700",
  "fire-response": "bg-red-100 text-red-700",
  "volunteer-kusgan": "bg-blue-100 text-blue-700",
  outreach: "bg-amber-100 text-amber-700",
}

export default function UserDashboard() {
  const { currentUser, events, donations } = useApp()
  const router = useRouter()

  useEffect(() => {
    if (!currentUser) {
      router.replace("/login")
    } else if (currentUser.role === "admin") {
      router.replace("/admin")
    }
  }, [currentUser, router])

  const myEvents = useMemo(() => {
    if (!currentUser) return []
    return events
      .filter((e) => e.creatorId === currentUser.id && !e.archived)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  }, [events, currentUser])

  const approvedEvents = useMemo(() => myEvents.filter((e) => e.approved), [myEvents])
  const pendingEvents = useMemo(() => myEvents.filter((e) => !e.approved), [myEvents])

  const upcomingApprovedEvents = useMemo(() => {
    return events
      .filter((e) => !e.archived && e.approved && new Date(e.date) >= new Date())
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .slice(0, 3)
  }, [events])

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {}
    for (const cat of EVENT_CATEGORIES) {
      counts[cat.value] = myEvents.filter((e) => e.category === cat.value).length
    }
    return counts
  }, [myEvents])

  if (!currentUser || currentUser.role === "admin") return null

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      {/* Welcome Header */}
      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1
            className="text-2xl font-bold text-foreground md:text-3xl"
            style={{ fontFamily: "var(--font-heading)" }}
          >
            {"Welcome back, "}
            {currentUser.name.split(" ")[0]}
          </h1>
          <p className="text-sm text-muted-foreground">
            {"Here's an overview of your community service activity."}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {currentUser.verified ? (
            <Badge variant="secondary" className="gap-1 border-0 bg-success/10 text-success">
              <ShieldCheck className="h-3.5 w-3.5" />
              Verified Account
            </Badge>
          ) : (
            <Badge variant="secondary" className="gap-1 border-0 bg-warning/10 text-warning-foreground">
              <ShieldAlert className="h-3.5 w-3.5" />
              Pending Verification
            </Badge>
          )}
        </div>
      </div>

      {/* Stats Cards */}
      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={Calendar}
          label="My Events"
          value={myEvents.length}
          description="Events you created"
        />
        <StatCard
          icon={CheckCircle}
          label="Approved"
          value={approvedEvents.length}
          description="Visible to everyone"
        />
        <StatCard
          icon={Clock}
          label="Pending"
          value={pendingEvents.length}
          description="Awaiting admin approval"
        />
        <StatCard
          icon={Heart}
          label="Total Donations"
          value={donations.filter((d) => !d.archived).length}
          description="Community contributions"
        />
      </div>

      {/* Quick Actions + Category Breakdown */}
      <div className="mb-8 grid gap-6 lg:grid-cols-3">
        {/* Quick Actions */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="text-base">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            <Link href="/events/create">
              <Button className="w-full justify-start gap-2" variant="default">
                <Plus className="h-4 w-4" />
                Create New Event
              </Button>
            </Link>
            <Link href="/events">
              <Button className="w-full justify-start gap-2" variant="outline">
                <Calendar className="h-4 w-4" />
                Browse All Events
              </Button>
            </Link>
            <Link href="/donations">
              <Button className="w-full justify-start gap-2" variant="outline">
                <Heart className="h-4 w-4" />
                Make a Donation
              </Button>
            </Link>
            <Link href="/services">
              <Button className="w-full justify-start gap-2" variant="outline">
                <Briefcase className="h-4 w-4" />
                View Services
              </Button>
            </Link>
          </CardContent>
        </Card>

        {/* Category Breakdown */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Your Events by Category</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 sm:grid-cols-2">
              {EVENT_CATEGORIES.map((cat) => {
                const Icon = CATEGORY_ICONS[cat.value] || Calendar
                const colorClass = CATEGORY_COLORS[cat.value] || "bg-muted text-muted-foreground"
                return (
                  <div
                    key={cat.value}
                    className="flex items-center gap-3 rounded-lg border border-border p-3"
                  >
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${colorClass}`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-foreground">{cat.label}</p>
                      <p className="text-xs text-muted-foreground">
                        {categoryCounts[cat.value]} {categoryCounts[cat.value] === 1 ? "event" : "events"}
                      </p>
                    </div>
                    <span className="text-lg font-bold text-foreground">
                      {categoryCounts[cat.value]}
                    </span>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Pending Events */}
      {pendingEvents.length > 0 && (
        <div className="mb-8">
          <div className="mb-4 flex items-center justify-between">
            <h2
              className="text-lg font-semibold text-foreground"
              style={{ fontFamily: "var(--font-heading)" }}
            >
              Pending Approval
            </h2>
            <Badge variant="secondary" className="bg-warning/10 text-warning-foreground border-0">
              {pendingEvents.length} pending
            </Badge>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {pendingEvents.map((event) => (
              <EventCard
                key={event.id}
                event={event}
                showEdit={true}
                currentUserId={currentUser.id}
              />
            ))}
          </div>
        </div>
      )}

      {/* My Recent Events */}
      <div className="mb-8">
        <div className="mb-4 flex items-center justify-between">
          <h2
            className="text-lg font-semibold text-foreground"
            style={{ fontFamily: "var(--font-heading)" }}
          >
            My Recent Events
          </h2>
          <Link href="/events">
            <Button variant="ghost" size="sm" className="gap-1 text-primary">
              View All
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>
        {myEvents.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12 text-center">
              <Calendar className="mb-3 h-10 w-10 text-muted-foreground/50" />
              <h3 className="mb-1 text-base font-medium text-foreground">No events yet</h3>
              <p className="mb-4 text-sm text-muted-foreground">
                Start making a difference by creating your first event.
              </p>
              <Link href="/events/create">
                <Button className="gap-2">
                  <Plus className="h-4 w-4" />
                  Create Event
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {approvedEvents.slice(0, 3).map((event) => (
              <EventCard
                key={event.id}
                event={event}
                showEdit={true}
                currentUserId={currentUser.id}
              />
            ))}
          </div>
        )}
      </div>

      {/* Upcoming Community Events */}
      {upcomingApprovedEvents.length > 0 && (
        <div>
          <div className="mb-4 flex items-center justify-between">
            <h2
              className="text-lg font-semibold text-foreground"
              style={{ fontFamily: "var(--font-heading)" }}
            >
              Upcoming Community Events
            </h2>
            <Link href="/events">
              <Button variant="ghost" size="sm" className="gap-1 text-primary">
                See All
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {upcomingApprovedEvents.map((event) => (
              <EventCard
                key={event.id}
                event={event}
                showEdit={true}
                currentUserId={currentUser.id}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function StatCard({
  icon: Icon,
  label,
  value,
  description,
}: {
  icon: typeof Calendar
  label: string
  value: number
  description: string
}) {
  return (
    <Card>
      <CardContent className="flex items-center gap-4 p-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
          <Icon className="h-5 w-5 text-primary" />
        </div>
        <div>
          <p className="text-xs text-muted-foreground">{label}</p>
          <p className="text-lg font-bold text-foreground">{value}</p>
          <p className="text-xs text-muted-foreground">{description}</p>
        </div>
      </CardContent>
    </Card>
  )
}
