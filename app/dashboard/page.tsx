"use client"

import { useApp } from "@/lib/app-context"
import { useRouter } from "next/navigation"
import { useEffect, useMemo } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { EventCard } from "@/components/event-card"
import { EVENT_CATEGORIES } from "@/lib/types"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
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
  EyeOff,
  User,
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
  const { currentUser, accomplishments, donations } = useApp()
  const router = useRouter()

  useEffect(() => {
    if (!currentUser) {
      router.replace("/login")
    } else if (currentUser.role === "admin") {
      router.replace("/admin")
    }
  }, [currentUser, router])

  // Check if user is declined (view-only mode)
  const isDeclined = currentUser?.status === "declined"
  const isPending = currentUser?.status === "pending"
  const isApproved = currentUser?.verified && currentUser?.status === "approved"

  const myAccomplishments = useMemo(() => {
    if (!currentUser) return []
    return accomplishments
      .filter((a) => a.creatorId === currentUser.id && !a.archived)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  }, [accomplishments, currentUser])

  const approvedAccomplishments = useMemo(() => myAccomplishments.filter((a) => a.approved), [myAccomplishments])
  const pendingAccomplishments = useMemo(() => myAccomplishments.filter((a) => !a.approved), [myAccomplishments])

  const upcomingApprovedAccomplishments = useMemo(() => {
    return accomplishments
      .filter((a) => !a.archived && a.approved && new Date(a.date) >= new Date())
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .slice(0, 3)
  }, [accomplishments])

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {}
    for (const cat of EVENT_CATEGORIES) {
      counts[cat.value] = myAccomplishments.filter((a) => a.category === cat.value).length
    }
    return counts
  }, [myAccomplishments])

  if (!currentUser || currentUser.role === "admin") return null

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      {/* Welcome Header and Quick Actions - Side by Side */}
      <div className="mb-8 grid gap-4 lg:grid-cols-2">
        {/* Welcome Message */}
        <div className="rounded-xl border-2 border-blue-500/30 bg-gradient-to-r from-primary/10 to-accent/10 p-6">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-2xl font-bold text-foreground md:text-3xl" style={{ fontFamily: "var(--font-heading)" }}>
                Welcome back, {currentUser.name}!
              </h1>
              <p className="mt-1 text-muted-foreground">
                {isApproved ? "You have full access to create and manage accomplishments." : 
                 isPending ? "Your account is pending approval. Please wait for admin verification." :
                 "Your account has been declined. You can only view accomplishments but cannot create or edit."}
              </p>
            </div>
            {isDeclined && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className="hidden rounded-lg bg-destructive/10 p-2 text-center sm:block">
                    <EyeOff className="h-5 w-5 text-destructive" />
                    <p className="text-xs font-medium text-destructive">View Only</p>
                  </div>
                </TooltipTrigger>
                <TooltipContent>
                  <p>View Only Mode - Cannot create or edit</p>
                </TooltipContent>
              </Tooltip>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="rounded-xl border-2 border-blue-500/30 bg-blue-50 p-6">
          <h2 className="mb-4 text-lg font-semibold text-foreground" style={{ fontFamily: "var(--font-heading)" }}>
            Quick Actions
          </h2>
          <div className="flex flex-wrap gap-2">
            {!isDeclined && (
              <Link href="/accomplishments/create">
                <Button size="sm" className="gap-1.5 bg-blue-500 hover:bg-blue-600 text-white">
                  <Plus className="h-4 w-4" />
                  Create New
                </Button>
              </Link>
            )}
            <Link href="/accomplishments">
              <Button size="sm" variant="outline" className="gap-1.5 bg-yellow-100 hover:bg-yellow-200 text-yellow-800 border-yellow-300">
                <Calendar className="h-4 w-4" />
                Browse
              </Button>
            </Link>
            <Link href="/profile">
              <Button size="sm" variant="outline" className="gap-1.5 bg-red-100 hover:bg-red-200 text-red-800 border-red-300">
                <User className="h-4 w-4" />
                Profile
              </Button>
            </Link>
            <Link href="/donations">
              <Button size="sm" variant="outline" className="gap-1.5 bg-blue-100 hover:bg-blue-200 text-blue-800 border-blue-300">
                <Heart className="h-4 w-4" />
                Donate
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Status Warning Banner */}
      {isPending && (
        <Card className="mb-6 border-warning/50 bg-warning/5">
          <CardContent className="flex items-center gap-4 p-4">
            <Tooltip>
              <TooltipTrigger asChild>
                <Clock className="h-6 w-6 text-warning" />
              </TooltipTrigger>
              <TooltipContent>
                <p>Pending approval - waiting for admin review</p>
              </TooltipContent>
            </Tooltip>
            <div>
              <p className="font-medium text-warning-foreground">Account Pending Approval</p>
              <p className="text-sm text-muted-foreground">Your account is currently being reviewed. You will be notified once approved.</p>
            </div>
          </CardContent>
        </Card>
      )}

      {isDeclined && (
        <Card className="mb-6 border-destructive/50 bg-destructive/5">
          <CardContent className="flex items-center gap-4 p-4">
            <Tooltip>
              <TooltipTrigger asChild>
                <ShieldAlert className="h-6 w-6 text-destructive" />
              </TooltipTrigger>
              <TooltipContent>
                <p>Account declined - limited access</p>
              </TooltipContent>
            </Tooltip>
            <div>
              <p className="font-medium text-destructive">Account Declined</p>
              <p className="text-sm text-muted-foreground">Your account has been declined. You can still view accomplishments but cannot create or edit.</p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Stats Grid */}
      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={Calendar}
          label="My Accomplishments"
          value={myAccomplishments.length}
          description="Total created"
          tooltip="All accomplishments you've created"
          href="/accomplishments"
          bgColor="bg-blue-200"
          iconBgColor="bg-blue-500"
        />
        <StatCard
          icon={CheckCircle}
          label="Approved"
          value={approvedAccomplishments.length}
          description="Live accomplishments"
          tooltip="Published and visible to everyone"
          href="/accomplishments"
          bgColor="bg-green-200"
          iconBgColor="bg-green-600"
        />
        <StatCard
          icon={Clock}
          label="Pending"
          value={pendingAccomplishments.length}
          description="Awaiting approval"
          tooltip="Waiting for admin approval"
          href="/accomplishments"
          bgColor="bg-yellow-200"
          iconBgColor="bg-yellow-500"
        />
        <StatCard
          icon={Heart}
          label="Donations"
          value={donations.length}
          description="Total received"
          tooltip="Donations you've received"
          href="/donations"
          bgColor="bg-red-200"
          iconBgColor="bg-red-500"
        />
      </div>

      {/* My Accomplishments Section */}
      <div className="mb-8">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-foreground" style={{ fontFamily: "var(--font-heading)" }}>
            My Accomplishments
          </h2>
          {!isDeclined && (
            <Link href="/accomplishments/create">
              <Button className="gap-2">
                <Plus className="h-4 w-4" />
                Create Accomplishment
              </Button>
            </Link>
          )}
        </div>

{isDeclined ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12 text-center">
              <EyeOff className="mb-3 h-10 w-10 text-muted-foreground/50" />
              <h3 className="mb-1 text-lg font-medium text-foreground">View-Only Mode</h3>
              <p className="mb-4 text-sm text-muted-foreground">
                Your account has been declined. You cannot create or edit accomplishments.
              </p>
              <Link href="/accomplishments">
                <Button variant="outline">Browse Accomplishments</Button>
              </Link>
            </CardContent>
          </Card>
        ) : myAccomplishments.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12 text-center">
              <Calendar className="mb-3 h-10 w-10 text-muted-foreground/50" />
              <h3 className="mb-1 text-lg font-medium text-foreground">No accomplishments yet</h3>
              <p className="mb-4 text-sm text-muted-foreground">
                Start making a difference by documenting your first accomplishment.
              </p>
              <Link href="/accomplishments/create">
                <Button className="gap-2">
                  <Plus className="h-4 w-4" />
                  Create Accomplishment
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {approvedAccomplishments.slice(0, 3).map((accomplishment) => (
              <EventCard
                key={accomplishment.id}
                event={accomplishment}
                showEdit={!isDeclined && !isPending}
                currentUserId={currentUser.id}
              />
            ))}
          </div>
        )}
      </div>

      {/* Upcoming Community Accomplishments */}
      {upcomingApprovedAccomplishments.length > 0 && (
        <div>
          <div className="mb-4 flex items-center justify-between">
            <h2
              className="text-lg font-semibold text-foreground"
              style={{ fontFamily: "var(--font-heading)" }}
            >
              Upcoming Community Accomplishments
            </h2>
            <Link href="/accomplishments">
              <Button variant="ghost" size="sm" className="gap-1 text-primary">
                See All
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {upcomingApprovedAccomplishments.map((accomplishment) => (
              <EventCard
                key={accomplishment.id}
                event={accomplishment}
                showEdit={false}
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
  tooltip,
  href,
  bgColor = "bg-slate-800",
  iconBgColor = "bg-primary/10",
}: {
  icon: typeof Calendar
  label: string
  value: number
  description: string
  tooltip?: string
  href?: string
  bgColor?: string
  iconBgColor?: string
}) {
  const cardContent = (
    <Card className={`${bgColor} border-2 border-black/10 shadow-lg transition-all duration-300 hover:shadow-xl hover:-translate-y-1 cursor-pointer`}>
      <CardContent className="flex items-center gap-4 p-4">
        <Tooltip>
          <TooltipTrigger asChild>
            <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${iconBgColor}`}>
              <Icon className="h-5 w-5 text-white" />
            </div>
          </TooltipTrigger>
          <TooltipContent>
            <p>{tooltip || description}</p>
          </TooltipContent>
        </Tooltip>
        <div>
          <p className="text-xs text-black/70 font-medium">{label}</p>
          <p className="text-lg font-bold text-black">{value}</p>
          <p className="text-xs text-black/60">{description}</p>
        </div>
      </CardContent>
    </Card>
  )

  if (href) {
    return (
      <Link href={href} className="no-underline">
        {cardContent}
      </Link>
    )
  }

  return cardContent
}
