  "use client"

import { useState, useMemo } from "react"
import { useApp } from "@/lib/app-context"
import { useRouter } from "next/navigation"
import { useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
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
  DollarSign,
  Clock,
  Archive,
} from "lucide-react"
import { useToast } from "@/components/ui/use-toast"
import Link from "next/link"

export default function AdminDashboard() {
  const { currentUser, users, accomplishments, donations, approveAccomplishment, archiveAccomplishment, deleteAccomplishment, archiveDonation, archiveUser, approveUser, declineUser, approveUsers, declineUsers, archiveUsers, archiveDonations } = useApp()
  const router = useRouter()
  const { toast } = useToast()
  const [globalSearch, setGlobalSearch] = useState("")
  const [selectedUser, setSelectedUser] = useState<any>(null)
  const [selectedAccomplishmentIds, setSelectedAccomplishmentIds] = useState<string[]>([])
  const [selectedUserIds, setSelectedUserIds] = useState<string[]>([])
  const [selectedDonationIds, setSelectedDonationIds] = useState<string[]>([])

  useEffect(() => {
    if (!currentUser || currentUser.role !== "admin") {
      router.replace("/accomplishments")
    }
  }, [currentUser, router])

  if (!currentUser || currentUser.role !== "admin") return null

  const activeUsers = users.filter((u) => !u.archived)
  const activeAccomplishments = accomplishments.filter((a) => !a.archived)
  const activeDonations = donations.filter((d) => !d.archived)
  const pendingAccomplishments = activeAccomplishments.filter((a) => !a.approved)
  const totalDonated = activeDonations.reduce((sum, d) => sum + d.amount, 0)

  const handleApproveUser = (id: string) => {
    approveUser(id)
    setSelectedUser(null)
    toast({
      title: "User approved",
      description: "The user has been verified and approved successfully.",
      variant: "default",
      className: "bg-success text-white border-success",
    })
  }

  const handleDeclineUser = (id: string) => {
    declineUser(id)
    setSelectedUser(null)
    toast({
      title: "User declined",
      description: "The user's registration request has been declined.",
      variant: "destructive",
    })
  }

// Bulk action handlers for accomplishments
  const handleBulkApproveAccomplishments = () => {
    selectedAccomplishmentIds.forEach(id => approveAccomplishment(id))
    setSelectedAccomplishmentIds([])
  }

  const handleBulkArchiveAccomplishments = () => {
    selectedAccomplishmentIds.forEach(id => archiveAccomplishment(id))
    setSelectedAccomplishmentIds([])
  }

  const handleBulkDeleteAccomplishments = () => {
    selectedAccomplishmentIds.forEach(id => deleteAccomplishment(id))
    setSelectedAccomplishmentIds([])
  }

  // Bulk action handlers for users
  const handleBulkApproveUsers = () => {
    const count = selectedUserIds.length
    approveUsers(selectedUserIds)
    setSelectedUserIds([])
    toast({
      title: "Users approved",
      description: `${count} user${count > 1 ? 's have' : ' has'} been verified and approved successfully.`,
      variant: "default",
      className: "bg-success text-white border-success",
    })
  }

  const handleBulkDeclineUsers = () => {
    const count = selectedUserIds.length
    declineUsers(selectedUserIds)
    setSelectedUserIds([])
    toast({
      title: "Users declined",
      description: `${count} user${count > 1 ? 's have' : ' has'} been declined.`,
      variant: "destructive",
    })
  }

  const handleBulkArchiveUsers = () => {
    archiveUsers(selectedUserIds)
    setSelectedUserIds([])
  }

  // Bulk action handlers for donations
  const handleBulkArchiveDonations = () => {
    archiveDonations(selectedDonationIds)
    setSelectedDonationIds([])
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground md:text-3xl" style={{ fontFamily: "var(--font-heading)" }}>
          Admin Dashboard
        </h1>
        <p className="text-sm text-muted-foreground">Manage users, accomplishments, and donations.</p>
      </div>

<div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Users} label="Total Users" value={activeUsers.length} tooltip="All registered users" />
        <StatCard icon={Calendar} label="Total Accomplishments" value={activeAccomplishments.length} tooltip="All published accomplishments" />
        <StatCard icon={Clock} label="Pending Approval" value={pendingAccomplishments.length} tooltip="Accomplishments awaiting approval" />
        <StatCard icon={DollarSign} label="Total Donated" value={`PHP ${totalDonated.toLocaleString()}`} tooltip="Total amount donated" />
      </div>

      <div className="mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search across users, accomplishments, and donations..."
            className="pl-9"
            value={globalSearch}
            onChange={(e) => setGlobalSearch(e.target.value)}
          />
        </div>
      </div>

      <Tabs defaultValue="events" className="w-full">
        <TabsList className="mb-4 w-full justify-start">
          <TabsTrigger value="events" className="gap-1">
            <Tooltip>
              <TooltipTrigger asChild>
                <Calendar className="h-4 w-4" />
              </TooltipTrigger>
              <TooltipContent>
                <p>View and manage accomplishments</p>
              </TooltipContent>
            </Tooltip>
            Accomplishments
          </TabsTrigger>
          <TabsTrigger value="users" className="gap-1">
            <Tooltip>
              <TooltipTrigger asChild>
                <Users className="h-4 w-4" />
              </TooltipTrigger>
              <TooltipContent>
                <p>View and manage users</p>
              </TooltipContent>
            </Tooltip>
            Users
          </TabsTrigger>
          <TabsTrigger value="donations" className="gap-1">
            <Tooltip>
              <TooltipTrigger asChild>
                <Heart className="h-4 w-4" />
              </TooltipTrigger>
              <TooltipContent>
                <p>View and manage donations</p>
              </TooltipContent>
            </Tooltip>
            Donations
          </TabsTrigger>
        </TabsList>

<TabsContent value="events">
          <AccomplishmentsTable 
            accomplishments={activeAccomplishments} 
            search={globalSearch} 
            selectedIds={selectedAccomplishmentIds}
            onSelectAll={(ids: string[]) => setSelectedAccomplishmentIds(ids)}
            onSelect={(id: string) => setSelectedAccomplishmentIds(prev => prev.includes(id) ? prev.filter((i: string) => i !== id) : [...prev, id])}
            onApprove={approveAccomplishment} 
            onArchive={archiveAccomplishment} 
            onDelete={deleteAccomplishment}
            onBulkApprove={handleBulkApproveAccomplishments}
            onBulkArchive={handleBulkArchiveAccomplishments}
            onBulkDelete={handleBulkDeleteAccomplishments}
          />
        </TabsContent>

<TabsContent value="users">
          <UsersTable 
            users={activeUsers} 
            search={globalSearch} 
            selectedIds={selectedUserIds}
            onSelectAll={(ids: string[]) => setSelectedUserIds(ids)}
            onSelect={(id: string) => setSelectedUserIds(prev => prev.includes(id) ? prev.filter((i: string) => i !== id) : [...prev, id])}
            onArchive={archiveUser} 
            onApprove={approveUser} 
            onDecline={declineUser}
            onViewDetails={setSelectedUser}
            onBulkApprove={handleBulkApproveUsers}
            onBulkDecline={handleBulkDeclineUsers}
            onBulkArchive={handleBulkArchiveUsers}
          />
        </TabsContent>

        <TabsContent value="donations">
          <DonationsTable 
            donations={activeDonations} 
            search={globalSearch}
            selectedIds={selectedDonationIds}
            onSelectAll={(ids: string[]) => setSelectedDonationIds(ids)}
            onSelect={(id: string) => setSelectedDonationIds(prev => prev.includes(id) ? prev.filter((i: string) => i !== id) : [...prev, id])}
            onArchive={archiveDonation}
            onBulkArchive={handleBulkArchiveDonations}
          />
        </TabsContent>
      </Tabs>

      {/* User Detail Modal */}
      <Dialog open={!!selectedUser} onOpenChange={() => setSelectedUser(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>User Details</DialogTitle>
          </DialogHeader>
          {selectedUser && (
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary text-2xl font-bold text-primary-foreground">
                  {selectedUser.name.charAt(0)}
                </div>
                <div>
                  <h3 className="text-lg font-semibold">{selectedUser.name}</h3>
                  <p className="text-sm text-muted-foreground">{selectedUser.email}</p>
                </div>
              </div>
              
              <div className="grid gap-3 text-sm">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-muted-foreground">User ID:</span>
                  <span className="font-mono">{selectedUser.id}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-medium text-muted-foreground">Role:</span>
                  <Badge variant="secondary" className="capitalize">{selectedUser.role}</Badge>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-medium text-muted-foreground">Status:</span>
                  {selectedUser.status === "approved" || selectedUser.verified ? (
                    <Badge variant="secondary" className="bg-success/10 text-success border-0">Verified</Badge>
                  ) : selectedUser.status === "declined" ? (
                    <Badge variant="secondary" className="bg-destructive/10 text-destructive border-0">Declined</Badge>
                  ) : (
                    <Badge variant="secondary" className="bg-warning/10 text-warning-foreground border-0">Pending</Badge>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-medium text-muted-foreground">ID Image:</span>
                </div>
                <div className="mt-2 rounded-lg border bg-muted p-4 text-center">
                  {selectedUser.companyIdImage ? (
                    <div className="space-y-2">
                      <img 
                        src={selectedUser.companyIdImage} 
                        alt="Company ID" 
                        className="mx-auto max-h-32 rounded object-contain"
                      />
                      <p className="text-xs text-muted-foreground">Company ID on file</p>
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">No ID image uploaded</p>
                  )}
                </div>
                <div className="flex items-center gap-2 pt-2">
                  <span className="font-medium text-muted-foreground">Registered:</span>
                  <span>{format(new Date(selectedUser.createdAt), "MMMM d, yyyy")}</span>
                </div>
              </div>

              {/* Action Buttons */}
              {selectedUser.status !== "approved" && !selectedUser.verified && (
                <div className="flex gap-2 pt-4">
                  <Button 
                    className="flex-1 bg-success hover:bg-success/90" 
                    onClick={() => handleApproveUser(selectedUser.id)}
                  >
                    <CheckCircle className="mr-2 h-4 w-4" />
                    Approve
                  </Button>
                  <Button 
                    variant="destructive" 
                    className="flex-1"
                    onClick={() => handleDeclineUser(selectedUser.id)}
                  >
                    <XCircle className="mr-2 h-4 w-4" />
                    Decline
                  </Button>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

function StatCard({ icon: Icon, label, value, tooltip }: { icon: typeof Users; label: string; value: string | number; tooltip?: string }) {
  return (
    <Card>
      <CardContent className="flex items-center gap-4 p-4">
        <Tooltip>
          <TooltipTrigger asChild>
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
              <Icon className="h-5 w-5 text-primary" />
            </div>
          </TooltipTrigger>
          <TooltipContent>
            <p>{tooltip || label}</p>
          </TooltipContent>
        </Tooltip>
        <div>
          <p className="text-xs text-muted-foreground">{label}</p>
          <p className="text-lg font-bold text-foreground">{value}</p>
        </div>
      </CardContent>
    </Card>
  )
}

function AccomplishmentsTable({
  accomplishments,
  search,
  selectedIds,
  onSelectAll,
  onSelect,
  onApprove,
  onArchive,
  onDelete,
  onBulkApprove,
  onBulkArchive,
  onBulkDelete,
}: {
  accomplishments: any[]
  search: string
  selectedIds: string[]
  onSelectAll: (ids: string[]) => void
  onSelect: (id: string) => void
  onApprove: (id: string) => void
  onArchive: (id: string) => void
  onDelete: (id: string) => void
  onBulkApprove: () => void
  onBulkArchive: () => void
  onBulkDelete: () => void
}) {
  const filtered = useMemo(() => {
    if (!search) return accomplishments
    const q = search.toLowerCase()
    return accomplishments.filter(
      (a: any) =>
        a.title.toLowerCase().includes(q) ||
        a.creatorName.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q)
    )
  }, [accomplishments, search])

  const handleSelectAll = () => {
    if (selectedIds.length === filtered.length) {
      onSelectAll([])
    } else {
onSelectAll(filtered.map((a: any) => a.id))
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-base">Accomplishments Management ({filtered.length})</CardTitle>
          {selectedIds.length > 0 && (
            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={onBulkApprove}>
                <CheckCircle className="mr-1 h-4 w-4" />
                Approve ({selectedIds.length})
              </Button>
              <Button size="sm" variant="outline" onClick={onBulkArchive}>
                <Archive className="mr-1 h-4 w-4" />
                Archive ({selectedIds.length})
              </Button>
              <Button size="sm" variant="destructive" onClick={onBulkDelete}>
                <Trash2 className="mr-1 h-4 w-4" />
                Delete ({selectedIds.length})
              </Button>
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {filtered.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">No accomplishments found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left">
                  <th className="pb-3 pr-4 w-10">
                    <Checkbox 
                      checked={selectedIds.length === filtered.length && filtered.length > 0}
                      onCheckedChange={handleSelectAll}
                    />
                  </th>
                  <th className="pb-3 pr-4 font-medium text-muted-foreground">Title</th>
                  <th className="pb-3 pr-4 font-medium text-muted-foreground">Category</th>
                  <th className="pb-3 pr-4 font-medium text-muted-foreground">Creator</th>
                  <th className="pb-3 pr-4 font-medium text-muted-foreground">Date</th>
                  <th className="pb-3 pr-4 font-medium text-muted-foreground">Status</th>
                  <th className="pb-3 font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((accomplishment: any) => {
                  const catLabel = EVENT_CATEGORIES.find((c) => c.value === accomplishment.category)?.label ?? accomplishment.category
                  return (
                    <tr key={accomplishment.id} className="border-b border-border/50 last:border-0">
                      <td className="py-3 pr-4">
                        <Checkbox 
                          checked={selectedIds.includes(accomplishment.id)}
                          onCheckedChange={() => onSelect(accomplishment.id)}
                        />
                      </td>
                      <td className="py-3 pr-4">
                        <Link
                          href={`/accomplishments/${accomplishment.id}`}
                          className="font-medium text-black hover:text-blue-600 no-underline"
                        >
                          {accomplishment.title}
                        </Link>
                      </td>
                      <td className="py-3 pr-4 text-muted-foreground">{catLabel}</td>
                      <td className="py-3 pr-4 text-muted-foreground">{accomplishment.creatorName}</td>
                      <td className="py-3 pr-4 text-muted-foreground">{format(new Date(accomplishment.date), "MMM d, yyyy")}</td>
                      <td className="py-3 pr-4">
                        {accomplishment.approved ? (
                          <Badge variant="secondary" className="bg-success/10 text-success border-0">Approved</Badge>
                        ) : (
                          <Badge variant="secondary" className="bg-warning/10 text-warning-foreground border-0">Pending</Badge>
                        )}
                      </td>
                      <td className="py-3">
                        <div className="flex items-center gap-1">
                          {!accomplishment.approved && (
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button variant="ghost" size="sm" className="h-8 text-success" onClick={() => onApprove(accomplishment.id)}>
                                  <CheckCircle className="h-3.5 w-3.5" />
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>
                                <p>Approve this accomplishment</p>
                              </TooltipContent>
                            </Tooltip>
                          )}
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button variant="ghost" size="sm" className="h-8 text-destructive" onClick={() => onArchive(accomplishment.id)}>
                                <Archive className="h-3.5 w-3.5" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>Archive this accomplishment</p>
                            </TooltipContent>
                          </Tooltip>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button variant="ghost" size="sm" className="h-8 text-red-600" onClick={() => onDelete(accomplishment.id)}>
                                <Trash2 className="h-3.5 w-3.5" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>Delete this accomplishment permanently</p>
                            </TooltipContent>
                          </Tooltip>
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
  selectedIds,
  onSelectAll,
  onSelect,
  onArchive,
  onApprove,
  onDecline,
  onViewDetails,
  onBulkApprove,
  onBulkDecline,
  onBulkArchive,
}: {
  users: any[]
  search: string
  selectedIds: string[]
  onSelectAll: (ids: string[]) => void
  onSelect: (id: string) => void
  onArchive: (id: string) => void
  onApprove: (id: string) => void
  onDecline: (id: string) => void
  onViewDetails: (user: any) => void
  onBulkApprove: () => void
  onBulkDecline: () => void
  onBulkArchive: () => void
}) {
  const filtered = useMemo(() => {
    if (!search) return users
    const q = search.toLowerCase()
    return users.filter(
      (u) => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)
    )
  }, [users, search])

  const handleSelectAll = () => {
    if (selectedIds.length === filtered.length) {
      onSelectAll([])
    } else {
      onSelectAll(filtered.map((u: any) => u.id))
    }
  }

  const getStatusBadge = (user: any) => {
    if (user.status === "approved" || user.verified) {
      return <Badge variant="secondary" className="bg-success/10 text-success border-0">Verified</Badge>
    } else if (user.status === "declined") {
      return <Badge variant="secondary" className="bg-destructive/10 text-destructive border-0">Declined</Badge>
    } else {
      return <Badge variant="secondary" className="bg-warning/10 text-warning-foreground border-0">Pending</Badge>
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-base">User Management ({filtered.length})</CardTitle>
          {selectedIds.length > 0 && (
            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={onBulkApprove}>
                <CheckCircle className="mr-1 h-4 w-4" />
                Approve ({selectedIds.length})
              </Button>
              <Button size="sm" variant="outline" onClick={onBulkDecline}>
                <XCircle className="mr-1 h-4 w-4" />
                Decline ({selectedIds.length})
              </Button>
              <Button size="sm" variant="destructive" onClick={onBulkArchive}>
                <Trash2 className="mr-1 h-4 w-4" />
                Archive ({selectedIds.length})
              </Button>
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {filtered.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">No users found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left">
                  <th className="pb-3 pr-4 w-10">
                    <Checkbox 
                      checked={selectedIds.length === filtered.length && filtered.length > 0}
                      onCheckedChange={handleSelectAll}
                    />
                  </th>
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
                      <Checkbox 
                        checked={selectedIds.includes(user.id)}
                        onCheckedChange={() => onSelect(user.id)}
                      />
                    </td>
                    <td className="py-3 pr-4">
                      <button 
                        className="flex items-center gap-2 hover:underline"
                        onClick={() => onViewDetails(user)}
                      >
                        <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                          {user.name.charAt(0)}
                        </div>
                        <span className="font-medium text-foreground">{user.name}</span>
                      </button>
                    </td>
                    <td className="py-3 pr-4 text-muted-foreground">{user.email}</td>
                    <td className="py-3 pr-4">
                      <Badge variant="secondary" className="capitalize">{user.role}</Badge>
                    </td>
                    <td className="py-3 pr-4">
                      {getStatusBadge(user)}
                    </td>
                    <td className="py-3">
                      <div className="flex items-center gap-1">
                        {user.status !== "approved" && !user.verified && (
                          <>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button variant="ghost" size="sm" className="h-8 gap-1 text-success" onClick={() => onApprove(user.id)}>
                                  <CheckCircle className="h-3.5 w-3.5" />
                                  Approve
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>
                                <p>Approve this user</p>
                              </TooltipContent>
                            </Tooltip>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button variant="ghost" size="sm" className="h-8 gap-1 text-destructive" onClick={() => onDecline(user.id)}>
                                  <XCircle className="h-3.5 w-3.5" />
                                  Decline
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>
                                <p>Decline this user</p>
                              </TooltipContent>
                            </Tooltip>
                          </>
                        )}
                        {user.role !== "admin" && (
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button variant="ghost" size="sm" className="h-8 gap-1 text-destructive" onClick={() => onArchive(user.id)}>
                                <Trash2 className="h-3.5 w-3.5" />
                                Archive
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>Archive this user</p>
                            </TooltipContent>
                          </Tooltip>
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
  selectedIds,
  onSelectAll,
  onSelect,
  onArchive,
  onBulkArchive,
}: {
  donations: any[]
  search: string
  selectedIds: string[]
  onSelectAll: (ids: string[]) => void
  onSelect: (id: string) => void
  onArchive: (id: string) => void
  onBulkArchive: () => void
}) {
  const filtered = useMemo(() => {
    if (!search) return donations
    const q = search.toLowerCase()
    return donations.filter(
      (d) => d.name.toLowerCase().includes(q) || d.email.toLowerCase().includes(q)
    )
  }, [donations, search])

  const handleSelectAll = () => {
    if (selectedIds.length === filtered.length) {
      onSelectAll([])
    } else {
      onSelectAll(filtered.map((d: any) => d.id))
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-base">Donation Management ({filtered.length})</CardTitle>
          {selectedIds.length > 0 && (
            <div className="flex gap-2">
              <Button size="sm" variant="destructive" onClick={onBulkArchive}>
                <Trash2 className="mr-1 h-4 w-4" />
                Archive ({selectedIds.length})
              </Button>
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {filtered.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">No donations found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left">
                  <th className="pb-3 pr-4 w-10">
                    <Checkbox 
                      checked={selectedIds.length === filtered.length && filtered.length > 0}
                      onCheckedChange={handleSelectAll}
                    />
                  </th>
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
                      <td className="py-3 pr-4">
                        <Checkbox 
                          checked={selectedIds.includes(donation.id)}
                          onCheckedChange={() => onSelect(donation.id)}
                        />
                      </td>
                      <td className="py-3 pr-4 font-medium text-foreground">{donation.name}</td>
                      <td className="py-3 pr-4 text-muted-foreground">{donation.email}</td>
                      <td className="py-3 pr-4 font-medium text-foreground">PHP {donation.amount.toLocaleString()}</td>
                      <td className="py-3 pr-4 text-muted-foreground">{methodLabel}</td>
                      <td className="py-3 pr-4 text-muted-foreground">{format(new Date(donation.createdAt), "MMM d, yyyy")}</td>
                      <td className="py-3">
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button variant="ghost" size="sm" className="h-8 gap-1 text-destructive" onClick={() => onArchive(donation.id)}>
                              <Trash2 className="h-3.5 w-3.5" />
                              Archive
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>Archive this donation</p>
                          </TooltipContent>
                        </Tooltip>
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
