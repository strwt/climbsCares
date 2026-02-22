"use client"

import { useApp } from "@/lib/app-context"
import { useParams, useRouter } from "next/navigation"
import { useMemo, useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { EVENT_CATEGORIES } from "@/lib/types"
import { getYoutubeEmbedUrls } from "@/lib/youtube"
import { format } from "date-fns"
import Link from "next/link"
import {
  ArrowLeft,
  Calendar,
  User,
  Pencil,
  TreePine,
  Flame,
  Users,
  Heart,
  Clock,
  ChevronLeft,
  ChevronRight,
  Play,
  ImageIcon,
  X,
  Video,
  CheckCircle,
} from "lucide-react"

const CATEGORY_CONFIG: Record<string, { icon: typeof TreePine; color: string; bg: string }> = {
  "tree-planting": { icon: TreePine, color: "bg-emerald-100 text-emerald-700", bg: "from-emerald-500/20 to-emerald-600/10" },
  "fire-response": { icon: Flame, color: "bg-red-100 text-red-700", bg: "from-red-500/20 to-red-600/10" },
  "volunteer-kusgan": { icon: Users, color: "bg-blue-100 text-blue-700", bg: "from-blue-500/20 to-blue-600/10" },
  "outreach": { icon: Heart, color: "bg-amber-100 text-amber-700", bg: "from-amber-500/20 to-amber-600/10" },
}

export default function AccomplishmentDetailPage() {
  const { accomplishments, currentUser } = useApp()
  const params = useParams()
  const router = useRouter()
  const accomplishmentId = params.id as string
  const [activeImageIndex, setActiveImageIndex] = useState(0)
  const [lightboxOpen, setLightboxOpen] = useState(false)

  const accomplishment = useMemo(() => {
    return accomplishments.find((a) => a.id === accomplishmentId)
  }, [accomplishments, accomplishmentId])

  if (!accomplishment) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <Calendar className="mx-auto mb-4 h-12 w-12 text-muted-foreground/40" />
        <h1 className="mb-2 text-2xl font-bold text-foreground" style={{ fontFamily: "var(--font-heading)" }}>
          Accomplishment Not Found
        </h1>
        <p className="mb-6 text-muted-foreground">
          The accomplishment you are looking for does not exist or has been removed.
        </p>
        <Button variant="outline" className="gap-2" onClick={() => router.back()}>
          <ArrowLeft className="h-4 w-4" />
          Go Back
        </Button>
      </div>
    )
  }

  const categoryLabel = EVENT_CATEGORIES.find((c) => c.value === accomplishment.category)?.label ?? accomplishment.category
  const config = CATEGORY_CONFIG[accomplishment.category] ?? { icon: Heart, color: "bg-muted text-muted-foreground", bg: "from-primary/20 to-accent/10" }
  const Icon = config.icon
  const canEdit = currentUser?.id === accomplishment.creatorId
  const accomplishmentDate = new Date(accomplishment.date)
  const isUpcoming = accomplishmentDate >= new Date()

  const youtubeEmbedUrls = getYoutubeEmbedUrls(accomplishment.youtubeLinks)
  const hasVideos = youtubeEmbedUrls.length > 0
  const hasImages = accomplishment.images && accomplishment.images.length > 0
  const hasMultipleImages = accomplishment.images && accomplishment.images.length > 1

  const imageLength = accomplishment.images?.length ?? 1

  function prevImage() {
    setActiveImageIndex((prev) => (prev === 0 ? (imageLength - 1) : prev - 1))
  }
  function nextImage() {
    setActiveImageIndex((prev) => (prev === imageLength - 1 ? 0 : prev + 1))
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      {/* Back Button */}
      <Button
        variant="ghost"
        size="sm"
        className="mb-6 gap-2 text-muted-foreground hover:text-foreground"
        onClick={() => router.back()}
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Accomplishments
      </Button>

      {/* Hero Image / Gallery */}
      <div className={`relative mb-8 overflow-hidden rounded-2xl bg-gradient-to-br ${config.bg}`}>
        {hasImages ? (
          <>
            <img
              src={accomplishment.images[activeImageIndex]}
              alt={`${accomplishment.title} - image ${activeImageIndex + 1}`}
              className="h-64 w-full cursor-pointer object-cover sm:h-80 md:h-96"
              onClick={() => setLightboxOpen(true)}
            />
            {hasMultipleImages && (
              <>
                <button
                  onClick={prevImage}
                  className="absolute left-3 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full bg-foreground/50 text-background transition-colors hover:bg-foreground/70"
                  aria-label="Previous image"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  onClick={nextImage}
                  className="absolute right-3 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full bg-foreground/50 text-background transition-colors hover:bg-foreground/70"
                  aria-label="Next image"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
                <div className="absolute bottom-3 right-3">
                  <Badge variant="secondary" className="gap-1 border-0 bg-foreground/60 text-background text-xs">
                    <ImageIcon className="h-3 w-3" />
                    {activeImageIndex + 1} / {accomplishment.images.length}
                  </Badge>
                </div>
              </>
            )}
          </>
        ) : (
          <div className="flex h-64 w-full items-center justify-center sm:h-80">
            <Icon className="h-24 w-24 text-primary/20" />
          </div>
        )}
        <div className="absolute left-4 top-4 flex flex-wrap items-center gap-2">
          <Badge className={`${config.color} border-0`}>
            <Icon className="mr-1 h-3 w-3" />
            {categoryLabel}
          </Badge>
          {isUpcoming && (
            <Badge variant="secondary" className="gap-1 border-0 bg-primary/10 text-primary">
              Upcoming
            </Badge>
          )}
        </div>
      </div>

      {/* Image Thumbnails Strip */}
      {hasMultipleImages && (
        <div className="mb-8 flex gap-2 overflow-x-auto pb-2">
          {accomplishment.images.map((img, i) => (
            <button
              key={i}
              onClick={() => setActiveImageIndex(i)}
              className={`shrink-0 overflow-hidden rounded-lg border-2 transition-all ${
                i === activeImageIndex ? "border-primary ring-2 ring-primary/30" : "border-border opacity-70 hover:opacity-100"
              }`}
            >
              <img src={img} alt={`Thumbnail ${i + 1}`} className="h-16 w-20 object-cover" />
            </button>
          ))}
        </div>
      )}

      {/* Content */}
      <div className="grid gap-8 lg:grid-cols-3">
        {/* Main Content */}
        <div className="lg:col-span-2">
          <h1
            className="mb-4 text-2xl font-bold leading-tight text-foreground text-balance md:text-3xl lg:text-4xl"
            style={{ fontFamily: "var(--font-heading)" }}
          >
            {accomplishment.title}
          </h1>

          <div className="mb-6 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <Calendar className="h-4 w-4" />
              {format(accomplishmentDate, "MMMM d, yyyy")}
            </span>
            <span className="flex items-center gap-1.5">
              <User className="h-4 w-4" />
              {accomplishment.creatorName}
              {accomplishment.creatorVerified === true && (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <CheckCircle className="h-4 w-4 text-blue-500" />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Verified Creator</p>
                  </TooltipContent>
                </Tooltip>
              )}
            </span>
            <span className="flex items-center gap-1.5">
              <Clock className="h-4 w-4" />
              {"Posted "}
              {format(new Date(accomplishment.createdAt), "MMM d, yyyy")}
            </span>
          </div>

          <div className="mb-8">
            <h2 className="mb-3 text-lg font-semibold text-foreground" style={{ fontFamily: "var(--font-heading)" }}>
              About This Accomplishment
            </h2>
            <p className="whitespace-pre-wrap leading-relaxed text-muted-foreground">
              {accomplishment.description}
            </p>
          </div>

          {/* Multiple Embedded YouTube Videos */}
          {hasVideos && (
            <div className="mb-8">
              <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold text-foreground" style={{ fontFamily: "var(--font-heading)" }}>
                <Play className="h-5 w-5 text-red-500" />
                Event Videos {youtubeEmbedUrls.length > 1 && `(${youtubeEmbedUrls.length})`}
              </h2>
              <div className={`grid gap-4 ${youtubeEmbedUrls.length > 1 ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'}`}>
                {youtubeEmbedUrls.map((embedUrl, index) => (
                  <div key={index} className="overflow-hidden rounded-xl border border-border">
                    <div className="relative aspect-video w-full bg-foreground/5">
                      <iframe
                        src={embedUrl}
                        title={`${accomplishment.title} - YouTube video ${index + 1}`}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        allowFullScreen
                        className="absolute inset-0 h-full w-full"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="flex flex-col gap-4">
{/* Actions Card */}
          <Card>
            <CardContent className="flex flex-col gap-3 p-5">
              <h3 className="text-sm font-semibold text-foreground">Actions</h3>
              {canEdit && (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Link href={`/accomplishments/edit/${accomplishment.id}`}>
                      <Button variant="outline" className="w-full gap-2">
                        <Pencil className="h-4 w-4" />
                        Edit Accomplishment
                      </Button>
                    </Link>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Edit this accomplishment</p>
                  </TooltipContent>
                </Tooltip>
              )}
              <Tooltip>
                <TooltipTrigger asChild>
                  <Link href="/accomplishments" className="w-full">
                    <Button variant="outline" className="w-full gap-2">
                      <Calendar className="h-4 w-4" />
                      Browse Accomplishments
                    </Button>
                  </Link>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Browse all accomplishments</p>
                </TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Link href="/donations" className="w-full">
                    <Button className="w-full gap-2">
                      <Heart className="h-4 w-4" />
                      Support This Cause
                    </Button>
                  </Link>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Make a donation to support</p>
                </TooltipContent>
              </Tooltip>
            </CardContent>
          </Card>

          {/* Event Details Card */}
          <Card>
            <CardContent className="flex flex-col gap-4 p-5">
              <h3 className="text-sm font-semibold text-foreground">Event Details</h3>
              <div className="flex items-start gap-3">
                <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                <div>
                  <p className="text-sm font-medium text-foreground">
                    {format(accomplishmentDate, "EEEE, MMMM d, yyyy")}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {isUpcoming ? "Upcoming event" : "Past event"}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <User className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                <div>
                  <p className="text-sm font-medium text-foreground">{accomplishment.creatorName}</p>
                  <p className="text-xs text-muted-foreground">Event organizer</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Icon className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                <div>
                  <p className="text-sm font-medium text-foreground">{categoryLabel}</p>
                  <p className="text-xs text-muted-foreground">Category</p>
                </div>
              </div>
              {hasImages && (
                <div className="flex items-start gap-3">
                  <ImageIcon className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      {accomplishment.images.length} {accomplishment.images.length === 1 ? "photo" : "photos"}
                    </p>
                    <p className="text-xs text-muted-foreground">Attached media</p>
                  </div>
                </div>
              )}
              {hasVideos && (
                <div className="flex items-start gap-3">
                  <Video className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      {youtubeEmbedUrls.length} {youtubeEmbedUrls.length === 1 ? "video" : "videos"}
                    </p>
                    <p className="text-xs text-muted-foreground">Attached videos</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Lightbox */}
      {lightboxOpen && hasImages && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/80 p-4"
          onClick={() => setLightboxOpen(false)}
        >
          <button
            onClick={() => setLightboxOpen(false)}
            className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-background/20 text-background transition-colors hover:bg-background/40"
            aria-label="Close lightbox"
          >
            <X className="h-6 w-6" />
          </button>
          <div className="relative max-h-[90vh] max-w-[90vw]" onClick={(e) => e.stopPropagation()}>
            <img
              src={accomplishment.images[activeImageIndex]}
              alt={`${accomplishment.title} - image ${activeImageIndex + 1}`}
              className="max-h-[85vh] rounded-lg object-contain"
            />
            {hasMultipleImages && (
              <>
                <button
                  onClick={prevImage}
                  className="absolute left-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-foreground/50 text-background transition-colors hover:bg-foreground/70"
                  aria-label="Previous image"
                >
                  <ChevronLeft className="h-6 w-6" />
                </button>
                <button
                  onClick={nextImage}
                  className="absolute right-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-foreground/50 text-background transition-colors hover:bg-foreground/70"
                  aria-label="Next image"
                >
                  <ChevronRight className="h-6 w-6" />
                </button>
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2">
                  <Badge variant="secondary" className="gap-1 border-0 bg-foreground/60 text-background">
                    {activeImageIndex + 1} / {accomplishment.images.length}
                  </Badge>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
