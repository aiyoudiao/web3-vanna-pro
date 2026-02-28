import React from "react";
import ChatInterface from "@/components/ChatInterface";
import TrainingCenter from "@/components/TrainingCenter";
import SchemaViewer from "@/components/SchemaViewer";
import HistorySidebar from "@/components/HistorySidebar";
import { Button } from "@/components/ui/button";
import { Settings, Menu, Database } from "lucide-react";
import { Toaster } from "@/components/ui/sonner";
import { ThemeProvider as NextThemesProvider, useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";

const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <NextThemesProvider attribute="class" defaultTheme="system" enableSystem>
      {children}
    </NextThemesProvider>
  );
};

const ModeToggle = () => {
  const { setTheme, theme } = useTheme();

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
    >
      <Sun className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
      <Moon className="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
      <span className="sr-only">Toggle theme</span>
    </Button>
  );
};

import { cn } from "@/lib/utils";

// ... (other imports and components)

const App: React.FC = () => {
  const [rightPanelOpen, setRightPanelOpen] = React.useState(false);
  const [leftPanelOpen, setLeftPanelOpen] = React.useState(true);

  return (
    <AppProvider>
      <div className="flex h-screen w-full bg-background text-foreground overflow-hidden">
        {/* Left Sidebar (History) */}
        <div
          className={cn(
            "border-r bg-muted/30 flex flex-col transition-all duration-300 ease-in-out overflow-hidden z-10",
            leftPanelOpen ? "w-[300px]" : "w-0 border-r-0",
          )}
        >
          <div className="w-[300px] h-full flex flex-col">
            <HistorySidebar />
          </div>
        </div>

        {/* Main Chat Area */}
        <div className="flex-1 flex flex-col h-full min-w-0">
          <header className="h-14 border-b flex items-center px-4 justify-between bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 shrink-0">
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setLeftPanelOpen(!leftPanelOpen)}
                className="mr-2"
              >
                <Menu className="h-5 w-5" />
              </Button>
              <h1 className="font-semibold text-lg flex items-center gap-2">
                <Database className="h-5 w-5 text-primary" />
                Text-to-SQL Pro
              </h1>
            </div>

            <div className="flex items-center gap-2">
              <ModeToggle />
              <Button
                variant={rightPanelOpen ? "secondary" : "outline"}
                size="sm"
                onClick={() => setRightPanelOpen(!rightPanelOpen)}
              >
                <Settings className="h-4 w-4 mr-2" />
                Console & Training
              </Button>
            </div>
          </header>

          <main className="flex-1 overflow-hidden relative">
            <ChatInterface />
          </main>
        </div>

        {/* Right Panel (Training & Schema) - Resizable / Collapsible */}
        <div
          className={cn(
            "border-l bg-background transition-all duration-300 ease-in-out overflow-hidden flex flex-col shadow-xl z-20",
            rightPanelOpen
              ? "w-[400px] translate-x-0"
              : "w-0 translate-x-full border-l-0",
          )}
        >
          <div className="w-[400px] h-full flex flex-col">
            <div className="p-4 border-b box-border flex items-center justify-between shrink-0">
              <h2 className="font-semibold">Console</h2>
              <Button
                variant="ghost"
                className="h-0"
                size="icon"
                onClick={() => setRightPanelOpen(false)}
              >
                <Menu className="h-4 w-4" />
              </Button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-6">
              <TrainingCenter />
              <SchemaViewer />
            </div>
          </div>
        </div>
      </div>
      <Toaster />
    </AppProvider>
  );
};

export default App;
