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
  BarChart3,
  FileDown,
  FileJson,
  FileSpreadsheet,
  FileText,
  TrendingUp,
  Activity,
} from "lucide-react"
import { useToast } from "@/components/ui/use-toast"
import Link from "next/link"
import {
  exportToJSON,
  exportToCSV,
  exportToExcel,
  exportToPDF,
  formatAccomplishmentsForExport,
  formatUsersForExport,
  formatDonationsForExport,
} from "@/lib/export-utils"
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip as RechartsTooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts"

export default function AdminDashboard() {
  const { currentUser, users, accomplishments, donations, approveAccomplishment, archiveAccomplishment, deleteAccomplishment, archiveDonation, archiveUser, approveUser, declineUser, approveUsers, archiveUsers, declineUsers, archiveDonations } = useApp()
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
        <StatCard 
          icon={Users} 
          label="Total Users" 
          value={activeUsers.length} 
          tooltip="All registered users" 
          href="#users"
          bgColor="bg-blue-200"
          iconBgColor="bg-blue-600"
        />
        <StatCard 
          icon={Calendar} 
          label="Total Accomplishments" 
          value={activeAccomplishments.length} 
          tooltip="All published accomplishments"
          href="#events" 
          bgColor="bg-violet-200"
          iconBgColor="bg-violet-600"
        />
        <StatCard 
          icon={Clock} 
          label="Pending Approval" 
          value={pendingAccomplishments.length} 
          tooltip="Accomplishments awaiting approval"
          href="#events"
          bgColor="bg-yellow-200"
          iconBgColor="bg-yellow-500"
        />
        <StatCard 
          icon={DollarSign} 
          label="Total Donated" 
          value={`PHP ${totalDonated.toLocaleString()}`} 
          tooltip="Total amount donated"
          href="#donations"
          bgColor="bg-green-200"
          iconBgColor="bg-green-600"
        />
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

      <Tabs defaultValue="analytics" className="w-full">
        <TabsList className="mb-4 w-full justify-start">
          <TabsTrigger value="analytics" className="gap-1">
            <Tooltip>
              <TooltipTrigger asChild>
                <BarChart3 className="h-4 w-4" />
              </TooltipTrigger>
              <TooltipContent>
                <p>View analytics and reports</p>
              </TooltipContent>
            </Tooltip>
            Analytics
          </TabsTrigger>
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

        <TabsContent value="analytics">
          <AnalyticsTab 
            users={activeUsers} 
            accomplishments={activeAccomplishments} 
            donations={activeDonations}
            totalDonated={totalDonated}
          />
        </TabsContent>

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

// Analytics Tab Component
function AnalyticsTab({
  users,
  accomplishments,
  donations,
  totalDonated,
}: {
  users: any[]
  accomplishments: any[]
  donations: any[]
  totalDonated: number
}) {
  // Calculate category distribution
  const categoryStats = useMemo(() => {
    const stats: Record<string, number> = {}
    accomplishments.forEach((a) => {
      const category = a.category || "unknown"
      stats[category] = (stats[category] || 0) + 1
    })
    return stats
  }, [accomplishments])

  // Calculate user role distribution
  const userRoleStats = useMemo(() => {
    const stats: Record<string, number> = { admin: 0, user: 0 }
    users.forEach((u) => {
      stats[u.role] = (stats[u.role] || 0) + 1
    })
    return stats
  }, [users])

  // Calculate monthly activity data for heatmap
  const monthlyActivityData = useMemo(() => {
    const months: Record<string, { accomplishments: number; donations: number }> = {}
    
    // Initialize last 6 months
    const now = new Date()
    for (let i = 5; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1)
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
      months[key] = { accomplishments: 0, donations: 0 }
    }

    // Count accomplishments by month
    accomplishments.forEach((a) => {
      const date = new Date(a.createdAt || a.date)
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
      if (months[key]) {
        months[key].accomplishments++
      }
    })

    // Count donations by month
    donations.forEach((d) => {
      const date = new Date(d.createdAt)
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
      if (months[key]) {
        months[key].donations++
      }
    })

    return Object.entries(months).map(([month, data]) => ({
      month,
      ...data,
    }))
  }, [accomplishments, donations])

  // Calculate donation amount ranges for histogram
  const donationAmountRanges = useMemo(() => {
    const ranges = [
      { range: '0-500', min: 0, max: 500, count: 0 },
      { range: '501-1000', min: 501, max: 1000, count: 0 },
      { range: '1001-2500', min: 1001, max: 2500, count: 0 },
      { range: '2501-5000', min: 2501, max: 5000, count: 0 },
      { range: '5001-10000', min: 5001, max: 10000, count: 0 },
      { range: '10000+', min: 10001, max: Infinity, count: 0 },
    ]

    donations.forEach((d) => {
      const amount = d.amount
      const range = ranges.find((r) => amount >= r.min && amount <= r.max)
      if (range) {
        range.count++
      }
    })

    return ranges.map((r) => ({ range: r.range, count: r.count }))
  }, [donations])

  // Prepare chart data
  const categoryData = Object.entries(categoryStats).map(([category, count]) => ({
    name: EVENT_CATEGORIES.find((c) => c.value === category)?.label ?? category,
    value: count,
  }))

  const userRoleData = Object.entries(userRoleStats).map(([role, count]) => ({
    name: role.charAt(0).toUpperCase() + role.slice(1),
    value: count,
  }))

  // Colors for charts
  const COLORS = ['#1E40AF', '#3B82F6', '#60A5FA', '#93C5FD', '#D4AF37', '#F59E0B', '#10B981', '#EF4444']

  // Handle export functions
  const handleExportAccomplishments = (exportFormat: string) => {
    const data = formatAccomplishmentsForExport(accomplishments)
    switch (exportFormat) {
      case "json":
        exportToJSON(data, "accomplishments_report")
        break
      case "csv":
        exportToCSV(data, "accomplishments_report")
        break
      case "excel":
        exportToExcel(data, "accomplishments_report")
        break
      case "pdf":
        exportToPDF(data, "accomplishments_report", "Accomplishments Report")
        break
    }
  }

  const handleExportUsers = (exportFormat: string) => {
    const data = formatUsersForExport(users)
    switch (exportFormat) {
      case "json":
        exportToJSON(data, "users_report")
        break
      case "csv":
        exportToCSV(data, "users_report")
        break
      case "excel":
        exportToExcel(data, "users_report")
        break
      case "pdf":
        exportToPDF(data, "users_report", "Users Report")
        break
    }
  }

  const handleExportDonations = (exportFormat: string) => {
    const data = formatDonationsForExport(donations)
    switch (exportFormat) {
      case "json":
        exportToJSON(data, "donations_report")
        break
      case "csv":
        exportToCSV(data, "donations_report")
        break
      case "excel":
        exportToExcel(data, "donations_report")
        break
      case "pdf":
        exportToPDF(data, "donations_report", "Donations Report")
        break
    }
  }

  // Handle full report export
  const handleExportFullReport = (exportFormat: string) => {
    const accomplishmentsData = formatAccomplishmentsForExport(accomplishments)
    const usersData = formatUsersForExport(users)
    const donationsData = formatDonationsForExport(donations)

    switch (exportFormat) {
      case "json": {
        const fullData = {
          generatedAt: new Date().toISOString(),
          summary: {
            totalUsers: users.length,
            totalAccomplishments: accomplishments.length,
            totalDonations: donations.length,
            totalDonatedAmount: totalDonated,
          },
          accomplishments: accomplishmentsData,
          users: usersData,
          donations: donationsData,
        }
        exportToJSON([fullData], "climbs_cares_full_report")
        break
      }
      case "csv": {
        const combinedData = [
          ...accomplishmentsData.map(a => ({ ...a, type: 'Accomplishment' })),
          ...usersData.map(u => ({ ...u, type: 'User' })),
          ...donationsData.map(d => ({ ...d, type: 'Donation' })),
        ]
        exportToCSV(combinedData, "climbs_cares_full_report")
        break
      }
      case "excel": {
        const combinedExcelData = [
          ...accomplishmentsData.map(a => ({ ...a, type: 'Accomplishment' })),
          ...usersData.map(u => ({ ...u, type: 'User' })),
          ...donationsData.map(d => ({ ...d, type: 'Donation' })),
        ]
        exportToExcel(combinedExcelData, "climbs_cares_full_report")
        break
      }
      case "pdf": {
        const printHtml = `
          <!DOCTYPE html>
          <html>
          <head>
            <title>Climbs Cares Full Report</title>
            <style>
              body { font-family: Arial, sans-serif; padding: 20px; }
              h1 { color: #1E40AF; text-align: center; }
              h2 { color: #1E40AF; margin-top: 30px; }
              .date { text-align: center; color: #666; margin-bottom: 20px; }
              .summary { display: flex; justify-content: space-around; margin: 20px 0; }
              .summary-box { padding: 15px; background: #f5f5f5; border-radius: 8px; text-align: center; }
              .summary-box h3 { margin: 0; color: #1E40AF; }
              .summary-box p { font-size: 24px; font-weight: bold; margin: 5px 0 0 0; }
              table { width: 100%; border-collapse: collapse; margin-bottom: 30px; }
              th { background-color: #1E40AF; color: white; padding: 10px; text-align: left; }
              td { border: 1px solid #ddd; padding: 8px; }
              tr:nth-child(even) { background-color: #f9f9f9; }
              .footer { margin-top: 40px; text-align: center; color: #666; font-size: 12px; }
            </style>
          </head>
          <body>
            <h1>Climbs Cares - Full Report</h1>
            <p class="date">Generated on ${format(new Date(), "MMMM d, yyyy 'at' h:mm a")}</p>
            <div class="summary">
              <div class="summary-box">
                <h3>Total Users</h3>
                <p>${users.length}</p>
              </div>
              <div class="summary-box">
                <h3>Accomplishments</h3>
                <p>${accomplishments.length}</p>
              </div>
              <div class="summary-box">
                <h3>Donations</h3>
                <p>${donations.length}</p>
              </div>
              <div class="summary-box">
                <h3>Total Amount</h3>
                <p>PHP ${totalDonated.toLocaleString()}</p>
              </div>
            </div>
            <h2>Accomplishments (${accomplishments.length})</h2>
            <table>
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Creator</th>
                  <th>Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                ${accomplishmentsData.map(a => `
                  <tr>
                    <td>${a.Title}</td>
                    <td>${a.Category}</td>
                    <td>${a.Creator}</td>
                    <td>${a.Date}</td>
                    <td>${a.Status}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
            <h2>Users (${users.length})</h2>
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Registered</th>
                </tr>
              </thead>
              <tbody>
                ${usersData.map(u => `
                  <tr>
                    <td>${u.Name}</td>
                    <td>${u.Email}</td>
                    <td>${u.Role}</td>
                    <td>${u.Status}</td>
                    <td>${u['Registered Date']}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
            <h2>Donations (${donations.length})</h2>
            <table>
              <thead>
                <tr>
                  <th>Donor</th>
                  <th>Email</th>
                  <th>Amount</th>
                  <th>Method</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                ${donationsData.map(d => `
                  <tr>
                    <td>${d['Donor Name']}</td>
                    <td>${d.Email}</td>
                    <td>${d.Amount}</td>
                    <td>${d['Payment Method']}</td>
                    <td>${d.Date}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
            <div class="footer">Climbs Cares - Admin Report</div>
            <script>
              window.onload = function() {
                window.print();
                window.onafterprint = function() { window.close(); };
              };
            </script>
          </body>
          </html>
        `
        const printWindow = window.open("", "_blank")
        if (printWindow) {
          printWindow.document.write(printHtml)
          printWindow.document.close()
        }
        break
      }
    }
  }

  const ExportButtonGroup = ({ onExport }: { onExport: (exportFormat: string) => void }) => (
    <div className="flex flex-wrap gap-2">
      <Button variant="outline" size="sm" onClick={() => onExport("pdf")} className="gap-1">
        <FileText className="h-4 w-4" /> PDF
      </Button>
      <Button variant="outline" size="sm" onClick={() => onExport("excel")} className="gap-1">
        <FileSpreadsheet className="h-4 w-4" /> Excel
      </Button>
      <Button variant="outline" size="sm" onClick={() => onExport("csv")} className="gap-1">
        <FileDown className="h-4 w-4" /> CSV
      </Button>
      <Button variant="outline" size="sm" onClick={() => onExport("json")} className="gap-1">
        <FileJson className="h-4 w-4" /> JSON
      </Button>
    </div>
  )

  return (
    <div className="space-y-6">
      {/* Charts Row - 4 Charts: Bar, Pie, Heatmap, Histogram */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* 1. Bar Chart - Accomplishments by Category */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <Activity className="h-5 w-5 text-blue-600" />
              Accomplishments by Category (Bar)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[250px]">
              {categoryData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={categoryData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                    <YAxis allowDecimals={false} />
                    <RechartsTooltip 
                      contentStyle={{ backgroundColor: '#fff', border: '1px solid #ddd', borderRadius: '4px' }}
                    />
                    <Bar dataKey="value" fill="#1E40AF" radius={[4, 4, 0, 0]} name="Count" />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-sm text-muted-foreground text-center py-10">No data available</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* 2. Pie Chart - User Roles Distribution */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <Users className="h-5 w-5 text-green-600" />
              User Roles Distribution (Pie)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[250px]">
              {userRoleData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={userRoleData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                      nameKey="name"
                    >
                      {userRoleData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <RechartsTooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-sm text-muted-foreground text-center py-10">No data available</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* 3. Heatmap - Monthly Activity */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <TrendingUp className="h-5 w-5 text-purple-600" />
              Monthly Activity (Heatmap)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[250px]">
              {monthlyActivityData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthlyActivityData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                    <YAxis allowDecimals={false} />
                    <RechartsTooltip 
                      contentStyle={{ backgroundColor: '#fff', border: '1px solid #ddd', borderRadius: '4px' }}
                    />
                    <Bar dataKey="accomplishments" fill="#8B5CF6" name="Accomplishments" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="donations" fill="#F59E0B" name="Donations" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-sm text-muted-foreground text-center py-10">No data available</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* 4. Histogram - Donation Amount Distribution */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <Heart className="h-5 w-5 text-red-600" />
              Donation Amount Distribution (Histogram)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[250px]">
              {donationAmountRanges.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={donationAmountRanges} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis dataKey="range" tick={{ fontSize: 12 }} />
                    <YAxis allowDecimals={false} />
                    <RechartsTooltip 
                      contentStyle={{ backgroundColor: '#fff', border: '1px solid #ddd', borderRadius: '4px' }}
                    />
                    <Bar dataKey="count" fill="#EF4444" radius={[4, 4, 0, 0]} name="Count" />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-sm text-muted-foreground text-center py-10">No data available</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Export Section with Full Report */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <FileDown className="h-5 w-5" />
            Export Reports
          </CardTitle>
        </CardHeader>
        <CardContent>
          {/* Full Report Export */}
          <div className="mb-6 p-4 bg-gradient-to-r from-blue-50 to-violet-50 rounded-lg border border-blue-200">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h4 className="font-medium text-lg text-blue-900">Download Full Report</h4>
                <p className="text-sm text-blue-700">Export all data (users, accomplishments, donations) in one file</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button variant="outline" size="sm" onClick={() => handleExportFullReport("pdf")} className="gap-1 bg-white">
                  <FileText className="h-4 w-4" /> PDF
                </Button>
                <Button variant="outline" size="sm" onClick={() => handleExportFullReport("excel")} className="gap-1 bg-white">
                  <FileSpreadsheet className="h-4 w-4" /> Excel
                </Button>
                <Button variant="outline" size="sm" onClick={() => handleExportFullReport("csv")} className="gap-1 bg-white">
                  <FileDown className="h-4 w-4" /> CSV
                </Button>
                <Button variant="outline" size="sm" onClick={() => handleExportFullReport("json")} className="gap-1 bg-white">
                  <FileJson className="h-4 w-4" /> JSON
                </Button>
              </div>
            </div>
          </div>

          {/* Individual Exports */}
          <div className="grid gap-6 md:grid-cols-3">
            <div className="space-y-3">
              <h4 className="font-medium">Accomplishments Report</h4>
              <ExportButtonGroup onExport={handleExportAccomplishments} />
            </div>
            <div className="space-y-3">
              <h4 className="font-medium">Users Report</h4>
              <ExportButtonGroup onExport={handleExportUsers} />
            </div>
            <div className="space-y-3">
              <h4 className="font-medium">Donations Report</h4>
              <ExportButtonGroup onExport={handleExportDonations} />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function StatCard({ 
  icon: Icon, 
  label, 
  value, 
  tooltip,
  href,
  bgColor = "bg-slate-800",
  iconBgColor = "bg-primary/10",
}: { 
  icon: typeof Users; 
  label: string; 
  value: string | number; 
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
            <p>{tooltip || label}</p>
          </TooltipContent>
        </Tooltip>
        <div>
          <p className="text-xs text-black/70 font-medium">{label}</p>
          <p className="text-lg font-bold text-black">{value}</p>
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
