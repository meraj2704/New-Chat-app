import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function POST(req: Request) {
  const { requestId } = await req.json()

  const updated = await prisma.friendRequest.update({
    where: { id: requestId },
    data: { status: "ACCEPTED" },
  })

  return NextResponse.json(updated)
}
