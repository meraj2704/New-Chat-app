import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// TODO: Replace this with your real auth
async function getCurrentUserId() {
  // For testing, return a fixed user id
  return "current-user-id";
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const query = searchParams.get("query");

    if (!query) {
      return NextResponse.json({ users: [] });
    }

    const currentUserId = await getCurrentUserId();

    // Search users by name or email (case-insensitive)
    const users = await prisma.user.findMany({
      where: {
        AND: [
          {
            OR: [
              { name: { contains: query, mode: "insensitive" } },
              { email: { contains: query, mode: "insensitive" } },
            ],
          },
          { id: { not: currentUserId } }, // exclude myself
        ],
      },
      select: {
        id: true,
        name: true,
        email: true,
      },
      take: 10, // limit results
    });

    return NextResponse.json({ users });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Failed to search users" },
      { status: 500 }
    );
  }
}
