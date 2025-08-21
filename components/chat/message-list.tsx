"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { format } from "date-fns";

interface Message {
  id: string;
  content: string;
  sender: string;
  senderId: string;
  timestamp: Date;
  isOwn: boolean;
}

interface MessageListProps {
  messages: Message[] | any;
}

export function MessageList({ messages }: MessageListProps) {
  const formatTime = (date: Date) => {
    return format(date, "HH:mm");
  };

  if (messages.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="text-center">
          <p className="text-muted-foreground">No messages yet</p>
          <p className="text-sm text-muted-foreground mt-1">
            Start a conversation!
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-4">
      {messages.map((message: any, index: number) => {
        const showAvatar =
          index === 0 || messages[index - 1].senderId !== message.senderId;
        const showTimestamp =
          index === messages.length - 1 ||
          messages[index + 1].senderId !== message.senderId;

        return (
          <div
            key={message.id}
            className={cn(
              "flex items-end space-x-2",
              message.isOwn && "flex-row-reverse space-x-reverse"
            )}
          >
            {/* Avatar */}
            <div className="flex-shrink-0">
              {showAvatar && !message.isOwn ? (
                <Avatar className="h-8 w-8">
                  <AvatarImage src="/placeholder.svg" alt={message.sender} />
                  <AvatarFallback className="bg-primary/10 text-primary text-xs">
                    {message.sender
                      ? message.sender
                          .split(" ")
                          .map((n: any) => n[0])
                          .join("")
                      : "?"}
                  </AvatarFallback>
                </Avatar>
              ) : (
                <div className="h-8 w-8" />
              )}
            </div>

            {/* Message bubble */}
            <div
              className={cn(
                "flex flex-col",
                message.isOwn ? "items-end" : "items-start"
              )}
            >
              <div
                className={cn(
                  "max-w-xs lg:max-w-md px-4 py-2 rounded-2xl",
                  message.isOwn
                    ? "bg-primary text-primary-foreground rounded-br-md"
                    : "bg-muted text-muted-foreground rounded-bl-md"
                )}
              >
                <p className="text-sm leading-relaxed">{message.content}</p>
              </div>

              {/* Timestamp */}
              {showTimestamp && (
                <span className="text-xs text-muted-foreground mt-1 px-2">
                  {formatTime(message.timestamp)}
                </span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
