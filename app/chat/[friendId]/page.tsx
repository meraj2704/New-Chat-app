// // app/chat/[friendId]/page.tsx
// "use client";

// import React, { useState, useEffect, useRef } from "react";
// import { io, Socket } from "socket.io-client";
// import { ChatHeader } from "@/components/chat/chat-header";
// import { MessageList } from "@/components/chat/message-list";
// import { MessageInput } from "@/components/chat/message-input";
// import { FriendsSidebar } from "@/components/chat/friends-sidebar";
// import { Friend, Message } from "@/types";

// interface ChatPageProps {
//   params: Promise<{ friendId: string }>;
// }

// export default function ChatPage({ params }: ChatPageProps) {
//   const [resolvedParams, setResolvedParams] = React.useState<{
//     friendId: string;
//   }>({ friendId: "" });
//   const [friends, setFriends] = useState<Friend[]>([]);
//   const [selectedFriend, setSelectedFriend] = useState("");
//   const [messages, setMessages] = useState<Message[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [isConnected, setIsConnected] = useState(false);
//   const [currentUserId] = useState("current-user");
//   const [friendDataLoaded, setFriendDataLoaded] = useState(false);
//   const socketRef = useRef<Socket | null>(null);
//   const messagesEndRef = useRef<HTMLDivElement>(null);

//   // Resolve params
//   useEffect(() => {
//     async function resolveParams() {
//       const resolved = await params;
//       setResolvedParams(resolved);
//       setSelectedFriend(resolved.friendId);
//     }
//     resolveParams();
//   }, [params]);

//   const scrollToBottom = () => {
//     messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
//   };

//   // Initialize Socket.IO
//   useEffect(() => {
//     if (!selectedFriend) return;

//     // Initialize socket connection
//     const socket = io({
//       path: "/api/socket",
//       transports: ["websocket", "polling"],
//       timeout: 10000, // 10 second timeout
//     });

//     socketRef.current = socket;

//     // Connection events
//     socket.on("connect", () => {
//       console.log("Connected to server");
//       setIsConnected(true);

//       // Authenticate user with the server
//       socket.emit("authenticate", currentUserId);

//       // Join room for the current chat
//       socket.emit("join_chat", {
//         friendId: selectedFriend,
//         userId: currentUserId,
//       });
//     });

//     socket.on("disconnect", () => {
//       console.log("Disconnected from server");
//       setIsConnected(false);
//     });

//     // Listen for incoming messages
//     socket.on("receive_message", (message: Message) => {
//       setMessages((prev) => [...prev, message]);
//       scrollToBottom();
//     });

//     // Listen for message history
//     socket.on("message_history", (messageHistory: Message[]) => {
//       setMessages(messageHistory);
//       scrollToBottom();
//       setLoading(false);
//     });

//     // Error handling
//     socket.on("connect_error", (error) => {
//       console.error("Connection error:", error);
//       setIsConnected(false);
//       setLoading(false);
//     });

//     // Cleanup on unmount
//     return () => {
//       if (socket) {
//         socket.disconnect();
//         socketRef.current = null;
//       }
//     };
//   }, [selectedFriend, currentUserId]);

//   // Fetch friends from your existing API
//   const fetchFriends = async () => {
//     try {
//       const res = await fetch("/api/friends");
//       if (res.ok) {
//         const data = await res.json();
//         setFriends(data.friends || []);
//       }
//     } catch (err) {
//       console.error("Failed to fetch friends:", err);
//     } finally {
//       setFriendDataLoaded(true);
//     }
//   };

//   useEffect(() => {
//     fetchFriends();
//   }, []);

//   // Send message
//   const handleSendMessage = (content: string) => {
//     if (!selectedFriend || !content.trim() || !socketRef.current) return;

//     const newMessage: Message = {
//       id: Date.now().toString(),
//       content,
//       senderId: currentUserId,
//       senderName: "You",
//       timestamp: new Date().toISOString(),
//       isOwn: true,
//     };

//     // Emit message to server
//     socketRef.current.emit("send_message", {
//       ...newMessage,
//       receiverId: selectedFriend,
//     });

//     // Add message locally
//     setMessages((prev) => [...prev, newMessage]);
//     scrollToBottom();
//   };

//   const handleFriendSelect = (newFriendId: string) => {
//     setSelectedFriend(newFriendId);
//     setLoading(true);

//     // Join new chat room if socket is connected
//     if (socketRef.current && isConnected) {
//       socketRef.current.emit("join_chat", {
//         friendId: newFriendId,
//         userId: currentUserId,
//       });
//     }

//     // Update URL
//     window.history.pushState({}, "", `/chat/${newFriendId}`);
//   };

//   // Add a timeout to prevent infinite loading
//   useEffect(() => {
//     const timer = setTimeout(() => {
//       if (loading) {
//         console.log("Loading timeout - setting loading to false");
//         setLoading(false);
//       }
//     }, 5000);

//     return () => clearTimeout(timer);
//   }, [loading]);

