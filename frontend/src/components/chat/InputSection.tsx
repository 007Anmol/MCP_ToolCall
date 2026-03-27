import { Mic, Send, Paperclip, Calculator, BarChart2, Upload, BadgePercent } from "lucide-react";
import { useState, useRef } from "react";
import type { KeyboardEvent } from "react";

interface InputSectionProps {
  onSend: (message: string) => void;
  isLoading: boolean;
}

const quickActions = [
  { icon: Calculator, label: "Calculate Premium" },
  { icon: BarChart2, label: "Compare Plans" },
  { icon: Upload, label: "Upload Policy PDF" },
  { icon: BadgePercent, label: "Tax Benefits" },
];

export function InputSection({ onSend, isLoading }: InputSectionProps) {
  const [input, setInput] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSend = () => {
    const trimmed = input.trim();
    if (!trimmed || isLoading) return;
    onSend(trimmed);
    setInput("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleInput = () => {
    const ta = textareaRef.current;
    if (!ta) return;
    ta.style.height = "auto";
    ta.style.height = Math.min(ta.scrollHeight, 120) + "px";
  };

  const handleQuickAction = (label: string) => {
    onSend(label);
  };

  return (
    <div className="border-t border-border bg-card px-4 pt-3 pb-4">
      {/* Quick Action Chips */}
      <div className="flex gap-2 mb-3 overflow-x-auto pb-1 scrollbar-thin">
        {quickActions.map(({ icon: Icon, label }) => (
          <button
            key={label}
            onClick={() => handleQuickAction(label)}
            disabled={isLoading}
            className="
              flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5
              rounded-full border border-border bg-muted/50
              text-[12px] font-medium text-muted-foreground
              hover:border-primary hover:text-primary hover:bg-primary/5
              transition-all duration-150 disabled:opacity-50
            "
          >
            <Icon size={12} />
            {label}
          </button>
        ))}
      </div>

      {/* Input Row */}
      <div className="flex items-end gap-2 rounded-xl border border-border bg-background p-2 shadow-sm focus-within:border-primary/60 focus-within:shadow-orange/20 focus-within:shadow-md transition-all duration-200">
        {/* Attachment */}
        <button className="p-2 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors flex-shrink-0">
          <Paperclip size={16} />
        </button>

        {/* Textarea */}
        <textarea
          ref={textareaRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          onInput={handleInput}
          placeholder="Ask about insurance plans, premiums, or coverage..."
          rows={1}
          disabled={isLoading}
          className="
            flex-1 resize-none bg-transparent text-[14px] text-foreground
            placeholder:text-muted-foreground outline-none
            py-1.5 px-1 min-h-[36px] max-h-[120px]
            scrollbar-thin disabled:opacity-60
          "
        />

        {/* Mic */}
        <button className="p-2 rounded-lg hover:bg-muted text-muted-foreground hover:text-primary transition-colors flex-shrink-0">
          <Mic size={16} />
        </button>

        {/* Send */}
        <button
          onClick={handleSend}
          disabled={!input.trim() || isLoading}
          className="
            p-2 rounded-lg bg-primary text-primary-foreground flex-shrink-0
            hover:bg-primary-hover disabled:opacity-40 disabled:cursor-not-allowed
            shadow-orange transition-all duration-200 active:scale-95
          "
        >
          <Send size={16} />
        </button>
      </div>

      <p className="text-[10px] text-muted-foreground text-center mt-2">
        InsureAI may make mistakes. Please verify important policy details.
      </p>
    </div>
  );
}
