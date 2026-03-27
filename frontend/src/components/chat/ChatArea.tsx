import { useEffect, useRef, useState } from "react";
import { Globe, Sparkles, ChevronDown, Menu } from "lucide-react";
import { MessageBubble, TypingIndicator } from "./MessageBubble";
import type { Message } from "./MessageBubble";
import { InputSection } from "./InputSection";
import { askBedrock } from "../../lib/api";

const WELCOME_MESSAGE: Message = {
  id: "welcome",
  role: "assistant",
  content: `Namaste! 👋 I'm your Insurance AI Advisor, here to help you navigate your insurance journey.

I can assist you with:
• Choosing the right insurance plan for you and your family
• Calculating estimated premiums based on your profile
• Comparing policies and their benefits
• Understanding tax benefits under Section 80C & 10(10D)
• Tracking claims and policy renewals

How can I help you today?`,
  timestamp: new Date(),
};



interface ChatAreaProps {
  onToggleSidebar: () => void;
}

export function ChatArea({ onToggleSidebar }: ChatAreaProps) {
  const [messages, setMessages] = useState<Message[]>([WELCOME_MESSAGE]);
  const [isLoading, setIsLoading] = useState(false);
  const [language, setLanguage] = useState("EN");
  const [sessionId, setSessionId] = useState<string | undefined>();
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const handleSend = async (text: string) => {
    const userMsg: Message = {
      id: Date.now().toString(),
      role: "user",
      content: text,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setIsLoading(true);

    try {
      const data = await askBedrock(text, sessionId);
      setSessionId(data.sessionId);
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now().toString(),
          role: "assistant",
          content: data.answer,
          timestamp: new Date(),
        },
      ]);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error";
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now().toString(),
          role: "assistant",
          content: `Sorry, I couldn't reach the AI service. ${message}`,
          timestamp: new Date(),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-card">
      {/* Header */}
      <header className="flex items-center justify-between px-5 py-3.5 border-b border-border bg-card shadow-sm flex-shrink-0">
        <div className="flex items-center gap-3">
          {/* Mobile menu toggle */}
          <button
            onClick={onToggleSidebar}
            className="md:hidden p-1.5 rounded-lg hover:bg-muted text-muted-foreground"
          >
            <Menu size={18} />
          </button>

          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-[15px] font-bold text-foreground">Insurance AI Advisor</h1>
              <span className="flex items-center gap-1 text-[10px] font-semibold text-primary bg-primary/10 px-2 py-0.5 rounded-full">
                <Sparkles size={9} />
                Powered by AI
              </span>
            </div>
            <p className="text-[11px] text-muted-foreground">Ask me anything about insurance</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Online status */}
          <div className="hidden sm:flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            <span className="text-[11px] text-muted-foreground font-medium">Online</span>
          </div>

          {/* Language Selector */}
          <div className="relative">
            <button
              onClick={() => setLanguage(language === "EN" ? "हिंदी" : "EN")}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border hover:bg-muted text-[12px] font-medium text-foreground transition-colors"
            >
              <Globe size={13} className="text-muted-foreground" />
              {language}
              <ChevronDown size={11} className="text-muted-foreground" />
            </button>
          </div>
        </div>
      </header>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto scrollbar-thin px-4 py-5 space-y-5">
        {/* Date chip */}
        <div className="flex justify-center">
          <span className="text-[11px] text-muted-foreground bg-muted px-3 py-1 rounded-full font-medium">
            Today
          </span>
        </div>

        {messages.map((msg) => (
          <MessageBubble key={msg.id} message={msg} />
        ))}

        {isLoading && <TypingIndicator />}

        <div ref={bottomRef} />
      </div>

      {/* Input Section */}
      <InputSection onSend={handleSend} isLoading={isLoading} />
    </div>
  );
}
