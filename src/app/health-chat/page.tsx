
import HealthChat from "@/components/chat/HealthChat";
import { MessageSquarePlus } from "lucide-react";

export default function HealthChatPage() {
  return (
    <div className="container max-w-4xl mx-auto py-12 px-4">
      <div className="text-center mb-12">
        <MessageSquarePlus className="mx-auto h-12 w-12 text-primary" />
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          AI Health Chat
        </h1>
        <p className="mt-3 text-lg text-muted-foreground">
          Ask general health-related questions and get informative answers from our AI.
        </p>
      </div>
      <HealthChat />
    </div>
  );
}
