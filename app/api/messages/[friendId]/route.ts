// app/api/messages/[friendId]/route.ts
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyToken } from "@/lib/auth";
import { cookies } from "next/headers";

export async function GET(
  req: NextRequest,
  { params }: { params: { friendId: string } }
) {
  const cookieStore = await cookies();
  const token = await cookieStore.get("chat-app-token")?.value;

  if (!token)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await verifyToken(token);
  if (!user)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { friendId } = params;

  // Find existing conversation between these two users
  let conversation = await prisma.conversation.findFirst({
    where: {
      users: { some: { id: user.id } },
      AND: { users: { some: { id: friendId } } },
    },
    include: {
      messages: { include: { sender: true }, orderBy: { createdAt: "asc" } },
      users: true,
    },
  });

  // If no conversation exists, return empty messages array
  const messages =
    conversation?.messages.map((msg) => ({
      id: msg.id,
      content: msg.content,
      senderId: msg.senderId,
      senderName: msg.sender.name,
      timestamp: msg.createdAt,
    })) || [];

  return NextResponse.json({
    messages,
    conversationId: conversation?.id || null,
    currentUserId: user.id,
  });
}

export async function POST(
  req: NextRequest,
  { params }: { params: { friendId: string } }
) {
  const cookieStore = await cookies();
  const token = await cookieStore.get("chat-app-token")?.value;

  if (!token)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await verifyToken(token);
  if (!user)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { friendId } = params;
  const { content } = await req.json();

  if (!content || content.trim() === "")
    return NextResponse.json(
      { error: "Message content cannot be empty" },
      { status: 400 }
    );

  // Find existing conversation between users
  let conversation = await prisma.conversation.findFirst({
    where: {
      users: { some: { id: user.id } },
      AND: { users: { some: { id: friendId } } },
    },
  });

  // If no conversation exists, create a new one
  if (!conversation) {
    conversation = await prisma.conversation.create({
      data: {
        users: { connect: [{ id: user.id }, { id: friendId }] },
      },
    });
  }

  // Create the message
  const message = await prisma.message.create({
    data: {
      content,
      senderId: user.id,
      conversationId: conversation.id,
    },
    include: { sender: true },
  });

  return NextResponse.json({
    id: message.id,
    content: message.content,
    senderId: message.senderId,
    senderName: message.sender.name,
    timestamp: message.createdAt,
  });
}
