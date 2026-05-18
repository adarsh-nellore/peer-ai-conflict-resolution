'use client';

import React from 'react';
import { AlertTriangle, Info } from 'lucide-react';
import { useAppContext } from '@/lib/store';
import { Cluster } from '@/components/layout/Cluster';
import { Button } from '@/components/ui/Button';
import { Hairline } from '@/components/ui/Hairline';
import { MetaLabel } from '@/components/ui/MetaLabel';
import { MetaText } from '@/components/ui/MetaText';

export const SubmissionHealthBar: React.FC = () => {
  const { conflicts } = useAppContext();
  const unresolvedCount = conflicts.filter(
    (c) => c.state === 'detected' || c.state === 'reviewed'
  ).length;
  const dismissedCount = conflicts.filter((c) => c.state === 'dismissed').length;
  const hasUnresolved = unresolvedCount > 0;

  const scrollToFirstConflict = () => {
    const firstConflict = document.querySelector(
      'button[title^="Conflict detected"]'
    ) as HTMLElement | null;
    firstConflict?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  return (
    <div className="h-10 bg-paper border-t border-hairline flex items-center px-6 justify-between shrink-0">
      <Cluster gap="section" align="center" wrap={false}>
        <MetaLabel>Submission Health</MetaLabel>

        <Cluster gap="block" align="center" wrap={false}>
          <Button
            variant="ghost"
            size="sm"
            onClick={scrollToFirstConflict}
            aria-label={`Jump to first unresolved conflict (${unresolvedCount} total)`}
            leadingIcon={<AlertTriangle className="w-4 h-4" />}
            className={hasUnresolved ? 'text-warning' : 'text-faint'}
          >
            {unresolvedCount} unresolved conflicts
          </Button>

          <Hairline orientation="vertical" />

          <Cluster gap="tight" align="center" wrap={false}>
            <Info className="w-4 h-4 text-muted" />
            <MetaText tone="default" size="md">
              {dismissedCount} dismissed
            </MetaText>
          </Cluster>
        </Cluster>
      </Cluster>

      <MetaText tone="faint" size="sm">
        All changes saved automatically
      </MetaText>
    </div>
  );
};
