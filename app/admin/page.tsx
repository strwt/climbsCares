"use client"

import { useState, useMemo } from "react"
import { useApp } from "@/lib/app-context"
import { useRouter } from "next/navigation"
import { useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { EVENT_CATEGORIES, PAYMENT_METHODS } from "@/lib/types"
import { format } from "date-fns"
import {
  Users,
  Calendar,
  Heart,
  Search,
  CheckCircle,
  XCircle,
  Trash2,
  ShieldCheck,
  DollarSign,
  LayoutDashboard,
  Clock,
} from "lucide-react"

export default function AdminDashboard() {
  const { currentUser, users, events, donations, approveEvent, archiveEvent, archiveDonation, archiveUser, verifyUser } = useApp()
  const router = useRouter()
  const [globalSearch, setGlobalSearch] = useState("")

  useEffect(() => {
    if (!currentUser || currentUser.role !== "admin") {
      router.replace("/events")
    }
  }, [currentUser, router])

  if (!currentUser || currentUser.role !== "admin") return null

  const activeUsers = users.filter((u) => !u.archived)
  const activeEvents = events.filter((e) => !e.archived)
  const activeDonations = donations.filter((d) => !d.archived)
  const pendingEvents = activeEvents.filter((e) => !e.approved)
  const totalDonated = activeDonations.reduce((sum, d) => sum + d.amount, 0)

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground md:text-3xl" style={{ fontFamily: "var(--font-heading)" }}>
          Admin Dashboard
        </h1>
        <p className="text-sm text-muted-foreground">Manage users, events, and donations.</p>
      </div>

      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Users} label="Total Users" value={activeUsers.length} />
        <StatCard icon={Calendar} label="Total Events" value={activeEvents.length} />
        <StatCard icon={Clock} label="Pending Approval" value={pendingEvents.length} />
        <StatCard icon={DollarSign} label="Total Donated" value={`PHP ${totalDonated.toLocaleString()}`} />
      </div>

      <div className="mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search across users, events, and donations..."
            className="pl-9"
            value={globalSearch}
            onChange={(e) => setGlobalSearch(e.target.value)}
          />
        </div>
      </div>

      <Tabs defaultValue="events" className="w-full">
        <TabsList className="mb-4 w-full justify-start">
          <TabsTrigger value="events" className="gap-1">
            <Calendar className="h-4 w-4" />
            Events
          </TabsTrigger>
          <TabsTrigger value="users" className="gap-1">
            <Users className="h-4 w-4" />
            Users
          </TabsTrigger>
          <TabsTrigger value="donations" className="gap-1">
            <Heart className="h-4 w-4" />
            Donations
          </TabsTrigger>
        </TabsList>

        <TabsContent value="events">
          <EventsTable events={activeEvents} search={globalSearch} onApprove={approveEvent} onArchive={archiveEvent} />
        </TabsContent>

        <TabsContent value="users">
          <UsersTable users={activeUsers} search={globalSearch} onArchive={archiveUser} onVerify={verifyUser} />
        </TabsContent>

        <TabsContent value="donations">
          <DonationsTable donations={activeDonations} search={globalSearch} onArchive={archiveDonation} />
        </TabsContent>
      </Tabs>
    </div>
  )
}

function StatCard({ icon: Icon, label, value }: { icon: typeof Users; label: string; value: string | number }) {
  return (
    <Card>
      <CardContent className="flex items-center gap-4 p-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
          <Icon className="h-5 w-5 text-primary" />
        </div>
        <div>
          <p className="text-xs text-muted-foreground">{label}</p>
          <p className="text-lg font-bold text-foreground">{value}</p>
        </div>
      </CardContent>
    </Card>
  )
}

