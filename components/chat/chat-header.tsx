"use client"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Phone, Video, MoreVertical } from "lucide-react"
import { cn } from "@/lib/utils"

interface Friend {
  id: string
  name: string
  avatar: string
  status: "online" | "offline" | "away"
}

interface ChatHeaderProps {
  friend: Friend | any
}

export function ChatHeader({ friend }: ChatHeaderProps) {
  const getStatusColor = (status: Friend["status"]) => {
    switch (status) {
      case "online":
        return "bg-green-500"
      case "away":
        return "bg-yellow-500"
      case "offline":
        return "bg-gray-400"
      default:
        return "bg-gray-400"
    }
  }

  const getStatusText = (status: Friend["status"]) => {
    switch (status) {
      case "online":
        return "Online"
      case "away":
        return "Away"
      case "offline":
        return "Offline"
      default:
        return "Unknown"
    }
  }

  return (
    <div className="border-b border-purple-200/50 dark:border-purple-700/30 bg-gradient-to-r from-white/80 via-purple-50/30 to-coral-50/20 dark:from-gray-900/80 dark:via-purple-900/20 dark:to-coral-900/10 backdrop-blur-sm p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="relative">
            <div className="p-0.5 bg-gradient-primary rounded-full">
              <Avatar className="h-10 w-10 border-2 border-white dark:border-gray-800">
                <AvatarImage src={friend?.avatar || "/placeholder.svg"} alt={friend?.name} />
                <AvatarFallback className="bg-gradient-card text-primary font-medium">
                  {friend?.name
                    .split(" ")
                    .map((n:any) => n[0])
                    .join("")}
                </AvatarFallback>
              </Avatar>
            </div>
            <div
              className={cn(
                "absolute -bottom-1 -right-1 h-3 w-3 rounded-full border-2 border-background",
                getStatusColor(friend?.status),
              )}
            />
          </div>
          <div>
            <h2 className="font-semibold bg-gradient-to-r from-purple-600 to-coral-500 bg-clip-text text-transparent font-[family-name:var(--font-space-grotesk)]">
              {friend?.name}
            </h2>
            <p className="text-sm text-muted-foreground">{getStatusText(friend?.status)}</p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <Button
            variant="ghost"
            size="icon"
            className="hover:bg-gradient-to-r hover:from-purple-100 hover:to-coral-100 dark:hover:from-purple-900/30 dark:hover:to-coral-900/30 transition-all duration-300"
          >
            <Phone className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="hover:bg-gradient-to-r hover:from-purple-100 hover:to-coral-100 dark:hover:from-purple-900/30 dark:hover:to-coral-900/30 transition-all duration-300"
          >
            <Video className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="hover:bg-gradient-to-r hover:from-purple-100 hover:to-coral-100 dark:hover:from-purple-900/30 dark:hover:to-coral-900/30 transition-all duration-300"
          >
            <MoreVertical className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}
