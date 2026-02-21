"use client"

import { useState, useMemo } from "react"
import { useApp } from "@/lib/app-context"
import { EventCard } from "@/components/event-card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { EVENT_CATEGORIES } from "@/lib/types"
import { Plus, Search, Calendar } from "lucide-react"
import Link from "next/link"

export default function AccomplishmentsPage() {
  const { accomplishments, currentUser } = useApp()
  const [search, setSearch] = useState("")
  const [categoryFilter, setCategoryFilter] = useState("all")

  const filteredAccomplishments = useMemo(() => {
    return accomplishments
      .filter((a) => !a.archived)
      .filter((a) => {
        if (categoryFilter !== "all" && a.category !== categoryFilter) return false
        if (search) {
          const q = search.toLowerCase()
          return (
            a.title.toLowerCase().includes(q) ||
            a.description.toLowerCase().includes(q) ||
            a.creatorName.toLowerCase().includes(q)
          )
        }
        return true
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  }, [accomplishments, search, categoryFilter])

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground md:text-3xl" style={{ fontFamily: "var(--font-heading)" }}>
            Accomplishments
          </h1>
          <p className="text-sm text-muted-foreground">
            Browse community service accomplishments and get involved.
          </p>
        </div>
        {currentUser && (
          <Link href="/accomplishments/create">
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Create Accomplishment
            </Button>
          </Link>
        )}
      </div>

      <div className="mb-6 flex flex-col gap-3 md:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search accomplishments..."
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="w-full md:w-56">
            <SelectValue placeholder="All Categories" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {EVENT_CATEGORIES.map((cat) => (
              <SelectItem key={cat.value} value={cat.value}>
                {cat.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {filteredAccomplishments.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border py-20 text-center">
          <Calendar className="mb-3 h-10 w-10 text-muted-foreground/50" />
          <h3 className="mb-1 text-lg font-medium text-foreground">No accomplishments found</h3>
          <p className="text-sm text-muted-foreground">
            {search || categoryFilter !== "all"
              ? "Try adjusting your filters."
              : "Be the first to document a community service accomplishment."}
          </p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredAccomplishments.map((accomplishment) => (
            <EventCard
              key={accomplishment.id}
              event={accomplishment}
              showEdit={true}
              currentUserId={currentUser?.id}
            />
          ))}
        </div>
      )}
    </div>
  )
}
