/**
 * Extracts a YouTube video ID from various URL formats:
 * - https://www.youtube.com/watch?v=VIDEO_ID
 * - https://youtu.be/VIDEO_ID
 * - https://www.youtube.com/embed/VIDEO_ID
 * - https://youtube.com/shorts/VIDEO_ID
 */
export function extractYoutubeId(url: string): string | null {
  if (!url) return null
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/,
  ]
  for (const pattern of patterns) {
    const match = url.match(pattern)
    if (match) return match[1]
  }
  return null
}

export function getYoutubeEmbedUrl(url: string): string | null {
  const id = extractYoutubeId(url)
  if (!id) return null
  return `https://www.youtube.com/embed/${id}`
}

export function getYoutubeThumbnail(url: string): string | null {
  const id = extractYoutubeId(url)
  if (!id) return null
  return `https://img.youtube.com/vi/${id}/mqdefault.jpg`
}

/**
 * Get multiple YouTube embed URLs from an array of links
 * Returns only valid embed URLs
 */
export function getYoutubeEmbedUrls(urls: string[] | undefined): string[] {
  if (!urls || !Array.isArray(urls)) return []
  return urls
    .map((url) => getYoutubeEmbedUrl(url))
    .filter((url): url is string => url !== null)
}

/**
 * Get YouTube thumbnail for the first video in an array
 */
export function getFirstYoutubeThumbnail(urls: string[] | undefined): string | null {
  if (!urls || urls.length === 0) return null
  const firstValidUrl = urls.find((url) => extractYoutubeId(url) !== null)
  return firstValidUrl ? getYoutubeThumbnail(firstValidUrl) : null
}
