"use client";

import { useState, useTransition, type ChangeEvent, type KeyboardEvent } from 'react';
import {
  improveEmailContent,
  type ImproveEmailContentInput,
  type ImproveEmailContentOutput,
} from '@/ai/flows/improve-email-content';
import { sendEmail } from '@/ai/flows/send-email';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

import {
  Mail,
  Users,
  X,
  Rocket,
  Wand2,
  CheckCircle2,
  Trash2,
  Loader2,
} from 'lucide-react';
import { ImproveSuggestionDialog } from './improve-suggestion-dialog';

type AIState = {
  isLoading: boolean;
  suggestion: ImproveEmailContentOutput | null;
  error: string | null;
  dialogOpen: boolean;
};

export function EmailForgePage() {
  const [subject, setSubject] = useState('');
  const [content, setContent] = useState('');
  const [recipients, setRecipients] = useState<string[]>([]);
  const [emailInput, setEmailInput] = useState('');
  const [bulkEmailInput, setBulkEmailInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [sendProgress, setSendProgress] = useState(0);
  const [sentCount, setSentCount] = useState(0);
  const [showSuccess, setShowSuccess] = useState(false);

  const [emailGoal, setEmailGoal] = useState('announcement');
  const [aiState, setAiState] = useState<AIState>({
    isLoading: false,
    suggestion: null,
    error: null,
    dialogOpen: false,
  });

  const [isAIPending, startAITransition] = useTransition();
  const [isSendPending, startSendTransition] = useTransition();

  const { toast } = useToast();

  const isValidEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const handleAddEmail = () => {
    const email = emailInput.trim().toLowerCase();
    if (!email) {
      toast({
        title: 'Heads up!',
        description: 'Please enter an email address.',
        variant: 'default',
      });
      return;
    }
    if (!isValidEmail(email)) {
      toast({
        title: 'Invalid Email',
        description: 'Please enter a valid email address.',
        variant: 'destructive',
      });
      return;
    }
    if (recipients.includes(email)) {
      toast({
        title: 'Duplicate Email',
        description: 'This email is already in your list.',
        variant: 'default',
      });
      return;
    }
    setRecipients([...recipients, email]);
    setEmailInput('');
    toast({ title: 'Email Added', description: `${email} has been added.` });
  };
  
  const handleEmailInputKeydown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddEmail();
    }
  };

  const handleAddBulkEmails = () => {
    const emails = bulkEmailInput.split(/[,\s\n]+/).filter(e => e.trim());
    let addedCount = 0;
    const newRecipients = [...recipients];
    
    emails.forEach(emailStr => {
      const email = emailStr.trim().toLowerCase();
      if (email && isValidEmail(email) && !newRecipients.includes(email)) {
        newRecipients.push(email);
        addedCount++;
      }
    });

    if (addedCount > 0) {
      setRecipients(newRecipients);
      setBulkEmailInput('');
      toast({ title: 'Bulk Add Successful', description: `Added ${addedCount} new email(s).` });
    } else {
      toast({ title: 'No New Emails', description: 'No new valid emails were found to add.' });
    }
  };

  const handleRemoveEmail = (emailToRemove: string) => {
    setRecipients(recipients.filter(email => email !== emailToRemove));
    toast({ title: 'Email Removed', description: `${emailToRemove} has been removed.` });
  };

  const handleClearAll = () => {
    if (recipients.length > 0) {
      setRecipients([]);
      toast({ title: 'List Cleared', description: 'All recipients have been removed.' });
    }
  };

  const handleSend = () => {
    if (!subject) {
      toast({ title: 'Missing Subject', description: 'Please enter a subject line.', variant: 'destructive' });
      return;
    }
    if (!content) {
      toast({ title: 'Empty Message', description: 'Please write your email message.', variant: 'destructive' });
      return;
    }
    if (recipients.length === 0) {
      toast({ title: 'No Recipients', description: 'Please add at least one recipient.', variant: 'destructive' });
      return;
    }

    setIsSending(true);
    setSendProgress(0);
    setSentCount(0);
    setShowSuccess(false);

    startSendTransition(async () => {
      const totalRecipients = recipients.length;
      let successfulSends = 0;
      let firstError: string | null = null;

      for (let i = 0; i < totalRecipients; i++) {
        const result = await sendEmail({
          subject,
          content,
          recipient: recipients[i],
        });

        if (result.success) {
          successfulSends++;
        } else if (!firstError) {
          firstError = result.error || 'An unknown error occurred.';
        }
        
        setSendProgress(((i + 1) / totalRecipients) * 100);
        setSentCount(i + 1);
      }
      
      setIsSending(false);

      if (firstError) {
        toast({
         title: 'An error occurred',
         description: `Failed to send some emails. The server said: ${firstError}`,
         variant: 'destructive',
       });
      }

      if (successfulSends > 0) {
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 6000);
      }
    });
  };

  const handleImproveWithAI = () => {
    if (!subject && !content) {
      toast({
        title: 'Nothing to improve',
        description: 'Please provide a subject or content first.',
        variant: 'destructive',
      });
      return;
    }

    setAiState({ ...aiState, isLoading: true, dialogOpen: true, error: null });

    startAITransition(async () => {
      try {
        const suggestion = await improveEmailContent({ subject, content, goal: emailGoal });
        setAiState(prev => ({ ...prev, isLoading: false, suggestion }));
      } catch (e) {
        setAiState(prev => ({ ...prev, isLoading: false, error: 'Failed to get suggestions. Please try again.' }));
      }
    });
  };

  const acceptAISuggestion = () => {
    if (aiState.suggestion) {
      setSubject(aiState.suggestion.improvedSubject);
      setContent(aiState.suggestion.improvedContent);
      toast({ title: 'Content Updated', description: 'AI suggestions have been applied.' });
    }
    setAiState({ isLoading: false, suggestion: null, error: null, dialogOpen: false });
  };
  
  const closeAIDialog = () => {
    setAiState({ isLoading: false, suggestion: null, error: null, dialogOpen: false });
  }

  const renderRecipientList = () => {
    if (recipients.length === 0) {
      return (
        <div className="text-center text-muted-foreground py-8">
          <Mail className="mx-auto h-12 w-12 text-muted-foreground/50" />
          <p className="font-semibold mt-4">No recipients yet</p>
          <p className="text-sm mt-1">Add emails above to get started.</p>
        </div>
      );
    }
    return (
      <div className="flex flex-wrap gap-2">
        {recipients.map(email => (
          <Badge key={email} variant="secondary" className="text-sm py-1 pl-3 pr-2 gap-1.5 animate-in fade-in">
            {email}
            <button onClick={() => handleRemoveEmail(email)} className="rounded-full hover:bg-muted-foreground/20 p-0.5 transition-colors">
              <X className="h-3.5 w-3.5" />
            </button>
          </Badge>
        ))}
      </div>
    );
  };
  
  const isSendDisabled = isSending || isSendPending;

  return (
    <div className="space-y-10">
      <header className="text-center">
        <h1 className="text-5xl md:text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-primary via-fuchsia-400 to-teal-400 mb-4">
          EmailForge
        </h1>
        <p className="text-lg text-foreground/80 max-w-2xl mx-auto">
          Craft and send personalized emails to multiple recipients with AI-powered assistance.
        </p>
      </header>
      
      <div className="max-w-5xl mx-auto">
        <Card className="p-6 sm:p-8 bg-card/80 backdrop-blur-sm border-white/10 shadow-2xl">
          <div className="space-y-8">
            {/* Step 1: Compose */}
            <section>
              <div className="flex items-center gap-3 mb-4">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 text-white font-bold">1</span>
                <h2 className="text-2xl font-bold">Compose Your Email</h2>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <label htmlFor="subject" className="block text-sm font-semibold mb-2">Subject</label>
                    <Input id="subject" type="text" placeholder="Your email subject" value={subject} onChange={e => setSubject(e.target.value)} />
                  </div>
                  <div>
                    <label htmlFor="goal" className="block text-sm font-semibold mb-2">Email Goal</label>
                    <Select value={emailGoal} onValueChange={setEmailGoal}>
                      <SelectTrigger id="goal" className="w-full">
                        <SelectValue placeholder="Select a goal..." />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="marketing">Marketing</SelectItem>
                        <SelectItem value="announcement">Announcement</SelectItem>
                        <SelectItem value="update">Update</SelectItem>
                        <SelectItem value="feedback">Feedback Request</SelectItem>
                        <SelectItem value="invitation">Invitation</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <div className="space-y-2 lg:row-span-2">
                    <label htmlFor="emailContent" className="block text-sm font-semibold">Message</label>
                    <Textarea
                      id="emailContent"
                      placeholder="Write your message here..."
                      rows={10}
                      value={content}
                      onChange={e => setContent(e.target.value)}
                      className="resize-y"
                    />
                    <div className="text-right">
                       <Button onClick={handleImproveWithAI} disabled={isAIPending}>
                         {isAIPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Wand2 className="mr-2 h-4 w-4" />}
                         Improve with AI
                       </Button>
                    </div>
                </div>
              </div>
            </section>
            
            {/* Step 2: Recipients */}
            <section>
              <div className="flex items-center gap-3 mb-4">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-purple-500 to-pink-500 text-white font-bold">2</span>
                <h2 className="text-2xl font-bold">Add Recipients</h2>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label htmlFor="emailInput" className="block text-sm font-semibold">Add Individual Email</label>
                  <div className="flex gap-2">
                    <Input id="emailInput" type="email" placeholder="someone@example.com" value={emailInput} onChange={e => setEmailInput(e.target.value)} onKeyDown={handleEmailInputKeydown} />
                    <Button onClick={handleAddEmail} className="bg-gradient-to-br from-indigo-500 to-purple-600 hover:opacity-90 transition-opacity">Add</Button>
                  </div>
                  <p className="text-xs text-muted-foreground">Press Enter to add.</p>
                </div>
                 <div className="space-y-2">
                  <label htmlFor="bulkEmails" className="block text-sm font-semibold">Add Multiple Emails</label>
                  <Textarea id="bulkEmails" placeholder="Paste emails separated by commas, spaces, or new lines." rows={3} value={bulkEmailInput} onChange={e => setBulkEmailInput(e.target.value)} className="resize-y" />
                   <Button onClick={handleAddBulkEmails} className="w-full bg-gradient-to-br from-green-500 to-teal-500 hover:opacity-90 transition-opacity">Add All Emails</Button>
                </div>
              </div>
              <div className="mt-6">
                <div className="flex justify-between items-center mb-2">
                  <div className="flex items-center gap-2">
                    <Users className="h-5 w-5 text-muted-foreground" />
                    <h3 className="font-semibold">Recipient List</h3>
                    <Badge variant="outline">{recipients.length}</Badge>
                  </div>
                  {recipients.length > 0 && <Button variant="ghost" size="sm" onClick={handleClearAll} className="text-destructive hover:text-destructive"><Trash2 className="mr-2 h-4 w-4" />Clear All</Button>}
                </div>
                <div className="min-h-[120px] p-4 rounded-lg bg-background border-2 border-dashed">
                  {renderRecipientList()}
                </div>
              </div>
            </section>

            {/* Step 3: Send */}
            <section className="text-center">
               <div className="flex items-center justify-center gap-3 mb-4">
                 <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-green-500 to-teal-500 text-white font-bold">3</span>
                 <h2 className="text-2xl font-bold">Send Your Email</h2>
               </div>
               
               <Button size="lg" onClick={handleSend} disabled={isSendDisabled} className="px-12 py-8 text-lg font-bold bg-gradient-to-br from-indigo-500 to-purple-600 hover:opacity-90 transition-opacity shadow-lg">
                 {isSendDisabled ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <Rocket className="mr-2 h-5 w-5" />}
                 {isSendDisabled ? 'Sending...' : `Send to ${recipients.length} Recipient(s)`}
               </Button>
               
               {isSending && (
                 <div className="mt-6 max-w-md mx-auto">
                   <div className="bg-background rounded-lg p-4 shadow-lg border">
                     <div className="flex justify-between text-sm font-semibold mb-2">
                       <span>Sending emails...</span>
                       <span>{sentCount} / {recipients.length}</span>
                     </div>
                     <Progress value={sendProgress} className="h-2 [&>div]:progress-bar-animated" />
                   </div>
                 </div>
               )}

               {showSuccess && (
                 <div className="mt-6 animate-in fade-in zoom-in-95">
                   <div className="inline-block p-6 bg-green-500/10 border border-green-500/20 rounded-xl">
                     <div className="flex items-center gap-4">
                       <CheckCircle2 className="h-10 w-10 text-green-400" />
                       <div>
                         <div className="text-green-400 font-bold text-xl">Emails Sent!</div>
                         <div className="text-green-400/80">Successfully delivered to {recipients.length} recipients.</div>
                       </div>
                     </div>
                   </div>
                 </div>
               )}
            </section>
          </div>
        </Card>
      </div>

      <ImproveSuggestionDialog
        open={aiState.dialogOpen}
        onOpenChange={closeAIDialog}
        isLoading={aiState.isLoading || isAIPending}
        suggestion={aiState.suggestion}
        original={{ subject, content }}
        onAccept={acceptAISuggestion}
        error={aiState.error}
      />
    </div>
  );
}
