// pages/api/socket.ts
import { NextApiRequest } from "next";
import { NextApiResponse } from "next";
import { Server as SocketIOServer } from "socket.io";
import { Server as NetServer } from "http";

// Extend NextApiResponse to include socket server
export type NextApiResponseWithSocket = NextApiResponse & {
  socket: {
    server: NetServer & {
      io: SocketIOServer;
    };
  };
};

// In-memory storage
const messageHistory: Record<string, any[]> = {};
const onlineUsers: Record<string, string> = {};

export default function handler(
  req: NextApiRequest,
  res: NextApiResponseWithSocket
) {
  // Only initialize Socket.io once
  if (!res.socket.server.io) {
    console.log("Initializing Socket.io server...");
    
    const httpServer: NetServer = res.socket.server as any;
    const io = new SocketIOServer(httpServer, {
      path: "/api/socket",
      addTrailingSlash: false
    });
    
    res.socket.server.io = io;

    io.on("connection", (socket) => {
      console.log("Client connected:", socket.id);

      socket.on("authenticate", (userId: string) => {
        onlineUsers[userId] = socket.id;
        console.log(`User ${userId} authenticated`);
        
        socket.broadcast.emit("user_online", userId);
      });

      socket.on("join_chat", (data: { friendId: string; userId: string }) => {
        const roomId = `chat_${[data.userId, data.friendId].sort().join("_")}`;
        socket.join(roomId);
        console.log(`User ${data.userId} joined room ${roomId}`);
        
        // Send message history
        socket.emit("message_history", messageHistory[roomId] || []);
      });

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

        // Store message
        if (!messageHistory[roomId]) messageHistory[roomId] = [];
        messageHistory[roomId].push(message);
        
        // Broadcast to room
        io.to(roomId).emit("receive_message", message);
      });

      socket.on("disconnect", () => {
        console.log("Client disconnected:", socket.id);
        // Clean up user from online users
        const userId = Object.keys(onlineUsers).find(
          key => onlineUsers[key] === socket.id
        );
        if (userId) {
          delete onlineUsers[userId];
          socket.broadcast.emit("user_offline", userId);
        }
      });
    });
  } else {
    console.log("Socket.io already initialized");
  }
  
  res.end();
}