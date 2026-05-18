'use client';

import React, { useState } from 'react';
import { AlertTriangle, CheckCircle, Info, History, AlertOctagon, Clock } from 'lucide-react';
import { Pill } from '@/components/ui/Pill';
import { Tooltip } from '@/components/ui/Tooltip';
import { Button } from '@/components/ui/Button';
import { useAppContext } from '@/lib/store';

interface CitationChipProps {
  chipId: string;
  sectionId: string;
  defaultLabel?: string;
  scanState?: 'unscanned' | 'scanning' | 'scanned';
}

type ChipTone = 'clean' | 'detected' | 'resolved' | 'dismissed' | 'stale' | 'failed';

const TONE_CLASS: Record<ChipTone, string> = {
  clean:     'bg-success-soft !text-success !border-success/30 hover:bg-success-soft hover:ring-1 hover:ring-success/30',
  detected:  'bg-warning-soft !text-warning !border-warning/40 hover:bg-warning-soft hover:ring-1 hover:ring-warning/30',
  resolved:  'bg-success-soft !text-success !border-success/30 hover:bg-success-soft hover:ring-1 hover:ring-success/30',
  dismissed: 'bg-soft !text-muted !border-hairline-strong hover:bg-soft hover:ring-1 hover:ring-hairline-strong',
  stale:     'bg-warning-soft !text-warning !border-warning/60 hover:bg-warning-soft hover:ring-1 hover:ring-warning/40',
  failed:    'bg-danger-soft !text-danger !border-danger/40 hover:bg-danger-soft hover:ring-1 hover:ring-danger/30',
};

const FOCUS_VISIBLE: Record<ChipTone, string> = {
  clean:     'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-success/60',
  detected:  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-warning/60',
  resolved:  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-success/60',
  dismissed: 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-hairline-strong',
  stale:     'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-warning/60',
  failed:    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-danger/60',
};

const FOCUS_RING: Record<ChipTone, string> = {
  clean:     'ring-2 ring-offset-1 ring-success/40',
  detected:  'ring-2 ring-offset-1 ring-warning/50',
  resolved:  'ring-2 ring-offset-1 ring-success/40',
  dismissed: 'ring-2 ring-offset-1 ring-hairline-strong',
  stale:     'ring-2 ring-offset-1 ring-warning/60',
  failed:    'ring-2 ring-offset-1 ring-danger/50',
};

const TRANSITION = 'transition-all duration-150';

export const CitationChip: React.FC<CitationChipProps> = ({
  chipId,
  sectionId,
  defaultLabel = 'Source',
  scanState = 'scanned',
}) => {
  const { conflicts, setActiveConflictId, focusedChipId, setFocusedChipId } = useAppContext();
  const conflict = conflicts.find((c) => c.chipId === chipId && c.sectionId === sectionId);
  const isFocused = focusedChipId === chipId;
  const [unscannedOpen, setUnscannedOpen] = useState(false);

  // Unscanned/scanning takes priority over conflict-state branching (PRD §12 row 1).
  if (scanState === 'unscanned' || scanState === 'scanning') {
    const handleUnscannedClick = () => {
      setFocusedChipId(chipId);
      setUnscannedOpen((v) => !v);
    };
    return (
      <span className="relative inline-flex" title="This citation is queued for source scan.">
        <Pill
          size="sm"
          leadingIcon={<Clock className="w-3 h-3" />}
          onClick={handleUnscannedClick}
          className={`mx-1 border border-dashed !border-faint bg-soft !text-muted hover:bg-soft hover:ring-1 hover:ring-hairline-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-hairline-strong ${TRANSITION}`}
        >
          Scan pending
        </Pill>
        {unscannedOpen && (
          <span className="absolute z-40 top-full left-0 mt-1.5 glass-card py-2.5 px-3 rounded-lg text-[12.5px] leading-[18px] text-ink max-w-[280px] whitespace-normal inline-flex flex-col gap-2">
            <span>Source scan queued. Background job typically completes within seconds.</span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => console.log('retry scan for chip', chipId)}
            >
              Retry scan
            </Button>
          </span>
        )}
      </span>
    );
  }

  if (!conflict) {
    return (
      <Tooltip content="View source" variant="dark">
        <Pill
          size="sm"
          onClick={() => setFocusedChipId(chipId)}
          className={`mx-1 ${TONE_CLASS.clean} ${FOCUS_VISIBLE.clean} ${TRANSITION} ${isFocused ? FOCUS_RING.clean : ''}`}
        >
          {defaultLabel}
        </Pill>
      </Tooltip>
    );
  }

  const isFailed = conflict.confidence === 'failed';
  const isStale = conflict.state === 'stale';
  const isDetected = !isFailed && !isStale && (conflict.state === 'detected' || conflict.state === 'reviewed');
  const isResolved = conflict.state === 'resolved';
  const isDismissed = conflict.state === 'dismissed';

  const tone: ChipTone = isFailed ? 'failed' : isStale ? 'stale' : isDetected ? 'detected' : isResolved ? 'resolved' : 'dismissed';

  const handleClick = () => {
    setFocusedChipId(chipId);
    if (isDetected || isStale || isFailed) setActiveConflictId(conflict.id);
  };

  const tip = isFailed
    ? 'Source not indexed. Manual verification required.'
    : isStale
      ? 'Source updated after resolution. Re-review.'
      : isDetected
        ? 'Conflict detected. Click to resolve.'
        : conflict.state;

  const icon = isDetected ? <AlertTriangle className="w-3 h-3" />
    : isStale ? <History className="w-3 h-3" />
    : isFailed ? <AlertOctagon className="w-3 h-3" />
    : isResolved ? <CheckCircle className="w-3 h-3" />
    : <Info className="w-3 h-3" />;

  const label = isFailed ? 'Not indexed' : isStale ? 'Re-flagged' : isResolved ? 'Resolved' : isDismissed ? 'Dismissed' : 'Conflict';

  return (
    <Tooltip content={tip} variant="dark">
      <Pill
        size="sm"
        leadingIcon={icon}
        onClick={handleClick}
        className={`mx-1 border ${TONE_CLASS[tone]} ${FOCUS_VISIBLE[tone]} ${TRANSITION} ${isFocused ? FOCUS_RING[tone] : ''} ${(isDetected || isStale || isFailed) ? 'shadow-sm' : ''}`}
      >
        {label}
      </Pill>
    </Tooltip>
  );
};
