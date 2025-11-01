
"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { useState, useRef, useEffect } from "react";
import { Loader2, Send, Sparkles, User, Bot } from "lucide-react";
import { askHealthQuestion } from "@/ai/flows/health-chat-flow";
import { ScrollArea } from "../ui/scroll-area";
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { cn } from "@/lib/utils";

const formSchema = z.object({
  query: z.string().min(1, "Message cannot be empty."),
});

type Message = {
  role: 'user' | 'model';
  content: string;
};

export default function HealthChat() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  
  const placeholderImage = PlaceHolderImages.find(img => img.id === 'chat-placeholder');

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      query: "",
    },
  });

  useEffect(() => {
    if (scrollAreaRef.current) {
        // A workaround to scroll to the bottom of the scroll area.
        // The value of scrolltop is set to a very large number.
        scrollAreaRef.current.children[1].scrollTop = 999999;
    }
  }, [messages]);

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!user) {
      toast({ variant: "destructive", title: "Authentication Error", description: "You must be logged in to use the chat." });
      return;
    }
    setIsLoading(true);
    
    const userMessage: Message = { role: 'user', content: values.query };
    setMessages(prev => [...prev, userMessage]);
    form.reset();

    try {
      const history = messages.slice(); // a copy of the messages
      
      const aiResult = await askHealthQuestion({
        query: values.query,
        history,
      });

      const modelMessage: Message = { role: 'model', content: aiResult.answer };
      setMessages(prev => [...prev, modelMessage]);

    } catch (error: any) {
      console.error("Health chat failed:", error);
      toast({ variant: "destructive", title: "Chat Failed", description: "The AI could not respond. Please try again." });
      // Remove the user's message if the API fails
      setMessages(prev => prev.slice(0, -1));
    } finally {
      setIsLoading(false);
    }
  }

  const renderMessageContent = (content: string) => {
    const parts = content.split('---');
    const mainContent = parts[0];
    const disclaimer = parts[1];

    return (
        <div>
            <p className="whitespace-pre-wrap">{mainContent.trim()}</p>
            {disclaimer && (
                <p className="mt-4 pt-4 border-t border-border/50 text-xs text-muted-foreground italic">{disclaimer.trim()}</p>
            )}
        </div>
    );
  }

  return (
    <Card className="h-[70vh] flex flex-col">
      <CardHeader>
        {/* Header content can go here if needed */}
      </CardHeader>
      <CardContent className="flex-grow overflow-hidden">
        <ScrollArea className="h-full" ref={scrollAreaRef}>
          <div className="space-y-6 pr-4">
            {messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground">
                    {placeholderImage && <Image src={placeholderImage.imageUrl} alt="Chat placeholder" width={200} height={200} className="mb-4 rounded-full" data-ai-hint={placeholderImage.imageHint}/>}
                    <h3 className="text-lg font-semibold text-foreground">Sehat AI Chat</h3>
                    <p>Ask me about general health topics, symptoms, or medications.</p>
                    <p className="text-xs mt-4">For example: "What are the symptoms of dehydration?"</p>
                </div>
            ) : (
              messages.map((message, index) => (
                <div key={index} className={cn("flex items-start gap-3", message.role === 'user' ? 'justify-end' : 'justify-start')}>
                  {message.role === 'model' && (
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                        <Bot className="w-5 h-5 text-primary" />
                    </div>
                  )}
                  <div className={cn("p-3 rounded-lg max-w-[80%]", message.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted')}>
                    {renderMessageContent(message.content)}
                  </div>
                  {message.role === 'user' && (
                     <div className="flex-shrink-0 w-8 h-8 rounded-full bg-muted flex items-center justify-center">
                        <User className="w-5 h-5 text-muted-foreground" />
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </ScrollArea>
      </CardContent>
      <CardFooter className="pt-6 border-t">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="w-full flex items-center gap-2">
            <FormField
              control={form.control}
              name="query"
              render={({ field }) => (
                <FormItem className="flex-grow">
                  <FormControl>
                    <Input placeholder="Ask a health question..." {...field} disabled={isLoading} autoComplete="off" />
                  </FormControl>
                </FormItem>
              )}
            />
            <Button type="submit" disabled={isLoading} size="icon" aria-label="Send message">
              {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
            </Button>
          </form>
        </Form>
      </CardFooter>
    </Card>
  );
}
