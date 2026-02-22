export type UserRole = "admin" | "user"

export type UserStatus = "pending" | "approved" | "declined"

export type EventCategory = "tree-planting" | "fire-response" | "volunteer-kusgan" | "outreach"

export const EVENT_CATEGORIES: { value: EventCategory; label: string }[] = [
  { value: "tree-planting", label: "Tree Planting" },
  { value: "fire-response", label: "Fire Response" },
  { value: "volunteer-kusgan", label: "Volunteer (Kusgan)" },
  { value: "outreach", label: "Outreach" },
]

export type PaymentMethod = "gcash" | "maya" | "local-bank" | "international-bank" | "credit-debit"

export const PAYMENT_METHODS: { value: PaymentMethod; label: string }[] = [
  { value: "gcash", label: "GCash" },
  { value: "maya", label: "Maya" },
  { value: "local-bank", label: "Local Bank" },
  { value: "international-bank", label: "International Bank" },
  { value: "credit-debit", label: "Credit / Debit Card" },
]

export interface User {
  id: string
  name: string
  email: string
  password: string
  role: UserRole
  companyIdImage: string
  profileImage?: string
  verified: boolean
  status: UserStatus
  createdAt: string
  archived: boolean
  archivedAt?: string
}

export interface AppEvent {
  id: string
  title: string
  category: EventCategory
  description: string
  images: string[]
  date: string
  creatorId: string
  creatorName: string
  youtubeLinks?: string[]
  approved: boolean
  archived: boolean
  archivedAt?: string
  createdAt: string
}

export interface Donation {
  id: string
  name: string
  email: string
  amount: number
  message?: string
  paymentMethod: PaymentMethod
  createdAt: string
  archived: boolean
  archivedAt?: string
}

// Accomplishment type with Supabase field names
export interface Accomplishment {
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
}

// Local Accomplishment type (used in app context)
export interface LocalAccomplishment {
  id: string
  title: string
  category: EventCategory
  description: string
  images: string[]
  date: string
  creatorId: string
  creatorName: string
  creatorVerified?: boolean
  youtubeLinks?: string[]
  approved: boolean
  archived: boolean
  archivedAt?: string
  createdAt: string
}
