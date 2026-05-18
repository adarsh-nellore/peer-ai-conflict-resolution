'use client';

import { useState } from 'react';
import { MessageSquare, Send } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Textarea } from '@/components/ui/Textarea';
import { Stack } from '@/components/layout/Stack';
import { Cluster } from '@/components/layout/Cluster';
import { Body } from '@/components/typography/Body';

interface AskStatsActionProps {
  prefillText: string;
  onSend?: (text: string) => void;
}

export function AskStatsAction({ prefillText, onSend }: AskStatsActionProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [text, setText] = useState(prefillText);

  const handleToggle = () => {
    if (!isOpen) {
      setText(prefillText);
    }
    setIsOpen(!isOpen);
  };

  const handleSend = () => {
    if (onSend) {
      onSend(text);
    } else {
      console.log('[AskStatsAction] message:', text);
    }
    setIsOpen(false);
  };

  if (!isOpen) {
    return (
      <Button
        variant="secondary"
        size="md"
        onClick={handleToggle}
        leadingIcon={<MessageSquare className="w-4 h-4" />}
      >
        Ask stats team
      </Button>
    );
  }

  return (
    <Stack gap="comfortable" className="border border-hairline-strong rounded-md bg-surface-soft p-3">
      <Cluster gap="cozy" align="center" className="text-sm font-medium text-ink">
        <MessageSquare className="w-4 h-4" />
        Ask stats team
      </Cluster>
      <Textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={4}
      />
      <Body size="small" tone="muted" measured={false}>
        This message will be sent to the biostatistics team. They typically respond within one business day.
      </Body>
      <Cluster gap="comfortable" justify="end">
        <Button variant="secondary" size="md" onClick={() => setIsOpen(false)}>
          Cancel
        </Button>
        <Button
          variant="primary"
          size="md"
          onClick={handleSend}
          disabled={!text.trim()}
          leadingIcon={<Send className="w-4 h-4" />}
        >
          Send
        </Button>
      </Cluster>
    </Stack>
  );
}
