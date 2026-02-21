"use client"

import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from "react"
import type { User, AppEvent, Donation, EventCategory, LocalAccomplishment } from "./types"
import { supabase, isSupabaseConfigured } from "./supabase"

function generateId() {
  return Math.random().toString(36).substring(2, 15)
}

// Removed hardcoded SEED_USERS - now using Supabase database for authentication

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

// Helper to convert Supabase accomplishment to local format
function toLocalAccomplishment(acc: {
  id: string
  title: string
  category: EventCategory
  description: string
  images: string[]
  date: string
  creator_id: string
  creator_name: string
  youtube_links?: string[]
  approved: boolean
  archived: boolean
  archived_at?: string
  created_at: string
  updated_at: string
}): LocalAccomplishment {
  return {
    id: acc.id,
    title: acc.title,
    category: acc.category,
    description: acc.description,
    images: acc.images,
    date: acc.date,
    creatorId: acc.creator_id,
    creatorName: acc.creator_name,
    youtubeLinks: acc.youtube_links,
    approved: acc.approved,
    archived: acc.archived,
    archivedAt: acc.archived_at,
    createdAt: acc.created_at,
  }
}

interface AppContextType {
  currentUser: User | null
  users: User[]
  events: AppEvent[]
  donations: Donation[]
  accomplishments: LocalAccomplishment[]
  login: (email: string, password: string) => Promise<User | null>
  logout: () => void | Promise<void>
  register: (name: string, email: string, password: string, companyIdImage: string, secretCode?: string) => Promise<{ success: boolean; error?: string }>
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
  // Accomplishment CRUD operations with Supabase sync
  createAccomplishment: (accomplishment: Omit<LocalAccomplishment, "id" | "creatorId" | "creatorName" | "approved" | "archived" | "createdAt">) => Promise<LocalAccomplishment | null>
  updateAccomplishment: (id: string, updates: Partial<LocalAccomplishment>) => Promise<boolean>
  deleteAccomplishment: (id: string) => Promise<boolean>
  approveAccomplishment: (id: string) => Promise<boolean>
  archiveAccomplishment: (id: string) => Promise<boolean>
  restoreAccomplishment: (id: string) => Promise<boolean>
}

