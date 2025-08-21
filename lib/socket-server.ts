// lib/socket-server.ts
import { NextApiResponseWithSocket } from "@/types";
import { Server as NetServer } from "http";
import { NextApiRequest } from "next";
import { Server as SocketIOServer } from "socket.io";


export const config = {
  api: {
    bodyParser: false,
  },
};

// In-memory storage for demo (replace with database in production)
const messageHistory: Record<string, any[]> = {};
const onlineUsers: Record<string, string> = {};

export default function SocketHandler(
  req: NextApiRequest,
  res: NextApiResponseWithSocket
) {
  if (!res.socket.server.io) {
    console.log("Initializing Socket.io...");
    
    // Create HTTP server and Socket.io server
    const httpServer: NetServer = res.socket.server as any;
    const io = new SocketIOServer(httpServer, {
      path: "/api/socket",
    });
    
    res.socket.server.io = io;

    io.on("connection", (socket) => {
      console.log("User connected:", socket.id);
      
      // Handle user authentication (in real app, verify token)
      socket.on("authenticate", (userId: string) => {
        onlineUsers[userId] = socket.id;
        console.log(`User ${userId} authenticated with socket ${socket.id}`);
        
        // Notify friends that this user is online
        socket.broadcast.emit("user_online", userId);
      });

      // Handle joining a chat room
      socket.on("join_chat", (data: { friendId: string; userId: string }) => {
        const roomId = `chat_${[data.userId, data.friendId].sort().join("_")}`;
        socket.join(roomId);
        console.log(`User ${data.userId} joined room ${roomId}`);
        
        // Send message history for this chat
        if (messageHistory[roomId]) {
          socket.emit("message_history", messageHistory[roomId]);
        } else {
          messageHistory[roomId] = [];
          socket.emit("message_history", []);
        }
      });

      // Handle sending a message
      socket.on("send_message", (data: any) => {
        const roomId = `chat_${[data.senderId, data.receiverId].sort().join("_")}`;
        const message = {
          id: Date.now().toString(),
          content: data.content,
          senderId: data.senderId,
          senderName: data.senderName,
          timestamp: new Date().toISOString(),
          isOwn: false
        };

        // Store message in history
        if (!messageHistory[roomId]) {
          messageHistory[roomId] = [];
        }
        messageHistory[roomId].push(message);
        
        // Broadcast to all users in the room
        io.to(roomId).emit("receive_message", message);
      });

      // Handle leaving a chat
      socket.on("leave_chat", (data: { friendId: string; userId: string }) => {
        const roomId = `chat_${[data.userId, data.friendId].sort().join("_")}`;
        socket.leave(roomId);
        console.log(`User ${data.userId} left room ${roomId}`);
      });

      // Handle disconnect
      socket.on("disconnect", () => {
        // Find user ID for this socket and mark as offline
        const userId = Object.keys(onlineUsers).find(
          key => onlineUsers[key] === socket.id
        );
        
        if (userId) {
          delete onlineUsers[userId];
          // Notify friends that this user is offline
          socket.broadcast.emit("user_offline", userId);
        }
        
        console.log("User disconnected:", socket.id);
      });
    });
  }
  res.end();
}