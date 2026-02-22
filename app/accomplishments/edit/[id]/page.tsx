"use client"

import { useApp } from "@/lib/app-context"
import { useParams, useRouter } from "next/navigation"
import { useMemo } from "react"
import { EventForm } from "@/components/event-form"

export default function EditAccomplishmentPage() {
  const { accomplishments, currentUser } = useApp()
  const params = useParams()
  const router = useRouter()
  const accomplishmentId = params.id as string

  const accomplishment = useMemo(() => {
    return accomplishments.find((a) => a.id === accomplishmentId)
  }, [accomplishments, accomplishmentId])

  // Check if accomplishment exists
  if (!accomplishment) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="mb-2 text-2xl font-bold text-foreground">
          Accomplishment Not Found
        </h1>
        <p className="mb-6 text-muted-foreground">
          The accomplishment you are looking for does not exist.
        </p>
        <button
          onClick={() => router.back()}
          className="rounded-lg bg-primary px-4 py-2 text-primary-foreground"
        >
          Go Back
        </button>
      </div>
    )
  }

  // Check if user is logged in
  if (!currentUser) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="mb-2 text-2xl font-bold text-foreground">
          Login Required
        </h1>
        <p className="mb-6 text-muted-foreground">
          You must be logged in to edit an accomplishment.
        </p>
        <button
          onClick={() => router.push("/login")}
          className="rounded-lg bg-primary px-4 py-2 text-primary-foreground"
        >
          Go to Login
        </button>
      </div>
    )
  }

  // Check if user is the creator of the accomplishment
  if (currentUser.id !== accomplishment.creatorId) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="mb-2 text-2xl font-bold text-foreground">
          Access Denied
        </h1>
        <p className="mb-6 text-muted-foreground">
          You can only edit your own accomplishments.
        </p>
        <button
          onClick={() => router.back()}
          className="rounded-lg bg-primary px-4 py-2 text-primary-foreground"
        >
          Go Back
        </button>
      </div>
    )
  }

  return <EventForm event={accomplishment} />
}
