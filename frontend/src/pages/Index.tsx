import { useState } from "react";
import { Sidebar } from "@/components/chat/Sidebar";
import { ChatArea } from "@/components/chat/ChatArea";

const Index = () => {
  const [activeChat, setActiveChat] = useState("1");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleNewChat = () => {
    setActiveChat("new-" + Date.now());
    setSidebarOpen(false);
  };

  const handleSelectChat = (id: string) => {
    setActiveChat(id);
    setSidebarOpen(false);
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-background">
      <Sidebar
        activeChat={activeChat}
        onSelectChat={handleSelectChat}
        onNewChat={handleNewChat}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />
      <ChatArea onToggleSidebar={() => setSidebarOpen(true)} />
    </div>
  );
};

export default Index;
