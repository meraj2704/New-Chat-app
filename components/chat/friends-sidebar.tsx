"use client";

import { useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";

interface Friend {
  id: string;
  name: string;
  avatar: string;
  status: "online" | "offline" | "away";
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
}

interface FriendsSidebarProps {
  friends: Friend[] | any;
  selectedFriend: string;
  onFriendSelect: (friendId: string) => void;
}

export function FriendsSidebar({
  friends,
  selectedFriend,
  onFriendSelect,
}: FriendsSidebarProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const router = useRouter();

  const filteredFriends = friends.filter((friend: any) =>
    friend.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getStatusColor = (status: Friend["status"]) => {
    switch (status) {
      case "online":
        return "bg-green-500";
      case "away":
        return "bg-yellow-500";
      case "offline":
        return "bg-gray-400";
      default:
        return "bg-gray-400";
    }
  };

  return (
    <div className="h-full flex flex-col bg-gradient-sidebar bg-sidebar border-r-2 border-sidebar-border dark:border-sidebar">
      {/* Header */}
      <div className="p-4 border-b border-border bg-gradient-card dark:bg-card">
        <div className="flex items-center space-x-3 mb-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => router.push("/friends")}
            className="hover:bg-primary/10 dark:hover:bg-primary/20"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <h2 className="font-semibold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent font-[family-name:var(--font-space-grotesk)]">
            Messages
          </h2>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
          <Input
            type="text"
            placeholder="Search..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 bg-input border-border focus:ring-primary/20 focus:border-primary backdrop-blur-sm"
          />
        </div>
      </div>

      {/* Friends List */}
      <div className="flex-1 overflow-y-auto">
        {filteredFriends.map((friend: any) => (
          <button
            key={friend.id}
            onClick={() => onFriendSelect(friend.id)}
            className={cn(
              "w-full p-4 text-left hover:bg-primary/5 dark:hover:bg-primary/10 transition-all duration-300 border-b border-border dark:border-sidebar-border",
              selectedFriend === friend.id &&
                "bg-primary/10 dark:bg-primary/20 shadow-lg shadow-primary/10 border-l-4 border-l-primary"
            )}
          >
            <div className="flex items-center space-x-3">
              <div className="relative">
                <div className="p-0.5 bg-gradient-primary rounded-full">
                  <Avatar className="h-10 w-10 border-2 border-background">
                    <AvatarImage
                      src={friend.avatar || "/placeholder.svg"}
                      alt={friend.name}
                    />
                    <AvatarFallback className="bg-gradient-card text-primary font-medium text-sm">
                      {friend.name
                        .split(" ")
                        .map((n: any) => n[0])
                        .join("")}
                    </AvatarFallback>
                  </Avatar>
                </div>
                <div
                  className={cn(
                    "absolute -bottom-1 -right-1 h-3 w-3 rounded-full border-2 border-background",
                    getStatusColor(friend.status)
                  )}
                />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <h3 className="font-medium text-foreground truncate text-sm">
                    {friend.name}
                  </h3>
                  <div className="flex items-center space-x-1">
                    {friend.unreadCount > 0 && (
                      <Badge
                        variant="default"
                        className="h-4 min-w-4 text-xs px-1 bg-gradient-primary text-primary-foreground"
                      >
                        {friend.unreadCount}
                      </Badge>
                    )}
                    <span className="text-xs text-muted-foreground">
                      {friend.lastMessageTime}
                    </span>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground truncate mt-1">
                  {friend.lastMessage}
                </p>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
