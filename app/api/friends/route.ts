import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyToken } from "@/lib/auth";
import { cookies } from "next/headers";

export async function GET() {
  const cookieStore = await cookies();
  const token = await cookieStore.get("chat-app-token")?.value;

  if (!token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const user = await verifyToken(token);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Get all friends where either side accepted
  const friends = await prisma.friendRequest.findMany({
    where: {
      OR: [
        { senderId: user.id, status: "ACCEPTED" },
        { receiverId: user.id, status: "ACCEPTED" },
      ],
    },
    include: {
      sender: true,
      receiver: true,
    },
  });

  // Map to friend objects
  const friendList = friends.map((f) => {
    const friendUser = f.senderId === user.id ? f.receiver : f.sender;
    return {
      id: friendUser.id,
      name: friendUser.name,
      avatar: "/default-avatar.png", // replace if you have avatars
      status: "online", // you can track real status if you have
    };
  });

  return NextResponse.json({ friends: friendList });
}
