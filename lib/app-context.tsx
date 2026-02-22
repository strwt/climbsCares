"use client"

import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from "react"
import type { User, AppEvent, Donation, EventCategory, LocalAccomplishment } from "./types"
import { supabase, isSupabaseConfigured } from "./supabase"
import type { User as SupabaseUser, Session } from "@supabase/supabase-js"

function generateId() {
  return Math.random().toString(36).substring(2, 15)
}

// Helper to convert Supabase profile to local User format
function toLocalUser(profile: {
  id: string
  name: string
  email?: string
  role: string
  company_id_image?: string
  profile_image?: string
  verified?: boolean
  status?: string
  created_at?: string
  archived?: boolean
  archived_at?: string
}, email?: string): User {
  return {
    id: profile.id,
    name: profile.name,
    email: email || '',
    password: '',
    role: (profile.role as 'admin' | 'user') || 'user',
    companyIdImage: profile.company_id_image || '',
    profileImage: profile.profile_image,
    verified: profile.verified ?? false,
    status: (profile.status as 'pending' | 'approved' | 'declined') || 'pending',
    createdAt: profile.created_at || new Date().toISOString(),
    archived: profile.archived || false,
    archivedAt: profile.archived_at,
  }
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
  creator_verified?: boolean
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
    creatorVerified: acc.creator_verified ?? false,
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
  const [isInitialized, setIsInitialized] = useState(false)

  // Fetch users from Supabase profiles table
  const fetchUsers = useCallback(async () => {
    if (!isSupabaseConfigured() || !supabase) return

    try {
      // Get all profiles - email is stored in the profile table
      const { data: profiles, error: profileError } = await supabase
        .from("profiles")
        .select("*")
        .order("created_at", { ascending: false })

      if (profileError) {
        console.error("Error fetching profiles:", profileError.message)
        return
      }

      // Map profiles to User format with deduplication by ID
      // Note: email is stored in profiles table, not fetched from auth.users
      // to avoid requiring admin API permissions
      const usersMap = new Map<string, User>()
      
      ;(profiles || []).forEach((profile) => {
        const user = toLocalUser(profile, profile.email)
        // Deduplicate by user ID - keep the first occurrence
        if (!usersMap.has(user.id)) {
          usersMap.set(user.id, user)
        }
      })

      setUsers(Array.from(usersMap.values()))
    } catch (error) {
      console.error("Error fetching users:", error)
    }
  }, [])

  // Fetch accomplishments from Supabase on mount
  useEffect(() => {
    async function fetchData() {
      if (isSupabaseConfigured() && supabase) {
        try {
          // Fetch accomplishments
          const { data: accData, error: accError } = await supabase
            .from("accomplishments")
            .select("*")
            .order("created_at", { ascending: false })

          if (accError) {
            console.error("Error fetching accomplishments:", accError.message)
          } else if (accData) {
            const mappedData = accData.map(toLocalAccomplishment)
            setAccomplishments(mappedData)
          }
        } catch (error) {
          console.error("Error fetching accomplishments:", error)
        }
      }
      
      // Fetch users from database
      await fetchUsers()
      
      setIsInitialized(true)
    }
    
    fetchData()
  }, [fetchUsers])

  // Handle Supabase session events - this fixes the refresh token error
  useEffect(() => {
    const supabaseClient = supabase
    if (!isSupabaseConfigured() || !supabaseClient) return

    // Function to handle session errors and cleanup
    const handleSessionError = () => {
      console.warn("Session error detected, clearing user state")
      setCurrentUser(null)
    }

    // Check for existing session on mount
    const initSession = async () => {
      try {
        const { data: { session }, error } = await supabaseClient.auth.getSession()
        
        if (error) {
          console.error("Error getting session:", error.message)
          // Clear any stale session data
          await supabaseClient.auth.signOut()
          setCurrentUser(null)
          return
        }
        
        if (session) {
          // Fetch user profile
          const { data: profile } = await supabaseClient
            .from("profiles")
            .select("*")
            .eq("id", session.user.id)
            .single()

          if (profile) {
            const user = toLocalUser(profile, session.user.email || undefined)
            setCurrentUser(user)
          }
        }
      } catch (err) {
        console.error("Session initialization error:", err)
        setCurrentUser(null)
      }
    }

    initSession()

    // Listen for auth changes
    const { data: { subscription } } = supabaseClient.auth.onAuthStateChange(async (event, session) => {
      console.log("Auth state changed:", event)

      if (event === 'SIGNED_OUT' || (event === 'TOKEN_REFRESHED' && !session)) {
        // Session was cleared or refresh failed
        handleSessionError()
        return
      }

      if (event === 'SIGNED_IN' && session) {
        try {
          const { data: profile } = await supabaseClient
            .from("profiles")
            .select("*")
            .eq("id", session.user.id)
            .single()

          if (profile) {
            const user = toLocalUser(profile, session.user.email || undefined)
            setCurrentUser(user)
          }
        } catch (err) {
          console.error("Error fetching profile on sign in:", err)
        }
      }
    })

    // Cleanup subscription on unmount
    return () => {
      subscription.unsubscribe()
    }
  }, [supabase])

  // Sync events with accomplishments table in Supabase
  const syncAccomplishment = useCallback(async (
    operation: "insert" | "update" | "delete",
    data?: LocalAccomplishment,
    id?: string
  ): Promise<string | null> => {
    if (!isSupabaseConfigured() || !supabase) return null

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

          creator_verified: data.creatorVerified ?? false,

          youtube_links: data.youtubeLinks || [],

          approved: data.approved,

          archived: data.archived,

        }

        const { data: insertedData, error } = await supabase
          .from("accomplishments")
          .insert(supabaseData)
          .select("id")
          .single()

        if (error) {
          console.error("Error creating accomplishment in Supabase:", error.message)
          return null
        }

        // Return the Supabase-generated UUID
        return insertedData?.id || null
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
          creator_verified: data.creatorVerified ?? false,
        }

        const { error } = await supabase
          .from("accomplishments")
          .update(supabaseData)
          .eq("id", data.id)

        if (error) {
          console.error("Error updating accomplishment in Supabase:", error.message)
          return null
        }
        return data.id
      } else if (operation === "delete" && id) {
        const { error } = await supabase
          .from("accomplishments")
          .delete()
          .eq("id", id)

        if (error) {
          console.error("Error deleting accomplishment in Supabase:", error.message)
          return null
        }
        return id
      }
      return null
    } catch (error) {
      console.error("Error syncing accomplishment:", error)
      return null
    }
  }, [])

  // Sync user updates to Supabase profiles table
  const syncUserUpdate = useCallback(async (id: string, updates: Partial<User>) => {
    if (!isSupabaseConfigured() || !supabase) return

    try {
      const supabaseData: Record<string, any> = {}
      
      if (updates.name !== undefined) supabaseData.name = updates.name
      if (updates.profileImage !== undefined) supabaseData.profile_image = updates.profileImage
      if (updates.companyIdImage !== undefined) supabaseData.company_id_image = updates.companyIdImage
      if (updates.verified !== undefined) supabaseData.verified = updates.verified
      if (updates.status !== undefined) supabaseData.status = updates.status
      if (updates.archived !== undefined) supabaseData.archived = updates.archived
      if (updates.archivedAt !== undefined) supabaseData.archived_at = updates.archivedAt

      const { error } = await supabase
        .from("profiles")
        .update(supabaseData)
        .eq("id", id)

      if (error) {
        console.error("Error updating profile in Supabase:", error.message)
      }
    } catch (error) {
      console.error("Error syncing user update:", error)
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
          
          // Handle specific error types
          if (error.message.includes("Invalid login credentials")) {
            return null
          }
          if (error.message.includes("refresh_token")) {
            // Clear any stale session and try again
            await supabase.auth.signOut()
            return null
          }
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
            profileImage: profileData?.profile_image,
            verified: profileData?.verified ?? (data.user.email_confirmed_at ? true : false),
            status: profileData?.status || 'approved',
            createdAt: profileData?.created_at || data.user.created_at,
            archived: profileData?.archived || false,
          }
          
          // Add to users list if not exists - use Map for deduplication by ID
          setUsers(prev => {
            const usersMap = new Map<string, User>()
            // First add all existing users
            prev.forEach(u => usersMap.set(u.id, u))
            // Then update or add the logged in user
            usersMap.set(user.id, user)
            return Array.from(usersMap.values())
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
          
          // Add to users list with deduplication by ID
          setUsers((prev) => {
            const usersMap = new Map<string, User>()
            prev.forEach(u => usersMap.set(u.id, u))
            usersMap.set(newUser.id, newUser)
            return Array.from(usersMap.values())
          })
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
    // Update local state
    setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, ...updates } : u)))
    setCurrentUser((prev) => (prev?.id === id ? { ...prev, ...updates } : prev))
    
    // Sync to Supabase
    syncUserUpdate(id, updates)
  }, [syncUserUpdate])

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
    syncUserUpdate(id, { archived: true, archivedAt: new Date().toISOString() })
  }, [syncUserUpdate])

  const restoreUser = useCallback((id: string) => {
    setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, archived: false, archivedAt: undefined } : u)))
    syncUserUpdate(id, { archived: false, archivedAt: undefined })
  }, [syncUserUpdate])

  const verifyUser = useCallback((id: string) => {
    setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, verified: true } : u)))
    syncUserUpdate(id, { verified: true })
  }, [syncUserUpdate])

  const approveUser = useCallback(async (id: string) => {
    // Update local state first for immediate UI feedback
    setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, verified: true, status: "approved" } : u)))
    // Update current user if it's the same user
    setCurrentUser((prev) => (prev?.id === id ? { ...prev, verified: true, status: "approved" } : prev))
    // Sync to Supabase
    await syncUserUpdate(id, { verified: true, status: "approved" })
  }, [syncUserUpdate])

  const declineUser = useCallback(async (id: string) => {
    // Update local state first for immediate UI feedback
    setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, verified: false, status: "declined" } : u)))
    // Update current user if it's the same user
    setCurrentUser((prev) => (prev?.id === id ? { ...prev, verified: false, status: "declined" } : prev))
    // Sync to Supabase
    await syncUserUpdate(id, { verified: false, status: "declined" })
  }, [syncUserUpdate])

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
    ids.forEach(id => syncUserUpdate(id, { verified: true, status: "approved" }))
  }, [syncUserUpdate])

  const declineUsers = useCallback((ids: string[]) => {
    setUsers((prev) => prev.map((u) => (ids.includes(u.id) ? { ...u, verified: false, status: "declined" } : u)))
    ids.forEach(id => syncUserUpdate(id, { verified: false, status: "declined" }))
  }, [syncUserUpdate])

  const archiveUsers = useCallback((ids: string[]) => {
    setUsers((prev) => prev.map((u) => (ids.includes(u.id) ? { ...u, archived: true, archivedAt: new Date().toISOString() } : u)))
    ids.forEach(id => syncUserUpdate(id, { archived: true, archivedAt: new Date().toISOString() }))
  }, [syncUserUpdate])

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
      creatorVerified: currentUser?.verified ?? false,
      approved,
      archived: false,
      createdAt: new Date().toISOString(),
    }

    // Update local state
    setAccomplishments((prev) => [newAccomplishment, ...prev])

    // Sync to Supabase and get the Supabase-generated UUID
    const supabaseId = await syncAccomplishment("insert", newAccomplishment)

    // If Supabase returned a different ID, update the local accomplishment with the correct ID
    if (supabaseId && supabaseId !== newAccomplishment.id) {
      const updatedAccomplishment = { ...newAccomplishment, id: supabaseId }
      setAccomplishments((prev) =>
        prev.map((a) => (a.id === newAccomplishment.id ? updatedAccomplishment : a))
      )
      return updatedAccomplishment
    }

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
