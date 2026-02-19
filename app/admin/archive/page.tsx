"use client"

import { useMemo, useEffect } from "react"
import { useApp } from "@/lib/app-context"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { EVENT_CATEGORIES, PAYMENT_METHODS } from "@/lib/types"
import { format, differenceInDays } from "date-fns"
import {
  Calendar,
  Users,
  Heart,
  RotateCcw,
  Archive,
  AlertTriangle,
  Clock,
} from "lucide-react"

function daysUntilDeletion(archivedAt?: string): number {
  if (!archivedAt) return 30
  return Math.max(0, 30 - differenceInDays(new Date(), new Date(archivedAt)))
}

export default function ArchivePage() {
  const { currentUser, users, events, donations, restoreEvent, restoreDonation, restoreUser } = useApp()
  const router = useRouter()

  useEffect(() => {
    if (!currentUser || currentUser.role !== "admin") {
      router.replace("/events")
    }
  }, [currentUser, router])

  if (!currentUser || currentUser.role !== "admin") return null

  const archivedUsers = users.filter((u) => u.archived)
  const archivedEvents = events.filter((e) => e.archived)
  const archivedDonations = donations.filter((d) => d.archived)
  const totalArchived = archivedUsers.length + archivedEvents.length + archivedDonations.length

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground md:text-3xl" style={{ fontFamily: "var(--font-heading)" }}>
          Archive
        </h1>
        <p className="text-sm text-muted-foreground">
          Archived items are automatically deleted after 30 days. Restore them before then to recover.
        </p>
      </div>

      {totalArchived === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-20 text-center">
            <Archive className="mb-3 h-10 w-10 text-muted-foreground/50" />
            <h3 className="mb-1 text-lg font-medium text-foreground">Archive is Empty</h3>
            <p className="text-sm text-muted-foreground">
              No items have been archived yet.
            </p>
          </CardContent>
        </Card>
      ) : (
        <Tabs defaultValue="events" className="w-full">
          <TabsList className="mb-4 w-full justify-start">
            <TabsTrigger value="events" className="gap-1">
              <Calendar className="h-4 w-4" />
              Events ({archivedEvents.length})
            </TabsTrigger>
            <TabsTrigger value="users" className="gap-1">
              <Users className="h-4 w-4" />
              Users ({archivedUsers.length})
            </TabsTrigger>
            <TabsTrigger value="donations" className="gap-1">
              <Heart className="h-4 w-4" />
              Donations ({archivedDonations.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="events">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Archived Events</CardTitle>
                <CardDescription>Events that have been soft-deleted.</CardDescription>
              </CardHeader>
              <CardContent>
                {archivedEvents.length === 0 ? (
                  <p className="py-8 text-center text-sm text-muted-foreground">No archived events.</p>
                ) : (
                  <div className="flex flex-col gap-3">
                    {archivedEvents.map((event) => {
                      const days = daysUntilDeletion(event.archivedAt)
                      const catLabel = EVENT_CATEGORIES.find((c) => c.value === event.category)?.label ?? event.category
                      return (
                        <div key={event.id} className="flex flex-col gap-2 rounded-lg border border-border p-4 sm:flex-row sm:items-center sm:justify-between">
                          <div className="flex flex-col gap-1">
                            <p className="font-medium text-foreground">{event.title}</p>
                            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                              <span>{catLabel}</span>
                              <span>by {event.creatorName}</span>
                              <span>{format(new Date(event.date), "MMM d, yyyy")}</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <DeletionBadge days={days} />
                            <Button variant="outline" size="sm" className="gap-1" onClick={() => restoreEvent(event.id)}>
                              <RotateCcw className="h-3.5 w-3.5" />
                              Restore
                            </Button>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="users">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Archived Users</CardTitle>
                <CardDescription>Users that have been soft-deleted.</CardDescription>
              </CardHeader>
              <CardContent>
                {archivedUsers.length === 0 ? (
                  <p className="py-8 text-center text-sm text-muted-foreground">No archived users.</p>
                ) : (
                  <div className="flex flex-col gap-3">
                    {archivedUsers.map((user) => {
                      const days = daysUntilDeletion(user.archivedAt)
                      return (
                        <div key={user.id} className="flex flex-col gap-2 rounded-lg border border-border p-4 sm:flex-row sm:items-center sm:justify-between">
                          <div className="flex items-center gap-3">
                            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted text-sm font-bold text-muted-foreground">
                              {user.name.charAt(0)}
                            </div>
                            <div>
                              <p className="font-medium text-foreground">{user.name}</p>
                              <p className="text-xs text-muted-foreground">{user.email}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <DeletionBadge days={days} />
                            <Button variant="outline" size="sm" className="gap-1" onClick={() => restoreUser(user.id)}>
                              <RotateCcw className="h-3.5 w-3.5" />
                              Restore
                            </Button>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="donations">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Archived Donations</CardTitle>
                <CardDescription>Donations that have been soft-deleted.</CardDescription>
              </CardHeader>
              <CardContent>
                {archivedDonations.length === 0 ? (
                  <p className="py-8 text-center text-sm text-muted-foreground">No archived donations.</p>
                ) : (
                  <div className="flex flex-col gap-3">
                    {archivedDonations.map((donation) => {
                      const days = daysUntilDeletion(donation.archivedAt)
                      const methodLabel = PAYMENT_METHODS.find((m) => m.value === donation.paymentMethod)?.label ?? donation.paymentMethod
                      return (
                        <div key={donation.id} className="flex flex-col gap-2 rounded-lg border border-border p-4 sm:flex-row sm:items-center sm:justify-between">
                          <div className="flex flex-col gap-1">
                            <p className="font-medium text-foreground">
                              {donation.name} - PHP {donation.amount.toLocaleString()}
                            </p>
                            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                              <span>{donation.email}</span>
                              <span>{methodLabel}</span>
                              <span>{format(new Date(donation.createdAt), "MMM d, yyyy")}</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <DeletionBadge days={days} />
                            <Button variant="outline" size="sm" className="gap-1" onClick={() => restoreDonation(donation.id)}>
                              <RotateCcw className="h-3.5 w-3.5" />
                              Restore
                            </Button>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      )}
    </div>
  )
}

function DeletionBadge({ days }: { days: number }) {
  const urgent = days <= 7
  return (
    <Badge
      variant="secondary"
      className={`gap-1 ${urgent ? "bg-destructive/10 text-destructive" : "bg-warning/10 text-warning-foreground"} border-0`}
    >
      {urgent ? <AlertTriangle className="h-3 w-3" /> : <Clock className="h-3 w-3" />}
      {days}d left
    </Badge>
  )
}
