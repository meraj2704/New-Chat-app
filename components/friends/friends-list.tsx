"use client"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { cn } from "@/lib/utils"

interface Friend {
  id: string
  name: string
  avatar: string
  status: "online" | "offline" | "away"
  lastMessage: string
  lastMessageTime: string
  unreadCount: number
}

interface FriendsListProps {
  friends: Friend[] | any
  onFriendSelect: (friendId: string) => void
  selectedFriend: string | null
}

export function FriendsList({ friends, onFriendSelect, selectedFriend }: FriendsListProps) {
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

  if (friends.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">No friends found</p>
      </div>
    )
  }

  return (
    <div className="space-y-2">
      {friends.map((friend:any) => (
        <Card
          key={friend.id}
          className={cn(
            "cursor-pointer transition-all duration-200 hover:shadow-md hover:scale-[1.02]",
            selectedFriend === friend.id && "ring-2 ring-primary",
          )}
          onClick={() => onFriendSelect(friend.id)}
        >
          <CardContent className="p-4">
            <div className="flex items-center space-x-4">
              {/* Avatar with status indicator */}
              <div className="relative">
                <Avatar className="h-12 w-12">
                  <AvatarImage src={friend.avatar || "/placeholder.svg"} alt={friend.name} />
                  <AvatarFallback className="bg-primary/10 text-primary font-medium">
                    {friend.name
                      .split(" ")
                      .map((n:any) => n[0])
                      .join("")}
                  </AvatarFallback>
                </Avatar>
                <div
                  className={cn(
                    "absolute -bottom-1 -right-1 h-4 w-4 rounded-full border-2 border-background",
                    getStatusColor(friend.status),
                  )}
                />
              </div>

              {/* Friend info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-foreground truncate font-[family-name:var(--font-space-grotesk)]">
                    {friend.name}
                  </h3>
                  <div className="flex items-center space-x-2">
                    {friend.unreadCount > 0 && (
                      <Badge variant="default" className="h-5 min-w-5 text-xs px-1.5">
                        {friend.unreadCount}
                      </Badge>
                    )}
                    <span className="text-xs text-muted-foreground">{friend.lastMessageTime}</span>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground truncate mt-1">{friend.lastMessage}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
