"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useApp } from "@/lib/app-context"
import { EVENT_CATEGORIES, type EventCategory, type LocalAccomplishment } from "@/lib/types"
import { getYoutubeEmbedUrl } from "@/lib/youtube"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ArrowLeft, Upload, X, ImageIcon, Play, Plus, Video } from "lucide-react"
import Link from "next/link"

interface EventFormProps {
  event?: LocalAccomplishment
}

export function EventForm({ event }: EventFormProps) {
  const { createAccomplishment, updateAccomplishment } = useApp()
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [title, setTitle] = useState(event?.title ?? "")
  const [category, setCategory] = useState<EventCategory | "">(event?.category ?? "")
  const [description, setDescription] = useState(event?.description ?? "")
  const [date, setDate] = useState(event?.date ?? "")
  const [youtubeLinks, setYoutubeLinks] = useState<string[]>(event?.youtubeLinks ?? [])
  const [images, setImages] = useState<string[]>(event?.images ?? [])

  function handleImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files
    if (!files) return
    Array.from(files).forEach((file) => {
      const reader = new FileReader()
      reader.onload = (ev) => {
        const result = ev.target?.result as string
        if (result) {
          setImages((prev) => [...prev, result])
        }
      }
      reader.readAsDataURL(file)
    })
    e.target.value = ""
  }

  function removeImage(index: number) {
    setImages((prev) => prev.filter((_, i) => i !== index))
  }

  function addYoutubeLink() {
    setYoutubeLinks((prev) => [...prev, ""])
  }

  function updateYoutubeLink(index: number, value: string) {
    setYoutubeLinks((prev) => prev.map((link, i) => (i === index ? value : link)))
  }

  function removeYoutubeLink(index: number) {
    setYoutubeLinks((prev) => prev.filter((_, i) => i !== index))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!title || !category || !description || !date) return

    setIsSubmitting(true)
    setError(null)

    try {
      // Filter out empty YouTube links
      const filteredYoutubeLinks = youtubeLinks.filter((link) => link.trim() !== "")

      if (event) {
        // Update existing accomplishment - sync to database
        const success = await updateAccomplishment(event.id, {
          title,
          category: category as EventCategory,
          description,
          date,
          images,
          youtubeLinks: filteredYoutubeLinks.length > 0 ? filteredYoutubeLinks : undefined,
        })
        
        if (!success) {
          setError("Failed to update accomplishment. Please try again.")
          return
        }
      } else {
        // Create new accomplishment - sync to database
        const result = await createAccomplishment({
          title,
          category: category as EventCategory,
          description,
          date,
          images,
          youtubeLinks: filteredYoutubeLinks.length > 0 ? filteredYoutubeLinks : undefined,
        })
        
        if (!result) {
          setError("Failed to create accomplishment. Please try again.")
          return
        }
      }
      
      router.push("/accomplishments")
    } catch (err) {
      console.error("Error saving accomplishment:", err)
      setError("An unexpected error occurred. Please try again.")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <Link href="/accomplishments" className="mb-6 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" />
        Back to Accomplishments
      </Link>
      <Card>
        <CardHeader>
          <CardTitle>{event ? "Edit Accomplishment" : "Create New Accomplishment"}</CardTitle>
          <CardDescription>
            {event
              ? "Update the details of your accomplishment below. Changes will be saved to the database."
              : "Fill in the details below to document a new community service accomplishment. It will be saved to the database."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {error && (
            <div className="mb-4 rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
              {error}
            </div>
          )}
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div className="flex flex-col gap-2">
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                placeholder="Enter accomplishment title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="category">Category</Label>
              <Select value={category} onValueChange={(v) => setCategory(v as EventCategory)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a category" />
                </SelectTrigger>
                <SelectContent>
                  {EVENT_CATEGORIES.map((cat) => (
                    <SelectItem key={cat.value} value={cat.value}>
                      {cat.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                placeholder="Describe the accomplishment..."
                className="min-h-[120px]"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
              />
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="date">Event Date</Label>
              <Input
                id="date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>

            {/* Multiple Image Upload */}
            <div className="flex flex-col gap-2">
              <Label>Event Images</Label>
              {images.length > 0 && (
                <div className="grid grid-cols-3 gap-2">
                  {images.map((img, i) => (
                    <div key={i} className="group relative overflow-hidden rounded-lg border border-border">
                      <img
                        src={img}
                        alt={`Upload ${i + 1}`}
                        className="h-24 w-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => removeImage(i)}
                        className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-destructive text-destructive-foreground opacity-0 transition-opacity group-hover:opacity-100"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
              <label
                htmlFor="image-upload"
                className="flex cursor-pointer flex-col items-center gap-2 rounded-lg border-2 border-dashed border-input p-6 text-muted-foreground transition-colors hover:border-primary hover:text-primary"
              >
                <div className="flex items-center gap-2">
                  <Upload className="h-5 w-5" />
                  <ImageIcon className="h-5 w-5" />
                </div>
                <span className="text-sm">
                  {images.length > 0 ? "Add more images" : "Click to upload images"}
                </span>
                <span className="text-xs text-muted-foreground">
                  Supports JPG, PNG, GIF. You can select multiple files.
                </span>
              </label>
              <input
                id="image-upload"
                type="file"
                accept="image/*"
                multiple
                className="sr-only"
                onChange={handleImageChange}
              />
            </div>

            {/* Multiple YouTube Video Links */}
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <Label>YouTube Video Links (optional)</Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addYoutubeLink}
                  className="gap-1"
                >
                  <Plus className="h-4 w-4" />
                  Add Video
                </Button>
              </div>
              
              {youtubeLinks.length === 0 ? (
                <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-input p-6 text-muted-foreground">
                  <Video className="h-8 w-8" />
                  <span className="text-sm">No videos added yet</span>
                  <span className="text-xs">Click "Add Video" to include YouTube links</span>
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  {youtubeLinks.map((youtubeLink, index) => {
                    const youtubeEmbedUrl = getYoutubeEmbedUrl(youtubeLink)
                    return (
                      <div key={index} className="flex flex-col gap-2 rounded-lg border border-border p-3">
                        <div className="flex items-center gap-2">
                          <Input
                            placeholder="https://youtube.com/watch?v=... or https://youtu.be/..."
                            value={youtubeLink}
                            onChange={(e) => updateYoutubeLink(index, e.target.value)}
                            className="flex-1"
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => removeYoutubeLink(index)}
                            className="text-destructive hover:text-destructive"
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                        {youtubeLink && youtubeEmbedUrl && (
                          <div className="overflow-hidden rounded-lg border border-border">
                            <div className="flex items-center gap-2 bg-muted/50 px-3 py-2">
                              <Play className="h-4 w-4 text-red-500" />
                              <span className="text-xs font-medium text-foreground">Video Preview {index + 1}</span>
                            </div>
                            <div className="relative aspect-video w-full">
                              <iframe
                                src={youtubeEmbedUrl}
                                title={`YouTube video preview ${index + 1}`}
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                allowFullScreen
                                className="absolute inset-0 h-full w-full"
                              />
                            </div>
                          </div>
                        )}
                        {youtubeLink && !youtubeEmbedUrl && (
                          <p className="text-xs text-destructive">
                            Invalid YouTube link. Please enter a valid YouTube URL.
                          </p>
                        )}
                      </div>
                    )
                  })}
                </div>
              )}
            </div>

            <div className="flex items-center gap-3 pt-2">
              <Button type="submit" className="flex-1" disabled={isSubmitting}>
                {isSubmitting ? "Saving..." : event ? "Save Changes" : "Create Accomplishment"}
              </Button>
              <Link href="/accomplishments">
                <Button variant="outline" type="button" disabled={isSubmitting}>
                  Cancel
                </Button>
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
