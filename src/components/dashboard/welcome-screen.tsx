"use client";

import { useRef } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { UploadCloud, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

type WelcomeScreenProps = {
  onFileProcessed: (file: File) => void;
  isLoading: boolean;
};

export function WelcomeScreen({ onFileProcessed, isLoading }: WelcomeScreenProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.type === "text/csv") {
        onFileProcessed(file);
      } else {
        toast({
          variant: "destructive",
          title: "Invalid File Type",
          description: "Please upload a CSV file.",
        });
      }
    }
  };

  const handleButtonClick = () => {
    fileInputRef.current?.click();
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    const file = event.dataTransfer.files?.[0];
    if (file) {
      if (file.type === "text/csv") {
        onFileProcessed(file);
      } else {
         toast({
          variant: "destructive",
          title: "Invalid File Type",
          description: "Please upload a CSV file.",
        });
      }
    }
  };

  return (
    <div className="container mx-auto max-w-2xl">
      <Card className="text-center shadow-lg">
        <CardHeader>
          <CardTitle className="text-3xl font-bold tracking-tight">Ephemeral Insights</CardTitle>
          <CardDescription className="text-lg">
            Your private, client-side financial analysis sandbox.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6 p-8">
          <div
            className="flex h-48 w-full cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-primary/30 bg-primary/5 transition-colors hover:bg-primary/10"
            onClick={handleButtonClick}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
          >
            {isLoading ? (
              <div className="flex flex-col items-center">
                <Loader2 className="h-10 w-10 animate-spin text-primary" />
                <p className="mt-4 text-muted-foreground">Processing your data...</p>
              </div>
            ) : (
              <div className="flex flex-col items-center">
                <UploadCloud className="h-10 w-10 text-primary" />
                <p className="mt-4 font-semibold text-foreground">
                  Click to upload or drag & drop
                </p>
                <p className="text-sm text-muted-foreground">a CSV file</p>
              </div>
            )}
            <Input
              ref={fileInputRef}
              type="file"
              className="hidden"
              onChange={handleFileChange}
              accept=".csv"
              disabled={isLoading}
            />
          </div>
          <div className="space-y-2 text-left text-sm text-muted-foreground">
            <h3 className="font-semibold text-foreground">🔒 Absolute Privacy</h3>
            <p>
              All data is processed and analyzed directly in your browser. Nothing is ever uploaded to a server. When you close this tab, your data vanishes.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
