import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { verifyToken } from "@/lib/auth";

export async function GET() {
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
  console.log("user", user);
  if (!user) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
    });
  }

  // Fetch friend requests
  const requests = await prisma.friendRequest.findMany({
    where: { receiverId: user.id },
    include: { sender: true },
  });

  return new Response(JSON.stringify({ requests }), { status: 200 });
}
