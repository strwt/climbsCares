"use client"

import Link from "next/link"
import Image from "next/image"
import { usePathname } from "next/navigation"
import { useApp } from "@/lib/app-context"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"
import { Logo, LogoIcon } from "@/components/logo"
import {
  Menu,
  X,
  User,
  LogOut,
  LayoutDashboard,
  Heart,
  Calendar,
  Info,
  Briefcase,
  Archive,
  Home,
  AlertTriangle,
} from "lucide-react"
import { useState } from "react"

const USER_NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: Home },
  { href: "/accomplishments", label: "Accomplishments", icon: Calendar },
  { href: "/services", label: "Services", icon: Briefcase },
  { href: "/donations", label: "Donate", icon: Heart },
  { href: "/about", label: "About", icon: Info },
]

const ADMIN_NAV_ITEMS = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/accomplishments", label: "Accomplishments", icon: Calendar },
  { href: "/services", label: "Services", icon: Briefcase },
  { href: "/donations", label: "Donate", icon: Heart },
  { href: "/about", label: "About", icon: Info },
]

const ADMIN_ITEMS = [
  { href: "/admin/archive", label: "Archive", icon: Archive },
]

export function Navbar() {
  const { currentUser, logout } = useApp()
  const pathname = usePathname()
  const [mobileOpen, setMobileOpen] = useState(false)

  // Check user status
  const isDeclined = currentUser?.status === "declined"
  const isPending = currentUser?.status === "pending"
  const isApproved = currentUser?.verified && currentUser?.status === "approved"

return (
    <header className="sticky top-0 z-50 border-b border-border bg-card/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
        <Link href={currentUser ? (currentUser.role === "admin" ? "/admin" : "/dashboard") : "/"} className="flex items-center gap-2">
          <Tooltip>
            <TooltipTrigger asChild>
              <LogoIcon className="h-9 w-9" />
            </TooltipTrigger>
            <TooltipContent>
              <p>Climbs Cares Home</p>
            </TooltipContent>
          </Tooltip>
          <span className="text-lg font-bold text-foreground">
            <span className="text-[#1E40AF]">Climbs</span>{" "}
            <span className="text-[#D4AF37]">Cares</span>
          </span>
        </Link>

        {currentUser && (
          <nav className="hidden items-center gap-1 md:flex">
            {(currentUser.role === "admin" ? ADMIN_NAV_ITEMS : USER_NAV_ITEMS).map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  pathname === item.href
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                )}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </Link>
            ))}
          </nav>
        )}

        <div className="flex items-center gap-2">
          {!currentUser ? (
            <div className="flex items-center gap-2">
              <Link href="/login">
                <Button variant="ghost" size="sm">
                  Sign In
                </Button>
              </Link>
              <Link href="/register">
                <Button size="sm">Register</Button>
              </Link>
            </div>
          ) : (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="gap-2">
                  {currentUser.profileImage ? (
                    <img 
                      src={currentUser.profileImage} 
                      alt={currentUser.name}
                      className="h-7 w-7 rounded-full object-cover"
                    />
                  ) : (
                    <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                      {currentUser.name.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <span className="hidden font-medium sm:inline-block">{currentUser.name}</span>
                  {isDeclined && (
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <AlertTriangle className="h-4 w-4 text-destructive" />
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Account Declined - View Only Mode</p>
                      </TooltipContent>
                    </Tooltip>
                  )}
                  {isPending && (
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <AlertTriangle className="h-4 w-4 text-warning" />
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Account Pending Approval</p>
                      </TooltipContent>
                    </Tooltip>
                  )}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuItem asChild>
                  <Link href="/profile">
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <User className="mr-2 h-4 w-4" />
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>View and edit your profile</p>
                      </TooltipContent>
                    </Tooltip>
                    Profile
                  </Link>
                </DropdownMenuItem>
                {currentUser.role === "admin" && (
                  <>
                    <DropdownMenuItem asChild>
                      <Link href="/admin/archive">
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Archive className="mr-2 h-4 w-4" />
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>View archived items</p>
                          </TooltipContent>
                        </Tooltip>
                        Archive
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                  </>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => logout()} className="text-destructive focus:text-destructive">
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <LogOut className="mr-2 h-4 w-4" />
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Sign out of your account</p>
                    </TooltipContent>
                  </Tooltip>
                  Sign Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}

          <Button
            variant="ghost"
            size="sm"
            className="md:hidden"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {/* Mobile Navigation */}
      {mobileOpen && (
        <div className="border-t border-border bg-card px-4 pb-4 pt-2 md:hidden">
          <div className="flex flex-col gap-1">
            {(currentUser?.role === "admin" ? ADMIN_NAV_ITEMS : USER_NAV_ITEMS).map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  pathname === item.href
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-secondary"
                )}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </Link>
            ))}
            {currentUser?.role === "admin" && (
              <>
                <div className="my-1 h-px bg-border" />
                {ADMIN_ITEMS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                      pathname === item.href
                        ? "bg-primary/10 text-primary"
                        : "text-muted-foreground hover:bg-secondary"
                    )}
                  >
                    <item.icon className="h-4 w-4" />
                    {item.label}
                  </Link>
                ))}
              </>
            )}
            <div className="my-1 h-px bg-border" />
            <div className="flex items-center gap-2 px-3 py-2">
              {currentUser?.profileImage ? (
                <img 
                  src={currentUser.profileImage} 
                  alt={currentUser.name}
                  className="h-7 w-7 rounded-full object-cover"
                />
              ) : (
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                  {currentUser?.name.charAt(0).toUpperCase()}
                </div>
              )}
              <div>
                <p className="text-sm font-medium text-foreground">{currentUser?.name}</p>
                <p className="text-xs text-muted-foreground capitalize">{currentUser?.role}</p>
              </div>
            </div>
            {(isDeclined || isPending) && (
              <div className="flex items-center gap-2 rounded-lg bg-destructive/10 px-3 py-2 text-xs text-destructive">
                <AlertTriangle className="h-4 w-4" />
                {isPending ? "Pending Approval" : "View Only - Declined"}
              </div>
            )}
            <Button variant="ghost" className="justify-start gap-2 text-destructive" onClick={() => { logout(); setMobileOpen(false) }}>
              <LogOut className="h-4 w-4" />
              Sign Out
            </Button>
          </div>
        </div>
      )}
    </header>
  )
}
