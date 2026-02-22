"use client"

import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import type { LocalAccomplishment } from "@/lib/types"
import { EVENT_CATEGORIES } from "@/lib/types"
import { getFirstYoutubeThumbnail } from "@/lib/youtube"
import { Calendar, User, Pencil, TreePine, Flame, Users, Heart, Play, ImageIcon, CheckCircle } from "lucide-react"
import { format } from "date-fns"
import Link from "next/link"

const CATEGORY_CONFIG: Record<string, { icon: typeof TreePine; color: string }> = {
  "tree-planting": { icon: TreePine, color: "bg-emerald-100 text-emerald-700" },
  "fire-response": { icon: Flame, color: "bg-red-100 text-red-700" },
  "volunteer-kusgan": { icon: Users, color: "bg-blue-100 text-blue-700" },
  "outreach": { icon: Heart, color: "bg-amber-100 text-amber-700" },
}

interface EventCardProps {
  event: LocalAccomplishment
  showEdit?: boolean
  currentUserId?: string
}

export function EventCard({ event, showEdit, currentUserId }: EventCardProps) {
  const categoryLabel = EVENT_CATEGORIES.find((c) => c.value === event.category)?.label ?? event.category
  const config = CATEGORY_CONFIG[event.category] ?? { icon: Heart, color: "bg-muted text-muted-foreground" }
  const Icon = config.icon

  const thumbnailImage = event.images?.[0] || null
  const ytThumbnail = event.youtubeLinks && event.youtubeLinks.length > 0 ? getFirstYoutubeThumbnail(event.youtubeLinks) : null
  const displayImage = thumbnailImage || ytThumbnail
  const imageCount = (event.images?.length ?? 0)
  const videoCount = (event.youtubeLinks?.length ?? 0)
  const hasVideos = videoCount > 0

  return (
    <Link href={`/accomplishments/${event.id}`} className="block h-full">
      <Card className="group cursor-pointer overflow-hidden transition-all hover:shadow-lg hover:shadow-primary/5 hover:-translate-y-0.5 h-full border-2 border-blue-200 shadow-md shadow-blue-100/50 hover:border-blue-400 hover:shadow-blue-200/50">
        <div className="relative h-48 w-full overflow-hidden bg-gradient-to-br from-primary/20 to-accent/20">
          {displayImage ? (
            <img
              src={displayImage}
              alt={event.title}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              <Icon className="h-16 w-16 text-primary/30 transition-transform duration-300 group-hover:scale-110" />
            </div>
          )}

          {/* Badges top-left */}
          <Badge className={`absolute left-3 top-3 ${config.color} border-0`}>
            <Icon className="mr-1 h-3 w-3" />
            {categoryLabel}
          </Badge>

{/* Media indicators bottom-right */}
          <div className="absolute bottom-3 right-3 flex items-center gap-1.5">
            {imageCount > 1 && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Badge variant="secondary" className="gap-1 border-0 bg-foreground/70 text-background text-xs">
                    <ImageIcon className="h-3 w-3" />
                    {imageCount}
                  </Badge>
                </TooltipTrigger>
                <TooltipContent>
                  <p>{imageCount} images attached</p>
                </TooltipContent>
              </Tooltip>
            )}
            {hasVideos && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Badge variant="secondary" className="gap-1 border-0 bg-red-600 text-background text-xs">
                    <Play className="h-3 w-3" />
                    {videoCount} {videoCount === 1 ? "Video" : "Videos"}
                  </Badge>
                </TooltipTrigger>
                <TooltipContent>
                  <p>{videoCount} YouTube {videoCount === 1 ? "video" : "videos"} attached</p>
                </TooltipContent>
              </Tooltip>
            )}
          </div>
        </div>

        <CardHeader className="pb-2">
          <h3 className="text-lg font-semibold leading-tight text-foreground text-pretty group-hover:text-primary transition-colors">
            {event.title}
          </h3>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">
            {event.description}
          </p>
          <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5" />
              {format(new Date(event.date), "MMM d, yyyy")}
            </span>
            <span className="flex items-center gap-1">
              <User className="h-3.5 w-3.5" />
              {event.creatorName}
              {event.creatorVerified === true && (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <CheckCircle className="h-3.5 w-3.5 text-blue-500" />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Verified Creator</p>
                  </TooltipContent>
                </Tooltip>
              )}
            </span>
          </div>
          {showEdit && currentUserId === event.creatorId && (
            <div className="flex items-center gap-2">
              <Tooltip>
                <TooltipTrigger asChild>
                  <span
                    onClick={(e) => { e.preventDefault(); e.stopPropagation(); window.location.href = `/accomplishments/edit/${event.id}` }}
                    className="ml-auto"
                  >
                    <Button variant="outline" size="sm" className="gap-1">
                      <Pencil className="h-3 w-3" />
                      Edit
                    </Button>
                  </span>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Edit this accomplishment</p>
                </TooltipContent>
              </Tooltip>
            </div>
          )}
        </CardContent>
      </Card>
    </Link>
  )
}
