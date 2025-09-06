"use client";

import { Button } from "@/components/ui/button";
import { AppLogo } from "@/components/layout/logo";
import { RotateCcw } from "lucide-react";

type AppHeaderProps = {
  onReset: () => void;
  showReset: boolean;
};

export function AppHeader({ onReset, showReset }: AppHeaderProps) {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 max-w-screen-2xl items-center">
        <div className="mr-4 flex">
          <a href="/" className="mr-6 flex items-center space-x-2">
            <AppLogo className="h-6 w-6" />
            <span className="font-bold sm:inline-block">
              Ephemeral Insights
            </span>
          </a>
        </div>
        <div className="flex flex-1 items-center justify-end space-x-2">
          {showReset && (
            <Button variant="ghost" size="sm" onClick={onReset}>
              <RotateCcw className="mr-2 h-4 w-4" />
              Reset
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
