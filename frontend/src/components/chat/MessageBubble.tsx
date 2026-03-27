import { PlanCard } from "./PlanCard";
import aiAvatarImg from "@/assets/ai-avatar.png";

export type MessageRole = "assistant" | "user";

export interface Message {
  id: string;
  role: MessageRole;
  content: string;
  timestamp: Date;
  planCard?: {
    title: string;
    subtitle: string;
    coverage: string;
    premium: string;
    frequency: string;
    benefits: string[];
    tag?: string;
  };
}

interface MessageBubbleProps {
  message: Message;
}

function formatTime(date: Date) {
  return date.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true });
}

function parseContent(content: string) {
  // Split by newlines and detect bullet points
  const lines = content.split("\n");
  const elements: React.ReactNode[] = [];
  let bulletBuffer: string[] = [];

  const flushBullets = (key: string) => {
    if (bulletBuffer.length > 0) {
      elements.push(
        <ul key={`ul-${key}`} className="mt-1.5 space-y-1 pl-1">
          {bulletBuffer.map((b, i) => (
            <li key={i} className="flex items-start gap-2 text-[13px]">
              <span className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 flex-shrink-0" />
              <span>{b}</span>
            </li>
          ))}
        </ul>
      );
      bulletBuffer = [];
    }
  };

  lines.forEach((line, idx) => {
    const trimmed = line.trim();
    if (!trimmed) {
      flushBullets(`empty-${idx}`);
      return;
    }
    if (trimmed.startsWith("• ") || trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
      bulletBuffer.push(trimmed.slice(2).trim());
    } else if (/^\d+\.\s/.test(trimmed)) {
      bulletBuffer.push(trimmed.replace(/^\d+\.\s/, "").trim());
    } else {
      flushBullets(`before-${idx}`);
      elements.push(
        <p key={`p-${idx}`} className="text-[13px] leading-relaxed">
          {trimmed}
        </p>
      );
    }
  });
  flushBullets("end");

  return elements;
}

export function MessageBubble({ message }: MessageBubbleProps) {
  const isAssistant = message.role === "assistant";

  if (isAssistant) {
    return (
      <div className="flex items-start gap-3 animate-fade-in">
        {/* Avatar */}
        <div className="flex-shrink-0 w-8 h-8 rounded-full overflow-hidden border-2 border-primary/20 shadow-sm">
          <img src={aiAvatarImg} alt="AI" className="w-full h-full object-cover" />
        </div>

        {/* Bubble */}
        <div className="flex-1 max-w-[80%]">
          <p className="text-[11px] font-semibold text-primary mb-1">Insurance AI Advisor</p>
          <div className="rounded-xl rounded-tl-sm bg-bubble-assistant border border-border/50 px-4 py-3 shadow-sm">
            <div className="space-y-1.5 text-foreground">
              {parseContent(message.content)}
            </div>
            {message.planCard && <PlanCard plan={message.planCard} />}
          </div>
          <p className="text-[10px] text-muted-foreground mt-1 ml-1">{formatTime(message.timestamp)}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-start gap-3 flex-row-reverse animate-slide-in-right">
      {/* Avatar */}
      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-secondary-foreground text-[12px] font-bold flex-shrink-0 shadow-sm">
        RS
      </div>

      {/* Bubble */}
      <div className="flex-1 max-w-[75%] flex flex-col items-end">
        <p className="text-[11px] font-semibold text-muted-foreground mb-1">You</p>
        <div className="rounded-xl rounded-tr-sm bg-primary text-primary-foreground px-4 py-3 shadow-orange">
          <p className="text-[13px] leading-relaxed">{message.content}</p>
        </div>
        <p className="text-[10px] text-muted-foreground mt-1 mr-1">{formatTime(message.timestamp)}</p>
      </div>
    </div>
  );
}

export function TypingIndicator() {
  return (
    <div className="flex items-start gap-3 animate-fade-in">
      <div className="flex-shrink-0 w-8 h-8 rounded-full overflow-hidden border-2 border-primary/20 shadow-sm">
        <img src={aiAvatarImg} alt="AI" className="w-full h-full object-cover" />
      </div>
      <div className="rounded-xl rounded-tl-sm bg-bubble-assistant border border-border/50 px-4 py-3 shadow-sm">
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-primary/50 animate-typing-1" />
          <span className="w-2 h-2 rounded-full bg-primary/50 animate-typing-2" />
          <span className="w-2 h-2 rounded-full bg-primary/50 animate-typing-3" />
        </div>
      </div>
    </div>
  );
}
