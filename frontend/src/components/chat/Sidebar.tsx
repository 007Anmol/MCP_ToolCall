import {
  Plus, Settings, HelpCircle, LogOut,
  ChevronRight, Shield, Calculator, BarChart2, PiggyBank, FileText, X
} from "lucide-react";
import type { LucideProps } from "lucide-react";
import type { ForwardRefExoticComponent, RefAttributes } from "react";
import userAvatarImg from "@/assets/user-avatar.png";

type LucideIcon = ForwardRefExoticComponent<Omit<LucideProps, "ref"> & RefAttributes<SVGSVGElement>>;

interface ChatHistoryItem {
  id: string;
  title: string;
  icon: LucideIcon;
  time: string;
}

const chatHistory: ChatHistoryItem[] = [
  { id: "1", title: "Term Insurance Advice", icon: Shield, time: "Today" },
  { id: "2", title: "Premium Calculation", icon: Calculator, time: "Yesterday" },
  { id: "3", title: "Policy Comparison", icon: BarChart2, time: "Mon" },
  { id: "4", title: "Retirement Planning", icon: PiggyBank, time: "Sun" },
  { id: "5", title: "Claim Assistance", icon: FileText, time: "Sat" },
];

interface SidebarProps {
  activeChat: string;
  onSelectChat: (id: string) => void;
  onNewChat: () => void;
  isOpen: boolean;
  onClose: () => void;
}

export function Sidebar({ activeChat, onSelectChat, onNewChat, isOpen, onClose }: SidebarProps) {
  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-20 bg-foreground/20 backdrop-blur-sm md:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`
          fixed md:relative z-30 flex flex-col h-full w-[260px] flex-shrink-0
          bg-sidebar border-r border-border
          transition-transform duration-300 ease-in-out
          ${isOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}
        `}
      >
        {/* Logo / Brand */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center shadow-orange">
              <Shield size={16} className="text-primary-foreground" />
            </div>
            <div>
              <p className="text-[13px] font-semibold text-foreground leading-tight">InsureAI</p>
              <p className="text-[10px] text-muted-foreground leading-tight">Advisor Platform</p>
            </div>
          </div>
          <button onClick={onClose} className="md:hidden p-1 rounded-md hover:bg-accent">
            <X size={16} className="text-muted-foreground" />
          </button>
        </div>

        {/* User Profile */}
        <div className="px-4 py-4 border-b border-border">
          <div className="flex items-center gap-3">
            <div className="relative">
              <img
                src={userAvatarImg}
                alt="User Avatar"
                className="w-10 h-10 rounded-full object-cover border-2 border-primary/20"
              />
              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 border-2 border-sidebar rounded-full" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-foreground leading-tight truncate">Rahul Sharma</p>
              <p className="text-[11px] text-muted-foreground leading-tight">Policy Holder</p>
            </div>
            <ChevronRight size={14} className="text-muted-foreground flex-shrink-0" />
          </div>
        </div>

        {/* New Chat Button */}
        <div className="px-4 py-3">
          <button
            onClick={onNewChat}
            className="
              w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg
              bg-primary text-primary-foreground text-sm font-semibold
              shadow-orange hover:bg-primary-hover active:scale-[0.98]
              transition-all duration-200
            "
          >
            <Plus size={16} />
            New Chat
          </button>
        </div>

        {/* Chat History */}
        <div className="flex-1 overflow-y-auto scrollbar-thin px-3 pb-2">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground px-2 mb-2">
            Recent Chats
          </p>
          <nav className="space-y-0.5">
            {chatHistory.map((item) => {
              const Icon = item.icon;
              const isActive = activeChat === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onSelectChat(item.id)}
                  className={`
                    w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left
                    transition-all duration-150 group
                    ${isActive
                      ? "bg-primary/10 text-primary"
                      : "text-foreground hover:bg-muted"
                    }
                  `}
                >
                  <div className={`
                    w-7 h-7 rounded-md flex items-center justify-center flex-shrink-0
                    ${isActive ? "bg-primary/15" : "bg-muted group-hover:bg-accent-grey"}
                    transition-colors duration-150
                  `}>
                    <Icon size={14} className={isActive ? "text-primary" : "text-muted-foreground"} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`text-[13px] font-medium truncate ${isActive ? "text-primary" : "text-foreground"}`}>
                      {item.title}
                    </p>
                    <p className="text-[10px] text-muted-foreground">{item.time}</p>
                  </div>
                  {isActive && <div className="w-1.5 h-1.5 rounded-full bg-primary flex-shrink-0" />}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Divider */}
        <div className="mx-4 h-px bg-border" />

        {/* Bottom Actions */}
        <div className="px-3 py-3 space-y-0.5">
          {[
            { icon: Settings, label: "Settings" },
            { icon: HelpCircle, label: "Help Center" },
          ].map(({ icon: Icon, label }) => (
            <button
              key={label}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left hover:bg-muted transition-colors duration-150"
            >
              <Icon size={15} className="text-muted-foreground" />
              <span className="text-[13px] text-muted-foreground font-medium">{label}</span>
            </button>
          ))}
          <button className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left hover:bg-destructive/10 group transition-colors duration-150">
            <LogOut size={15} className="text-destructive/70 group-hover:text-destructive transition-colors" />
            <span className="text-[13px] text-destructive/70 group-hover:text-destructive font-medium transition-colors">Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}
