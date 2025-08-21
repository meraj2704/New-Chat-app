import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const query = searchParams.get("q") || "";
  const userId = searchParams.get("userId");

  if (!query) {
    return NextResponse.json([], { status: 200 });
  }

  const users = await prisma.user.findMany({
    where: {
      AND: [
        { id: { not: userId ?? "" } }, // don’t show self
        {
          OR: [
            { email: { contains: query, mode: "insensitive" } },
            { name: { contains: query, mode: "insensitive" } },
          ],
        },
      ],
    },
    select: { id: true, name: true, email: true },
  });

  return NextResponse.json(users);
}
