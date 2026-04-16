"use client"

import Link from "next/link"
import { LogIn, LogOut, Settings, User } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { useAuth } from "@/components/auth-provider"

export function UserMenu() {
  const { user, loading, signOut } = useAuth()

  if (loading) {
    return <div className="h-8 w-8 rounded-full bg-gray-200 animate-pulse" />
  }

  if (!user) {
    return (
      <Link href="/login">
        <Button variant="outline" size="sm">
          <LogIn className="h-4 w-4 mr-2" />
          Sign in
        </Button>
      </Link>
    )
  }

  const name = user.user_metadata?.full_name ?? user.email ?? "User"
  const avatar = user.user_metadata?.avatar_url as string | undefined
  const initials = name
    .split(" ")
    .map((n: string) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" className="gap-2 px-2">
          <Avatar className="h-7 w-7">
            {avatar && <AvatarImage src={avatar} alt={name} />}
            <AvatarFallback className="text-xs">{initials}</AvatarFallback>
          </Avatar>
          <span className="hidden sm:inline text-sm max-w-[120px] truncate">{name}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <div className="px-2 py-1.5">
          <p className="text-sm font-medium truncate">{name}</p>
          <p className="text-xs text-gray-400 truncate">{user.email}</p>
        </div>
        <DropdownMenuSeparator />
        <Link href="/learn/my-courses">
          <DropdownMenuItem>
            <User className="h-4 w-4 mr-2" /> My Learning
          </DropdownMenuItem>
        </Link>
        <Link href="/admin">
          <DropdownMenuItem>
            <Settings className="h-4 w-4 mr-2" /> Admin Panel
          </DropdownMenuItem>
        </Link>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={signOut} className="text-red-600">
          <LogOut className="h-4 w-4 mr-2" /> Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
