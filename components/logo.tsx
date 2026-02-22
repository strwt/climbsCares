"use client"

import Image from "next/image"
import { cn } from "@/lib/utils"

interface LogoProps {
  className?: string
  size?: "sm" | "md" | "lg"
  showText?: boolean
}

const SIZES = {
  sm: { container: "h-8 w-8", text: "text-sm" },
  md: { container: "h-9 w-9", text: "text-lg" },
  lg: { container: "h-16 w-16", text: "text-2xl" },
}

export function Logo({ className, size = "md", showText = true }: LogoProps) {
  const sizeConfig = SIZES[size]

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div className={cn("relative overflow-hidden", sizeConfig.container)}>
        <Image
          src="/images/tranparent_Logo.png"
          alt="Climbs Cares Logo"
          fill
          className="object-contain"
        />
      </div>
      
      {showText && (
        <span className={cn("font-bold text-foreground", sizeConfig.text)}>
          <span className="text-[#1E40AF]">Climbs</span>{" "}
          <span className="text-[#D4AF37]">Cares</span>
        </span>
      )}
    </div>
  )
}

// Simplified icon version for navbar
export function LogoIcon({ className }: { className?: string }) {
  return (
    <div className={cn("relative overflow-hidden", className)}>
      <Image
        src="/images/tranparent_Logo.png"
        alt="Climbs Cares Logo"
        fill
        className="object-contain"
      />
    </div>
  )
}
