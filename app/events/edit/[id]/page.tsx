"use client"

import { use } from "react"
import { useApp } from "@/lib/app-context"
import { EventForm } from "@/components/event-form"
import { notFound } from "next/navigation"

export default function EditEventPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const { events } = useApp()
  const event = events.find((e) => e.id === id)

  if (!event) {
    notFound()
  }

  return <EventForm event={event} />
}
