import { NextRequest } from "next/server";

export async function GET(
  req: NextRequest,
  { params }: { params: { friendId: string } }
) {
  const { friendId } = params;

  const stream = new ReadableStream({
    start(controller) {
      controller.enqueue(new TextEncoder().encode("retry: 10000\n\n"));

      // 🔹 Example: send a fake message every 5s
      const interval = setInterval(() => {
        const message = JSON.stringify({
          id: Date.now().toString(),
          senderId: friendId,
          senderName: "Friend",
          content: "Hello 👋 " + new Date().toLocaleTimeString(),
          timestamp: new Date().toISOString(),
        });

        controller.enqueue(new TextEncoder().encode(`data: ${message}\n\n`));
      }, 5000);

      // cleanup
      return () => clearInterval(interval);
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}