const AppContext = createContext<AppContextType | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [users, setUsers] = useState<User[]>([])
  const [events, setEvents] = useState<AppEvent[]>(SEED_EVENTS)
  const [donations, setDonations] = useState<Donation[]>(SEED_DONATIONS)
  const [accomplishments, setAccomplishments] = useState<LocalAccomplishment[]>([])

  // Fetch accomplishments from Supabase on mount
  useEffect(() => {
    async function fetchAccomplishments() {
      if (isSupabaseConfigured() && supabase) {
        try {
          const { data, error } = await supabase
            .from("accomplishments")
            .select("*")
            .order("created_at", { ascending: false })

          if (error) {
            console.error("Error fetching accomplishments:", error.message)
          } else if (data) {
            const mappedData = data.map(toLocalAccomplishment)
            setAccomplishments(mappedData)
          }
        } catch (error) {
          console.error("Error fetching accomplishments:", error)
        }
      }
    }
    fetchAccomplishments()
  }, [])

  // Sync events with accomplishments table in Supabase
  const syncAccomplishment = useCallback(async (
    operation: "insert" | "update" | "delete",
    data?: LocalAccomplishment,
    id?: string
  ) => {
    if (!isSupabaseConfigured() || !supabase) return

    try {
      if (operation === "insert" && data) {
        const supabaseData = {
          title: data.title,
          category: data.category,
          description: data.description,
          images: data.images,
          date: data.date,
          creator_id: data.creatorId,
          creator_name: data.creatorName,
          youtube_links: data.youtubeLinks || [],
          approved: data.approved,
          archived: data.archived,
        }

        const { error } = await supabase
          .from("accomplishments")
          .insert(supabaseData)

        if (error) {
          console.error("Error creating accomplishment in Supabase:", error.message)
        }
      } else if (operation === "update" && data) {
        const supabaseData = {
          title: data.title,
          category: data.category,
          description: data.description,
          images: data.images,
          date: data.date,
          youtube_links: data.youtubeLinks || [],
          approved: data.approved,
          archived: data.archived,
          archived_at: data.archivedAt,
        }

        const { error } = await supabase
          .from("accomplishments")
          .update(supabaseData)
          .eq("id", data.id)

        if (error) {
          console.error("Error updating accomplishment in Supabase:", error.message)
        }
      } else if (operation === "delete" && id) {
        const { error } = await supabase
          .from("accomplishments")
          .delete()
          .eq("id", id)

        if (error) {
          console.error("Error deleting accomplishment in Supabase:", error.message)
        }
      }
    } catch (error) {
      console.error("Error syncing accomplishment:", error)
    }
  }, [])

  const login = useCallback(async (email: string, password: string): Promise<User | null> => {
    // Try Supabase authentication first if configured
    if (isSupabaseConfigured() && supabase) {
      try {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        })
        
        if (error) {
          console.error("Supabase login error:", error.message)
          return null
        } else if (data.user) {
          // Fetch user profile from the profiles table
          let profileData = null
          try {
            const { data: profile, error: profileError } = await supabase
              .from("profiles")
              .select("*")
              .eq("id", data.user.id)
              .single()
            
            if (profileError) {
              console.warn("Could not fetch profile:", profileError.message)
            } else {
              profileData = profile
            }
          } catch (profileErr) {
            console.warn("Error fetching profile:", profileErr)
          }

          // Get user data from metadata or profile
          const user: User = {
            id: data.user.id,
            name: profileData?.name || data.user.user_metadata?.name || email.split('@')[0],
            email: data.user.email || email,
            password: '',
            role: profileData?.role || data.user.user_metadata?.role || 'user',
            companyIdImage: profileData?.company_id_image || data.user.user_metadata?.company_id_image || '',
            verified: profileData?.verified ?? (data.user.email_confirmed_at ? true : false),
            status: profileData?.status || 'approved',
            createdAt: profileData?.created_at || data.user.created_at,
            archived: profileData?.archived || false,
          }
          
          // Add to users list if not exists
          setUsers(prev => {
            const existingUser = prev.find(u => u.email === email)
            if (!existingUser) {
              return [...prev, user]
            }
            return prev.map(u => u.email === email ? user : u)
          })
          
          setCurrentUser(user)
          return user
        }
      } catch (error) {
        console.error("Supabase login exception:", error)
      }
    }

    // No fallback - Supabase is now the only auth method
    return null
  }, [])

  const logout = useCallback(async () => {
    // Sign out from Supabase if configured
    if (isSupabaseConfigured() && supabase) {
      try {
        await supabase.auth.signOut()
      } catch (error) {
        console.error("Supabase logout error:", error)
      }
    }
    setCurrentUser(null)
  }, [])

  const register = useCallback(async (name: string, email: string, password: string, companyIdImage: string, secretCode?: string): Promise<{ success: boolean; error?: string }> => {
    // Try Supabase registration first if configured
    if (isSupabaseConfigured() && supabase) {
      try {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              name,
              company_id_image: companyIdImage,
              role: secretCode === "admin-secret-2024" ? "admin" : "user",
            },
          },
        })
        
        if (error) {
          console.error("Supabase registration error:", error.message)
          return { success: false, error: error.message }
        }
        
        if (data.user) {
          // User created in Supabase
          const newUser: User = {
            id: data.user.id,
            name,
            email,
            password: '',
            role: secretCode === "admin-secret-2024" ? "admin" : "user",
            companyIdImage,
            verified: false, // Will need email confirmation
            status: "pending",
            createdAt: data.user.created_at,
            archived: false,
          }
          
          setUsers((prev) => [...prev, newUser])
          setCurrentUser(newUser)
          
          // Check if email confirmation is required
          if (data.session === null) {
            return { success: true, error: "check your email to confirm your account" }
          }
          
          return { success: true }
        }
      } catch (error) {
        console.error("Supabase registration exception:", error)
        return { success: false, error: "Registration failed. Please try again." }
      }
    }

    // Fallback to local registration
    // Check if user with this email already exists
    const existingUser = users.find((u) => u.email === email)
    if (existingUser) {
      return { success: false, error: "An account with this email already exists." }
    }

    // Determine role based on secret code (admin registration)
    const isAdmin = secretCode === "admin-secret-2024"

    const newUser: User = {
      id: generateId(),
      name,
      email,
      password,
      role: isAdmin ? "admin" : "user",
      companyIdImage,
      verified: isAdmin, // Auto-verify admins
      status: isAdmin ? "approved" : "pending",
      createdAt: new Date().toISOString(),
      archived: false,
    }
    setUsers((prev) => [...prev, newUser])
    setCurrentUser(newUser)
    return { success: true }
  }, [users])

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

  // Accomplishment CRUD operations with Supabase sync
  const createAccomplishment = useCallback(async (
    accomplishment: Omit<LocalAccomplishment, "id" | "creatorId" | "creatorName" | "approved" | "archived" | "createdAt">
  ): Promise<LocalAccomplishment | null> => {
    // Auto-approve if user is verified or is admin
    const approved = currentUser?.verified || currentUser?.role === "admin"
    
    const newAccomplishment: LocalAccomplishment = {
      ...accomplishment,
      id: generateId(),
      creatorId: currentUser!.id,
      creatorName: currentUser!.name,
      approved,
      archived: false,
      createdAt: new Date().toISOString(),
    }

    // Update local state
    setAccomplishments((prev) => [newAccomplishment, ...prev])

    // Sync to Supabase
    await syncAccomplishment("insert", newAccomplishment)

    return newAccomplishment
  }, [currentUser, syncAccomplishment])

  const updateAccomplishment = useCallback(async (
    id: string,
    updates: Partial<LocalAccomplishment>
  ): Promise<boolean> => {
    const existingAccomplishment = accomplishments.find((a) => a.id === id)
    if (!existingAccomplishment) return false

    const updatedAccomplishment: LocalAccomplishment = {
      ...existingAccomplishment,
      ...updates,
    }

    // Update local state
    setAccomplishments((prev) =>
      prev.map((a) => (a.id === id ? updatedAccomplishment : a))
    )

    // Sync to Supabase
    await syncAccomplishment("update", updatedAccomplishment)

    return true
  }, [accomplishments, syncAccomplishment])

  const deleteAccomplishment = useCallback(async (id: string): Promise<boolean> => {
    // Update local state
    setAccomplishments((prev) => prev.filter((a) => a.id !== id))

    // Sync to Supabase
    await syncAccomplishment("delete", undefined, id)

    return true
  }, [syncAccomplishment])

  const approveAccomplishment = useCallback(async (id: string): Promise<boolean> => {
    return updateAccomplishment(id, { approved: true })
  }, [updateAccomplishment])

  const archiveAccomplishment = useCallback(async (id: string): Promise<boolean> => {
    return updateAccomplishment(id, { archived: true, archivedAt: new Date().toISOString() })
  }, [updateAccomplishment])

  const restoreAccomplishment = useCallback(async (id: string): Promise<boolean> => {
    return updateAccomplishment(id, { archived: false, archivedAt: undefined })
  }, [updateAccomplishment])

  return (
    <AppContext.Provider
      value={{
        currentUser,
        users,
        events,
        donations,
        accomplishments,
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
        createAccomplishment,
        updateAccomplishment,
        deleteAccomplishment,
        approveAccomplishment,
        archiveAccomplishment,
        restoreAccomplishment,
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