//   // Show loading screen while data is being fetched
//   if (!friendDataLoaded) {
//     return (
//       <div className="min-h-screen bg-background flex items-center justify-center">
//         <div className="flex flex-col items-center gap-4">
//           <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
//           <p className="text-muted-foreground">Loading chat...</p>
//         </div>
//       </div>
//     );
//   }

//   const currentFriend = friends.find((f) => f.id === selectedFriend);

//   if (!currentFriend && friends.length > 0) {
//     return (
//       <div className="min-h-screen bg-background flex items-center justify-center">
//         <p className="text-muted-foreground">Friend not found</p>
//       </div>
//     );
//   }

//   return (
//     <div className="min-h-screen bg-gradient-hero flex relative overflow-hidden">
//       <div className="absolute inset-0 bg-gradient-animated opacity-30 pointer-events-none" />

//       <div className="w-80 hidden md:block border-r bg-gradient-sidebar backdrop-blur-sm relative z-10">
//         <FriendsSidebar
//           friends={friends}
//           selectedFriend={selectedFriend}
//           onFriendSelect={handleFriendSelect}
//         />
//       </div>

//       <div className="flex-1 flex flex-col bg-gradient-card backdrop-blur-sm relative z-10">
//         <ChatHeader friend={currentFriend} isConnected={isConnected} />

//         <div className="flex-1 overflow-hidden">
//           {loading ? (
//             <div className="flex items-center justify-center h-full">
//               <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
//               <span className="ml-3 text-muted-foreground">
//                 Loading messages...
//               </span>
//             </div>
//           ) : (
//             <MessageList messages={messages} />
//           )}
//           <div ref={messagesEndRef} />
//         </div>

//         <MessageInput
//           onSendMessage={handleSendMessage}
//           disabled={!isConnected || loading}
//           connectionStatus={isConnected ? "connected" : "disconnected"}
//         />
//       </div>
//     </div>
//   );
// }

"use client";

import React, { useState, useEffect, useRef } from "react";
import { ChatHeader } from "@/components/chat/chat-header";
import { MessageList } from "@/components/chat/message-list";
import { MessageInput } from "@/components/chat/message-input";
import { FriendsSidebar } from "@/components/chat/friends-sidebar";
import { cookies } from "next/headers";

interface Friend {
  id: string;
  name: string;
  avatar: string;
  status: string;
}

interface Message {
  id: string;
  content: string;
  senderId: string;
  senderName: string;
  timestamp: string;
  isOwn: boolean;
}

interface ChatPageProps {
  params: Promise<{ friendId: string }>; // note: params is now a Promise
}

export default function ChatPage({ params }: ChatPageProps) {
  const resolvedParams = React.use(params);
  const { friendId } = resolvedParams;
  const [friends, setFriends] = useState<Friend[]>([]);
  const [selectedFriend, setSelectedFriend] = useState(friendId);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  // Fetch friends
  const fetchFriends = async () => {
    try {
      const res = await fetch("/api/friends");
      const data = await res.json();
      setFriends(data.friends);
    } catch (err) {
      console.error(err);
    }
  };

  // Fetch messages for selected friend
  const fetchMessages = async (friendId: string) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/messages/${friendId}`);
      const data = await res.json();
      setMessages(
        data.messages.map((m: any) => ({
          id: m.id,
          content: m.content,
          senderId: m.senderId,
          senderName: m.senderName,
          timestamp: m.timestamp,
          isOwn: m.senderId === data.currentUserId,
        }))
      );
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFriends();
    fetchMessages(friendId);
  }, [friendId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (content: string) => {
    if (!selectedFriend) return;

    try {
      const res = await fetch(`/api/messages/${selectedFriend}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ content }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          id: data.id,
          content: data.content,
          senderId: data.senderId,
          senderName: data.senderName,
          timestamp: data.timestamp,
          isOwn: true,
        },
      ]);
    } catch (err) {
      console.error(err);
    }
  };

  const handleFriendSelect = (newFriendId: string) => {
    setSelectedFriend(newFriendId);
    fetchMessages(newFriendId);
    window.history.pushState({}, "", `/chat/${newFriendId}`);
  };

  const currentFriend = friends.find((f) => f.id === selectedFriend);

  if (!currentFriend) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">Friend not found</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-hero flex relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-animated opacity-30 pointer-events-none" />

      <div className="w-80 hidden md:block border-r bg-gradient-sidebar backdrop-blur-sm relative z-10">
        <FriendsSidebar
          friends={friends}
          selectedFriend={selectedFriend}
          onFriendSelect={handleFriendSelect}
        />
      </div>

      <div className="flex-1 flex flex-col bg-gradient-card backdrop-blur-sm relative z-10">
        <ChatHeader friend={currentFriend} />

        <div className="flex-1 overflow-hidden">
          {loading ? (
            <p className="text-center text-muted-foreground mt-4">
              Loading messages...
            </p>
          ) : (
            <MessageList messages={messages} />
          )}
          <div ref={messagesEndRef} />
        </div>

        <MessageInput onSendMessage={handleSendMessage} />
      </div>
    </div>
  );
}
