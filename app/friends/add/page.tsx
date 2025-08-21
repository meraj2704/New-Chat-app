"use client";

import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getCookie } from "cookies-next/client";

interface User {
  id: string;
  name: string;
  email: string;
}

interface FriendRequest {
  id: string;
  sender: User;
}

export default function AddFriendPage() {
  const [search, setSearch] = useState("");
  const [searchResults, setSearchResults] = useState<User[]>([]);
  const [requests, setRequests] = useState<FriendRequest[]>([]);
  const [loading, setLoading] = useState(false);
  const [sendingId, setSendingId] = useState<string | null>(null);

  // Search users
  const handleSearch = async () => {
    if (!search) return;
    setLoading(true);
    try {
      const res = await fetch(
        `/api/friends/search?query=${encodeURIComponent(search)}`
      );
      const data = await res.json();
      setSearchResults(data.users);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  // Send friend request
  const handleSendRequest = async (userId: string) => {
    setSendingId(userId);
    try {
      const res = await fetch("/api/friends/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId }),
      });
      if (!res.ok) throw new Error("Failed to send request");
      setSearchResults(searchResults.filter((u) => u.id !== userId));
    } catch (error) {
      console.error(error);
    } finally {
      setSendingId(null);
    }
  };

  // Fetch incoming friend requests
  const fetchRequests = async () => {
    setLoading(true);
    try {
      const token = getCookie("chat-app-token");
      const res = await fetch("/api/friends/requests", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();
      setRequests(data.requests);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  // Accept request
  const handleAccept = async (requestId: string) => {
    try {
      await fetch(`/api/friends/accept`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ requestId }),
      });
      setRequests(requests?.filter((r) => r.id !== requestId));
    } catch {
      console.error("Failed to accept request");
    }
  };

  // Reject request
  const handleReject = async (requestId: string) => {
    try {
      await fetch(`/api/friends/reject`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ requestId }),
      });
      setRequests(requests?.filter((r) => r.id !== requestId));
    } catch {
      console.error("Failed to reject request");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-hero p-6 max-w-3xl mx-auto">
      <Tabs defaultValue="add" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2 bg-gradient-card rounded-lg">
          <TabsTrigger value="add">Add Friend</TabsTrigger>
          <TabsTrigger value="requests">Friend Requests</TabsTrigger>
        </TabsList>

        {/* Add Friend */}
        <TabsContent value="add">
          <Card className="bg-gradient-card shadow-lg">
            <CardHeader>
              <CardTitle>Search Users</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Input
                  placeholder="Search by email or name"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
                <Button onClick={handleSearch} disabled={loading}>
                  {loading ? "Searching..." : "Search"}
                </Button>
              </div>

              {searchResults.length > 0 &&
                searchResults.map((user) => (
                  <div
                    key={user.id}
                    className="flex justify-between items-center p-3 border rounded-md bg-background shadow-sm"
                  >
                    <div>
                      <p className="font-medium">{user.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {user.email}
                      </p>
                    </div>
                    <Button
                      onClick={() => handleSendRequest(user.id)}
                      disabled={sendingId === user.id}
                    >
                      {sendingId === user.id ? "Sending..." : "Add"}
                    </Button>
                  </div>
                ))}

              {searchResults.length === 0 && search && !loading && (
                <p className="text-muted-foreground text-center">
                  No users found
                </p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Friend Requests */}
        <TabsContent value="requests">
          <Card className="bg-gradient-card shadow-lg">
            <CardHeader>
              <CardTitle>Incoming Requests</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {loading && <p>Loading requests?...</p>}
              {requests?.length === 0 && !loading && (
                <p className="text-muted-foreground text-center">
                  No friend requests
                </p>
              )}
              {requests?.map((req) => (
                <div
                  key={req.id}
                  className="flex justify-between items-center p-3 border rounded-md bg-background shadow-sm"
                >
                  <div>
                    <p className="font-medium">{req.sender.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {req.sender.email}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button onClick={() => handleAccept(req.id)}>Accept</Button>
                    <Button
                      variant="destructive"
                      onClick={() => handleReject(req.id)}
                    >
                      Reject
                    </Button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
