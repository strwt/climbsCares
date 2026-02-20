"use client"

import { createContext, useContext, useState, useCallback, type ReactNode } from "react"
import type { User, AppEvent, Donation, EventCategory, PaymentMethod } from "./types"

function generateId() {
  return Math.random().toString(36).substring(2, 15)
}

const SEED_USERS: User[] = [
  {
    id: "admin-1",
    name: "Admin User",
    email: "admin@climbs.com",
    password: "admin123",
    role: "admin",
    companyIdImage: "/placeholder-id.jpg",
    verified: true,
    status: "approved",
    createdAt: "2025-01-01T00:00:00Z",
    archived: false,
  },
  {
    id: "user-1",
    name: "Maria Santos",
    email: "maria@climbs.com",
    password: "user123",
    role: "user",
    companyIdImage: "/placeholder-id.jpg",
    verified: true,
    status: "approved",
    createdAt: "2025-02-10T00:00:00Z",
    archived: false,
  },
  {
    id: "user-2",
    name: "Juan Dela Cruz",
    email: "juan@climbs.com",
    password: "user123",
    role: "user",
    companyIdImage: "/placeholder-id.jpg",
    verified: true,
    status: "approved",
    createdAt: "2025-03-15T00:00:00Z",
    archived: false,
  },
]

const SEED_EVENTS: AppEvent[] = [
  {
    id: "evt-1",
    title: "Mangrove Restoration Project",
    category: "tree-planting",
    description: "Join us as we plant 500 mangrove trees along the coastal area of Cebu. This initiative aims to restore the natural mangrove habitat and protect our shorelines from erosion.",
    images: [],
    date: "2026-03-15",
    creatorId: "user-1",
    creatorName: "Maria Santos",
    youtubeLinks: ["https://www.youtube.com/watch?v=dQw4w9WgXcQ"],
    approved: true,
    archived: false,
    createdAt: "2026-01-15T08:00:00Z",
  },
  {
    id: "evt-2",
    title: "Fire Safety Awareness Drive",
    category: "fire-response",
    description: "A community-wide fire safety awareness campaign including fire drills, first aid training, and distribution of fire extinguishers to vulnerable households.",
    images: [],
    date: "2026-04-10",
    creatorId: "user-2",
    creatorName: "Juan Dela Cruz",
    approved: true,
    archived: false,
    createdAt: "2026-02-01T10:00:00Z",
  },
  {
    id: "evt-3",
    title: "Kusgan sa Barangay",
    category: "volunteer-kusgan",
    description: "Our flagship volunteer program bringing together Climbs employees and community members for a day of service in Barangay Mabolo.",
    images: [],
    date: "2026-05-20",
    creatorId: "user-1",
    creatorName: "Maria Santos",
    approved: true,
    archived: false,
    createdAt: "2026-02-10T09:00:00Z",
  },
  {
    id: "evt-4",
    title: "Back-to-School Outreach",
    category: "outreach",
    description: "Providing school supplies, uniforms, and educational materials to 200 underprivileged students in Cebu City for the upcoming school year.",
    images: [],
    date: "2026-06-01",
    creatorId: "user-2",
    creatorName: "Juan Dela Cruz",
    approved: true,
    archived: false,
    createdAt: "2026-02-15T14:00:00Z",
  },
  {
    id: "evt-5",
    title: "Urban Greening Initiative",
    category: "tree-planting",
    description: "Planting fruit-bearing trees in urban areas to promote green spaces, improve air quality, and provide sustainable food sources for local communities.",
    images: [],
    date: "2026-07-12",
    creatorId: "admin-1",
    creatorName: "Admin User",
    approved: true,
    archived: false,
    createdAt: "2026-02-20T11:00:00Z",
  },
]

