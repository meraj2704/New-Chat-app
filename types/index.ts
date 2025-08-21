// types/socket.ts
import type { Server as NetServer } from "http";
import type { NextApiResponse } from "next";
import type { Server as SocketServer } from "socket.io";

export type NextApiResponseWithSocket = NextApiResponse & {
  socket: {
    server: NetServer & {
      io: SocketServer;
    };
  };
};

export interface Message {
  id: string;
  content: string;
  senderId: string;
  senderName: string;
  timestamp: string;
  isOwn: boolean;
}

export interface Friend {
  id: string;
  name: string;
  avatar: string;
  status: "online" | "offline" | "away";
  lastSeen?: string;
}
