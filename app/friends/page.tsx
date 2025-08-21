"use client";

import { useState, useEffect } from "react";
import { FriendsList } from "@/components/friends/friends-list";
import { SearchBar } from "@/components/friends/search-bar";
import { UserProfile } from "@/components/friends/user-profile";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import Link from "next/link";

interface Friend {
  id: string;
  name: string;
  avatar: string;
  status: string;
  lastMessage?: string;
  lastMessageTime?: string;
  unreadCount?: number;
}

export default function FriendsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [friends, setFriends] = useState<Friend[]>([]);
  const [selectedFriend, setSelectedFriend] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Fetch friends from API
  const fetchFriends = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/friends"); // new endpoint to get accepted friends
      const data = await res.json();
      setFriends(data.friends);
    } catch (error) {
      console.error("Failed to fetch friends:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFriends();
  }, []);

  const filteredFriends = friends.filter((friend) =>
    friend.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleFriendSelect = (friendId: string) => {
    setSelectedFriend(friendId);
    window.location.href = `/chat/${friendId}`;
  };

  return (
    <div className="min-h-screen bg-gradient-hero">
      <div className="max-w-4xl mx-auto p-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-foreground font-[family-name:var(--font-space-grotesk)]">
              Messages
            </h1>
            <p className="text-muted-foreground mt-1">
              Connect with your friends
            </p>
          </div>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <UserProfile />
          </div>
        </div>

        {/* Search Bar + Add Friend */}
        <div className="mb-6 flex justify-between items-center">
          <SearchBar value={searchQuery} onChange={setSearchQuery} />
          <Link href={"/friends/add"}>
            <Button className="ml-4 bg-gradient-primary text-white">
              Add Friend
            </Button>
          </Link>
        </div>

        {/* Friends List */}
        {loading ? (
          <p className="text-center text-muted-foreground">
            Loading friends...
          </p>
        ) : (
          <FriendsList
            friends={filteredFriends}
            onFriendSelect={handleFriendSelect}
            selectedFriend={selectedFriend}
          />
        )}
      </div>
    </div>
  );
}