const SEED_DONATIONS: Donation[] = [
  {
    id: "don-1",
    name: "Carlos Reyes",
    email: "carlos@email.com",
    amount: 5000,
    message: "For the mangrove restoration project",
    paymentMethod: "gcash",
    createdAt: "2026-01-20T10:00:00Z",
    archived: false,
  },
  {
    id: "don-2",
    name: "Ana Lim",
    email: "ana@email.com",
    amount: 10000,
    paymentMethod: "maya",
    createdAt: "2026-02-05T14:30:00Z",
    archived: false,
  },
  {
    id: "don-3",
    name: "Roberto Go",
    email: "roberto@email.com",
    amount: 25000,
    message: "Keep up the good work!",
    paymentMethod: "local-bank",
    createdAt: "2026-02-10T09:00:00Z",
    archived: false,
  },
]

interface AppContextType {
  currentUser: User | null
  users: User[]
  events: AppEvent[]
  donations: Donation[]
  login: (email: string, password: string) => User | null
  logout: () => void
  register: (name: string, email: string, password: string, companyIdImage: string) => User
  createEvent: (event: Omit<AppEvent, "id" | "creatorId" | "creatorName" | "approved" | "archived" | "createdAt">) => AppEvent
  updateUser: (id: string, updates: Partial<User>) => void
  updateEvent: (id: string, updates: Partial<AppEvent>) => void
  approveEvent: (id: string) => void
  archiveEvent: (id: string) => void
  restoreEvent: (id: string) => void
  deleteEvent: (id: string) => void
  createDonation: (donation: Omit<Donation, "id" | "createdAt" | "archived">) => Donation
  archiveDonation: (id: string) => void
  restoreDonation: (id: string) => void
  archiveUser: (id: string) => void
  restoreUser: (id: string) => void
  verifyUser: (id: string) => void
  approveUser: (id: string) => void
  declineUser: (id: string) => void
  // Bulk operations
  approveEvents: (ids: string[]) => void
  archiveEvents: (ids: string[]) => void
  deleteEvents: (ids: string[]) => void
  approveUsers: (ids: string[]) => void
  declineUsers: (ids: string[]) => void
  archiveUsers: (ids: string[]) => void
  archiveDonations: (ids: string[]) => void
}

