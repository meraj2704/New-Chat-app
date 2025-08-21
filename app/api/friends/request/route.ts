import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";
import { verifyToken } from "@/lib/auth";

// TODO: replace with real auth
async function getCurrentUserId() {
  return "current-user-id"; // mock for now
}

export async function POST(req: Request) {
  try {
    const cookieStore = await cookies(); // no await
    const token = await cookieStore.get("chat-app-token")?.value; // .get works directly
    console.log("token", token);
    if (!token) {
      console.log("error from here");
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
      });
    }

    // Verify token
    const user = await verifyToken(token);

    if (!user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
      });
    }
    const { userId } = await req.json();

    if (!userId) {
      return NextResponse.json(
        { error: "Receiver ID is required" },
        { status: 400 }
      );
    }
    if (userId === user?.id) {
      return NextResponse.json(
        { error: "You cannot send a request to yourself" },
        { status: 400 }
      );
    }

    // Check if request already exists
    const existing = await prisma.friendRequest.findFirst({
      where: {
        OR: [
          { senderId: user?.id, receiverId: userId },
          { senderId: userId, receiverId: user?.id },
        ],
      },
    });

    if (existing) {
      return NextResponse.json(
        { error: "Request already exists" },
        { status: 400 }
      );
    }

    // Create new request
    const request = await prisma.friendRequest.create({
      data: {
        senderId: user?.id,
        receiverId: userId,
      },
      include: {
        sender: { select: { id: true, name: true, email: true } },
        receiver: { select: { id: true, name: true, email: true } },
      },
    });

    return NextResponse.json({ request });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Failed to send request" },
      { status: 500 }
    );
  }
}
