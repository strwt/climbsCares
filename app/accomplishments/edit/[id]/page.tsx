"use client"

import { useApp } from "@/lib/app-context"
import { useParams, useRouter } from "next/navigation"
import { useMemo } from "react"
import { EventForm } from "@/components/event-form"

export default function EditAccomplishmentPage() {
  const { events } = useApp()
  const params = useParams()
  const router = useRouter()
  const eventId = params.id as string

  const event = useMemo(() => {
    return events.find((e) => e.id === eventId)
  }, [events, eventId])

  if (!event) {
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

  return <EventForm event={event} />
}
