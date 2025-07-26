"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Loader2, AlertCircle } from 'lucide-react';
import type { ImproveEmailContentOutput } from '@/ai/flows/improve-email-content';

type ImproveSuggestionDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isLoading: boolean;
  suggestion: ImproveEmailContentOutput | null;
  original: { subject: string; content: string };
  onAccept: () => void;
  error: string | null;
};

export function ImproveSuggestionDialog({
  open,
  onOpenChange,
  isLoading,
  suggestion,
  original,
  onAccept,
  error,
}: ImproveSuggestionDialogProps) {
  
  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="flex flex-col items-center justify-center h-64">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
          <p className="mt-4 text-muted-foreground">AI is thinking...</p>
        </div>
      );
    }
    
    if (error) {
       return (
        <div className="flex flex-col items-center justify-center h-64 text-center">
            <AlertCircle className="h-12 w-12 text-destructive" />
            <p className="mt-4 font-semibold text-destructive">An Error Occurred</p>
            <p className="mt-2 text-muted-foreground">{error}</p>
        </div>
       );
    }

    if (suggestion) {
      return (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>AI Explanation</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">{suggestion.explanation}</p>
            </CardContent>
          </Card>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="flex flex-col">
              <CardHeader>
                <CardTitle>Original</CardTitle>
              </CardHeader>
              <CardContent className="flex-grow">
                <ScrollArea className="h-64 pr-4">
                  <h3 className="font-semibold mb-2">Subject:</h3>
                  <p className="text-sm text-muted-foreground mb-4">{original.subject || 'No subject'}</p>
                  <Separator className="my-4" />
                  <h3 className="font-semibold mb-2">Content:</h3>
                  <p className="text-sm text-muted-foreground whitespace-pre-wrap">{original.content || 'No content'}</p>
                </ScrollArea>
              </CardContent>
            </Card>

            <Card className="border-primary flex flex-col">
              <CardHeader>
                <CardTitle>Suggestion</CardTitle>
              </CardHeader>
              <CardContent className="flex-grow">
                 <ScrollArea className="h-64 pr-4">
                  <h3 className="font-semibold mb-2">Subject:</h3>
                  <p className="text-sm text-foreground mb-4">{suggestion.improvedSubject}</p>
                  <Separator className="my-4" />
                  <h3 className="font-semibold mb-2">Content:</h3>
                  <p className="text-sm text-foreground whitespace-pre-wrap">{suggestion.improvedContent}</p>
                 </ScrollArea>
              </CardContent>
            </Card>
          </div>
        </div>
      );
    }
    
    return null;
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl">
        <DialogHeader>
          <DialogTitle>AI-Powered Suggestions</DialogTitle>
          <DialogDescription>
            Here are the AI's suggestions to improve your email.
          </DialogDescription>
        </DialogHeader>
        
        <div className="py-4">
            {renderContent()}
        </div>

        {!isLoading && suggestion && (
          <DialogFooter>
            <Button variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button onClick={onAccept}>Accept Suggestion</Button>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}
