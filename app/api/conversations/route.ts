import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  const { userIds } = await req.json(); // [user1, user2, ...]

  const conversation = await prisma.conversation.create({
    data: {
      users: {
        connect: userIds.map((id: string) => ({ id })),
      },
    },
    include: { users: true },
  });

  return NextResponse.json(conversation);
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const userId = searchParams.get("userId");

  if (!userId)
    return NextResponse.json({ error: "Missing userId" }, { status: 400 });

  const conversations = await prisma.conversation.findMany({
    where: { users: { some: { id: userId } } },
    include: {
      users: true,
      messages: { take: 1, orderBy: { createdAt: "desc" } },
    },
  });

  return NextResponse.json(conversations);
}
