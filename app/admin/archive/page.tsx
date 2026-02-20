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
  Hourglass,
} from "lucide-react"

function daysUntilDeletion(archivedAt?: string): number {
  if (!archivedAt) return 30
  return Math.max(0, 30 - differenceInDays(new Date(), new Date(archivedAt)))
}

export default function ArchivePage() {
  const { currentUser, users, events, donations, restoreEvent, restoreDonation, restoreUser, approveUser, declineUser } = useApp()
  const router = useRouter()

  useEffect(() => {
    if (!currentUser || currentUser.role !== "admin") {
      router.replace("/accomplishments")
    }
  }, [currentUser, router])

  if (!currentUser || currentUser.role !== "admin") return null

  const archivedUsers = users.filter((u) => u.archived)
  const pendingUsers = users.filter((u) => !u.archived && !u.verified && u.status === "pending")
  const declinedUsers = users.filter((u) => !u.archived && u.status === "declined")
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
          Manage archived items and waiting list for user verification.
        </p>
      </div>

      <Tabs defaultValue="waiting" className="w-full">
        <TabsList className="mb-4 w-full justify-start">
          <TabsTrigger value="waiting" className="gap-1">
            <Hourglass className="h-4 w-4" />
            Waiting List ({pendingUsers.length})
          </TabsTrigger>
          <TabsTrigger value="declined" className="gap-1">
            <Users className="h-4 w-4" />
            Declined ({declinedUsers.length})
          </TabsTrigger>
          <TabsTrigger value="archived" className="gap-1">
            <Archive className="h-4 w-4" />
            Archived ({totalArchived})
          </TabsTrigger>
        </TabsList>

        {/* Waiting List Tab - Users pending verification */}
        <TabsContent value="waiting">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Waiting List ({pendingUsers.length})</CardTitle>
              <CardDescription>Users waiting to be verified.</CardDescription>
            </CardHeader>
            <CardContent>
              {pendingUsers.length === 0 ? (
                <p className="py-8 text-center text-sm text-muted-foreground">No users waiting for verification.</p>
              ) : (
                <div className="flex flex-col gap-3">
                  {pendingUsers.map((user) => (
                    <div key={user.id} className="flex flex-col gap-2 rounded-lg border border-border p-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-2">
                          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                            {user.name.charAt(0)}
                          </div>
                          <p className="font-medium text-foreground">{user.name}</p>
                          <Badge variant="secondary" className="bg-warning/10 text-warning-foreground border-0">Pending</Badge>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                          <span>{user.email}</span>
                          <span>Joined: {format(new Date(user.createdAt), "MMM d, yyyy")}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button variant="outline" size="sm" className="gap-1 text-success border-success/20 hover:bg-success/10" onClick={() => approveUser(user.id)}>
                          <RotateCcw className="h-3.5 w-3.5" />
                          Approve
                        </Button>
                        <Button variant="outline" size="sm" className="gap-1 text-destructive border-destructive/20 hover:bg-destructive/10" onClick={() => declineUser(user.id)}>
                          Decline
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Declined Users Tab */}
        <TabsContent value="declined">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Declined Users ({declinedUsers.length})</CardTitle>
              <CardDescription>Users who have been declined. They can only view but cannot edit.</CardDescription>
            </CardHeader>
            <CardContent>
              {declinedUsers.length === 0 ? (
                <p className="py-8 text-center text-sm text-muted-foreground">No declined users.</p>
              ) : (
                <div className="flex flex-col gap-3">
                  {declinedUsers.map((user) => (
                    <div key={user.id} className="flex flex-col gap-2 rounded-lg border border-border p-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-2">
                          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-destructive/20 text-sm font-bold text-destructive">
                            {user.name.charAt(0)}
                          </div>
                          <p className="font-medium text-foreground">{user.name}</p>
                          <Badge variant="secondary" className="bg-destructive/10 text-destructive border-0">Declined</Badge>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                          <span>{user.email}</span>
                          <span>Joined: {format(new Date(user.createdAt), "MMM d, yyyy")}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button variant="outline" size="sm" className="gap-1" onClick={() => approveUser(user.id)}>
                          <RotateCcw className="h-3.5 w-3.5" />
                          Re-approve
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Archived Items Tab */}
        <TabsContent value="archived">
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
            <div className="space-y-4">
              {/* Archived Users */}
              {archivedUsers.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Archived Users ({archivedUsers.length})</CardTitle>
                    <CardDescription>Users have been soft-deleted.</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-col gap-3">
                      {archivedUsers.map((user) => {
                        const days = daysUntilDeletion(user.archivedAt)
                        return (
                          <div key={user.id} className="flex flex-col gap-2 rounded-lg border border-border p-4 sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex flex-col gap-1">
                              <div className="flex items-center gap-2">
                                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted text-sm font-bold text-muted-foreground">
                                  {user.name.charAt(0)}
                                </div>
                                <p className="font-medium text-foreground">{user.name}</p>
                              </div>
                              <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                                <span>{user.email}</span>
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
                  </CardContent>
                </Card>
              )}

              {/* Archived Accomplishments */}
              {archivedEvents.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Archived Accomplishments ({archivedEvents.length})</CardTitle>
                    <CardDescription>Accomplishments have been soft-deleted.</CardDescription>
                  </CardHeader>
                  <CardContent>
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
                                <span>{event.creatorName}</span>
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
                  </CardContent>
                </Card>
              )}

              {/* Archived Donations */}
              {archivedDonations.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Archived Donations ({archivedDonations.length})</CardTitle>
                    <CardDescription>Donations have been soft-deleted.</CardDescription>
                  </CardHeader>
                  <CardContent>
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
                  </CardContent>
                </Card>
              )}
            </div>
          )}
        </TabsContent>
      </Tabs>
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