const AppContext = createContext<AppContextType | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [users, setUsers] = useState<User[]>(SEED_USERS)
  const [events, setEvents] = useState<AppEvent[]>(SEED_EVENTS)
  const [donations, setDonations] = useState<Donation[]>(SEED_DONATIONS)

  const login = useCallback((email: string, password: string): User | null => {
    const user = users.find((u) => u.email === email && u.password === password && !u.archived)
    if (user) {
      setCurrentUser(user)
      return user
    }
    return null
  }, [users])

  const logout = useCallback(() => {
    setCurrentUser(null)
  }, [])

  const register = useCallback((name: string, email: string, password: string, companyIdImage: string): User => {
    const newUser: User = {
      id: generateId(),
      name,
      email,
      password,
      role: "user",
      companyIdImage,
      verified: false,
      status: "pending",
      createdAt: new Date().toISOString(),
      archived: false,
    }
    setUsers((prev) => [...prev, newUser])
    setCurrentUser(newUser)
    return newUser
  }, [])

  const createEvent = useCallback((event: Omit<AppEvent, "id" | "creatorId" | "creatorName" | "approved" | "archived" | "createdAt">): AppEvent => {
    const newEvent: AppEvent = {
      ...event,
      id: generateId(),
      creatorId: currentUser!.id,
      creatorName: currentUser!.name,
      // Auto-approve if user is verified or is admin
      approved: currentUser!.verified || currentUser!.role === "admin",
      archived: false,
      createdAt: new Date().toISOString(),
    }
    setEvents((prev) => [...prev, newEvent])
    return newEvent
  }, [currentUser])

  const updateUser = useCallback((id: string, updates: Partial<User>) => {
    setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, ...updates } : u)))
    setCurrentUser((prev) => (prev?.id === id ? { ...prev, ...updates } : prev))
  }, [])

  const updateEvent = useCallback((id: string, updates: Partial<AppEvent>) => {
    setEvents((prev) => prev.map((e) => (e.id === id ? { ...e, ...updates } : e)))
  }, [])

  const approveEvent = useCallback((id: string) => {
    setEvents((prev) => prev.map((e) => (e.id === id ? { ...e, approved: true } : e)))
  }, [])

  const archiveEvent = useCallback((id: string) => {
    setEvents((prev) => prev.map((e) => (e.id === id ? { ...e, archived: true, archivedAt: new Date().toISOString() } : e)))
  }, [])

  const restoreEvent = useCallback((id: string) => {
    setEvents((prev) => prev.map((e) => (e.id === id ? { ...e, archived: false, archivedAt: undefined } : e)))
  }, [])

  const deleteEvent = useCallback((id: string) => {
    setEvents((prev) => prev.filter((e) => e.id !== id))
  }, [])

  const createDonation = useCallback((donation: Omit<Donation, "id" | "createdAt" | "archived">): Donation => {
    const newDonation: Donation = {
      ...donation,
      id: generateId(),
      createdAt: new Date().toISOString(),
      archived: false,
    }
    setDonations((prev) => [...prev, newDonation])
    return newDonation
  }, [])

  const archiveDonation = useCallback((id: string) => {
    setDonations((prev) => prev.map((d) => (d.id === id ? { ...d, archived: true, archivedAt: new Date().toISOString() } : d)))
  }, [])

  const restoreDonation = useCallback((id: string) => {
    setDonations((prev) => prev.map((d) => (d.id === id ? { ...d, archived: false, archivedAt: undefined } : d)))
  }, [])

  const archiveUser = useCallback((id: string) => {
    setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, archived: true, archivedAt: new Date().toISOString() } : u)))
  }, [])

  const restoreUser = useCallback((id: string) => {
    setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, archived: false, archivedAt: undefined } : u)))
  }, [])

  const verifyUser = useCallback((id: string) => {
    setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, verified: true } : u)))
  }, [])

  const approveUser = useCallback((id: string) => {
    setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, verified: true, status: "approved" } : u)))
  }, [])

  const declineUser = useCallback((id: string) => {
    setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, verified: false, status: "declined" } : u)))
  }, [])

  // Bulk operations
  const approveEvents = useCallback((ids: string[]) => {
    setEvents((prev) => prev.map((e) => (ids.includes(e.id) ? { ...e, approved: true } : e)))
  }, [])

  const archiveEvents = useCallback((ids: string[]) => {
    setEvents((prev) => prev.map((e) => (ids.includes(e.id) ? { ...e, archived: true, archivedAt: new Date().toISOString() } : e)))
  }, [])

  const deleteEvents = useCallback((ids: string[]) => {
    setEvents((prev) => prev.filter((e) => !ids.includes(e.id)))
  }, [])

  const approveUsers = useCallback((ids: string[]) => {
    setUsers((prev) => prev.map((u) => (ids.includes(u.id) ? { ...u, verified: true, status: "approved" } : u)))
  }, [])

  const declineUsers = useCallback((ids: string[]) => {
    setUsers((prev) => prev.map((u) => (ids.includes(u.id) ? { ...u, verified: false, status: "declined" } : u)))
  }, [])

  const archiveUsers = useCallback((ids: string[]) => {
    setUsers((prev) => prev.map((u) => (ids.includes(u.id) ? { ...u, archived: true, archivedAt: new Date().toISOString() } : u)))
  }, [])

  const archiveDonations = useCallback((ids: string[]) => {
    setDonations((prev) => prev.map((d) => (ids.includes(d.id) ? { ...d, archived: true, archivedAt: new Date().toISOString() } : d)))
  }, [])

  return (
    <AppContext.Provider
      value={{
        currentUser,
        users,
        events,
        donations,
        login,
        logout,
        register,
        createEvent,
        updateUser,
        updateEvent,
        approveEvent,
        archiveEvent,
        restoreEvent,
        deleteEvent,
        createDonation,
        archiveDonation,
        restoreDonation,
        archiveUser,
        restoreUser,
        verifyUser,
        approveUser,
        declineUser,
        approveEvents,
        archiveEvents,
        deleteEvents,
        approveUsers,
        declineUsers,
        archiveUsers,
        archiveDonations,
      }}
    >
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const context = useContext(AppContext)
  if (!context) {
    throw new Error("useApp must be used within an AppProvider")
  }
  return context
}