function EventsTable({
  events,
  search,
  onApprove,
  onArchive,
}: {
  events: typeof import("@/lib/types").AppEvent[]
  search: string
  onApprove: (id: string) => void
  onArchive: (id: string) => void
}) {
  const filtered = useMemo(() => {
    if (!search) return events
    const q = search.toLowerCase()
    return events.filter(
      (e: any) =>
        e.title.toLowerCase().includes(q) ||
        e.creatorName.toLowerCase().includes(q) ||
        e.category.toLowerCase().includes(q)
    )
  }, [events, search])

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Events Management ({filtered.length})</CardTitle>
      </CardHeader>
      <CardContent>
        {filtered.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">No events found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left">
                  <th className="pb-3 pr-4 font-medium text-muted-foreground">Title</th>
                  <th className="pb-3 pr-4 font-medium text-muted-foreground">Category</th>
                  <th className="pb-3 pr-4 font-medium text-muted-foreground">Creator</th>
                  <th className="pb-3 pr-4 font-medium text-muted-foreground">Date</th>
                  <th className="pb-3 pr-4 font-medium text-muted-foreground">Status</th>
                  <th className="pb-3 font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((event: any) => {
                  const catLabel = EVENT_CATEGORIES.find((c) => c.value === event.category)?.label ?? event.category
                  return (
                    <tr key={event.id} className="border-b border-border/50 last:border-0">
                      <td className="py-3 pr-4 font-medium text-foreground">{event.title}</td>
                      <td className="py-3 pr-4 text-muted-foreground">{catLabel}</td>
                      <td className="py-3 pr-4 text-muted-foreground">{event.creatorName}</td>
                      <td className="py-3 pr-4 text-muted-foreground">{format(new Date(event.date), "MMM d, yyyy")}</td>
                      <td className="py-3 pr-4">
                        {event.approved ? (
                          <Badge variant="secondary" className="bg-success/10 text-success border-0">Approved</Badge>
                        ) : (
                          <Badge variant="secondary" className="bg-warning/10 text-warning-foreground border-0">Pending</Badge>
                        )}
                      </td>
                      <td className="py-3">
                        <div className="flex items-center gap-1">
                          {!event.approved && (
                            <Button variant="ghost" size="sm" className="h-8 gap-1 text-success" onClick={() => onApprove(event.id)}>
                              <CheckCircle className="h-3.5 w-3.5" />
                              Approve
                            </Button>
                          )}
                          <Button variant="ghost" size="sm" className="h-8 gap-1 text-destructive" onClick={() => onArchive(event.id)}>
                            <Trash2 className="h-3.5 w-3.5" />
                            Archive
                          </Button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

function UsersTable({
  users,
  search,
  onArchive,
  onVerify,
}: {
  users: any[]
  search: string
  onArchive: (id: string) => void
  onVerify: (id: string) => void
}) {
  const filtered = useMemo(() => {
    if (!search) return users
    const q = search.toLowerCase()
    return users.filter(
      (u) => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)
    )
  }, [users, search])

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">User Management ({filtered.length})</CardTitle>
      </CardHeader>
      <CardContent>
        {filtered.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">No users found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left">
                  <th className="pb-3 pr-4 font-medium text-muted-foreground">Name</th>
                  <th className="pb-3 pr-4 font-medium text-muted-foreground">Email</th>
                  <th className="pb-3 pr-4 font-medium text-muted-foreground">Role</th>
                  <th className="pb-3 pr-4 font-medium text-muted-foreground">Status</th>
                  <th className="pb-3 font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((user) => (
                  <tr key={user.id} className="border-b border-border/50 last:border-0">
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-2">
                        <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                          {user.name.charAt(0)}
                        </div>
                        <span className="font-medium text-foreground">{user.name}</span>
                      </div>
                    </td>
                    <td className="py-3 pr-4 text-muted-foreground">{user.email}</td>
                    <td className="py-3 pr-4">
                      <Badge variant="secondary" className="capitalize">{user.role}</Badge>
                    </td>
                    <td className="py-3 pr-4">
                      {user.verified ? (
                        <Badge variant="secondary" className="bg-success/10 text-success border-0">Verified</Badge>
                      ) : (
                        <Badge variant="secondary" className="bg-warning/10 text-warning-foreground border-0">Unverified</Badge>
                      )}
                    </td>
                    <td className="py-3">
                      <div className="flex items-center gap-1">
                        {!user.verified && (
                          <Button variant="ghost" size="sm" className="h-8 gap-1 text-success" onClick={() => onVerify(user.id)}>
                            <ShieldCheck className="h-3.5 w-3.5" />
                            Verify
                          </Button>
                        )}
                        {user.role !== "admin" && (
                          <Button variant="ghost" size="sm" className="h-8 gap-1 text-destructive" onClick={() => onArchive(user.id)}>
                            <Trash2 className="h-3.5 w-3.5" />
                            Archive
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

function DonationsTable({
  donations,
  search,
  onArchive,
}: {
  donations: any[]
  search: string
  onArchive: (id: string) => void
}) {
  const filtered = useMemo(() => {
    if (!search) return donations
    const q = search.toLowerCase()
    return donations.filter(
      (d) => d.name.toLowerCase().includes(q) || d.email.toLowerCase().includes(q)
    )
  }, [donations, search])

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Donation Management ({filtered.length})</CardTitle>
      </CardHeader>
      <CardContent>
        {filtered.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">No donations found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left">
                  <th className="pb-3 pr-4 font-medium text-muted-foreground">Donor</th>
                  <th className="pb-3 pr-4 font-medium text-muted-foreground">Email</th>
                  <th className="pb-3 pr-4 font-medium text-muted-foreground">Amount</th>
                  <th className="pb-3 pr-4 font-medium text-muted-foreground">Method</th>
                  <th className="pb-3 pr-4 font-medium text-muted-foreground">Date</th>
                  <th className="pb-3 font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((donation) => {
                  const methodLabel = PAYMENT_METHODS.find((m) => m.value === donation.paymentMethod)?.label ?? donation.paymentMethod
                  return (
                    <tr key={donation.id} className="border-b border-border/50 last:border-0">
                      <td className="py-3 pr-4 font-medium text-foreground">{donation.name}</td>
                      <td className="py-3 pr-4 text-muted-foreground">{donation.email}</td>
                      <td className="py-3 pr-4 font-medium text-foreground">PHP {donation.amount.toLocaleString()}</td>
                      <td className="py-3 pr-4 text-muted-foreground">{methodLabel}</td>
                      <td className="py-3 pr-4 text-muted-foreground">{format(new Date(donation.createdAt), "MMM d, yyyy")}</td>
                      <td className="py-3">
                        <Button variant="ghost" size="sm" className="h-8 gap-1 text-destructive" onClick={() => onArchive(donation.id)}>
                          <Trash2 className="h-3.5 w-3.5" />
                          Archive
                        </Button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
