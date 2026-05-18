'use client';

import React from 'react';
import { AlertTriangle, Info } from 'lucide-react';
import { useAppContext } from '@/lib/store';
import { Cluster } from '@/components/layout/Cluster';
import { Button } from '@/components/ui/Button';
import { Hairline } from '@/components/ui/Hairline';
import { MetaLabel } from '@/components/ui/MetaLabel';
import { MetaText } from '@/components/ui/MetaText';
import { Pill } from '@/components/ui/Pill';
import { Spinner } from '@/components/ui/Spinner';
import { Tooltip } from '@/components/ui/Tooltip';

// Mock: in production this would come from a scan-queue store.
const SCAN_PENDING_COUNT = 1;

export const SubmissionHealthBar: React.FC = () => {
  const { conflicts } = useAppContext();
  const unresolvedCount = conflicts.filter(
    (c) => c.state === 'detected' || c.state === 'reviewed'
  ).length;
  const dismissedCount = conflicts.filter((c) => c.state === 'dismissed').length;
  const reviewedCount = conflicts.filter((c) => c.state === 'reviewed').length;
  const detectedCount = conflicts.filter((c) => c.state === 'detected').length;
  const hasUnresolved = unresolvedCount > 0;
  const isScanning = SCAN_PENDING_COUNT > 0;

  const scrollToFirstConflict = () => {
    const firstConflict = document.querySelector(
      'button[title^="Conflict detected"]'
    ) as HTMLElement | null;
    firstConflict?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const readinessTier: 'ready' | 'caution' | 'blocking' =
    unresolvedCount === 0 ? 'ready' : unresolvedCount <= 3 ? 'caution' : 'blocking';

  const readinessClass =
    readinessTier === 'ready'
      ? 'bg-success-soft text-success border-success/30'
      : readinessTier === 'caution'
      ? 'bg-warning-soft text-warning border-warning/30'
      : 'bg-danger-soft text-danger border-danger/30';

  const readinessLabel =
    readinessTier === 'ready'
      ? 'Ready to submit'
      : `${unresolvedCount} blocking submit`;

  const readinessTooltip =
    readinessTier === 'ready' ? (
      <>All citations resolved. No conflicts blocking submission.</>
    ) : (
      <>
        {detectedCount} newly detected · {reviewedCount} reviewed · {dismissedCount}{' '}
        dismissed
      </>
    );

  return (
    <div className="h-10 bg-paper border-t border-hairline flex items-center px-6 justify-between shrink-0">
      <Cluster gap="block" align="center" wrap={false}>
        <MetaLabel>Submission Health</MetaLabel>

        {isScanning && (
          <Cluster gap="tight" align="center" wrap={false}>
            <Spinner size="sm" tone="muted" />
            <MetaText tone="default" size="md">
              Scanning {SCAN_PENDING_COUNT} citation
              {SCAN_PENDING_COUNT === 1 ? '' : 's'}…
            </MetaText>
          </Cluster>
        )}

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

      <Cluster gap="block" align="center" wrap={false}>
        <Tooltip variant="glass" placement="top" content={readinessTooltip}>
          <Pill asStatic variant="filled" className={readinessClass}>
            {readinessLabel}
          </Pill>
        </Tooltip>
        <MetaText tone="faint" size="sm">
          All changes saved automatically
        </MetaText>
      </Cluster>
    </div>
  );
};
