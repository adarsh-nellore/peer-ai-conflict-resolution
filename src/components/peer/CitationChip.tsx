'use client';

import React from 'react';
import { AlertTriangle, CheckCircle, Info, History, AlertOctagon } from 'lucide-react';
import { Pill } from '@/components/ui/Pill';
import { Tooltip } from '@/components/ui/Tooltip';
import { useAppContext } from '@/lib/store';

interface CitationChipProps {
  chipId: string;
  sectionId: string;
  defaultLabel?: string;
}

type ChipTone = 'clean' | 'detected' | 'resolved' | 'dismissed' | 'stale' | 'failed';

const TONE_CLASS: Record<ChipTone, string> = {
  clean:     'bg-success-soft !text-success !border-success/30 hover:brightness-95',
  detected:  'bg-warning-soft !text-warning !border-warning/40 hover:brightness-95',
  resolved:  'bg-success-soft !text-success !border-success/30 hover:brightness-95',
  dismissed: 'bg-soft !text-muted !border-hairline-strong hover:brightness-95',
  stale:     'bg-warning-soft !text-warning !border-warning/60 hover:brightness-95',
  failed:    'bg-danger-soft !text-danger !border-danger/40 hover:brightness-95',
};

const FOCUS_RING: Record<ChipTone, string> = {
  clean:     'ring-2 ring-offset-1 ring-success/40',
  detected:  'ring-2 ring-offset-1 ring-warning/50',
  resolved:  'ring-2 ring-offset-1 ring-success/40',
  dismissed: 'ring-2 ring-offset-1 ring-hairline-strong',
  stale:     'ring-2 ring-offset-1 ring-warning/60',
  failed:    'ring-2 ring-offset-1 ring-danger/50',
};

export const CitationChip: React.FC<CitationChipProps> = ({
  chipId,
  sectionId,
  defaultLabel = 'Source',
}) => {
  const { conflicts, setActiveConflictId, focusedChipId, setFocusedChipId } = useAppContext();
  const conflict = conflicts.find((c) => c.chipId === chipId && c.sectionId === sectionId);
  const isFocused = focusedChipId === chipId;

  if (!conflict) {
    return (
      <Tooltip content="View source" variant="dark">
        <Pill
          size="sm"
          onClick={() => setFocusedChipId(chipId)}
          className={`mx-1 ${TONE_CLASS.clean} ${isFocused ? FOCUS_RING.clean : ''}`}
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
        className={`mx-1 border ${TONE_CLASS[tone]} ${isFocused ? FOCUS_RING[tone] : ''} ${(isDetected || isStale || isFailed) ? 'shadow-sm' : ''}`}
      >
        {label}
      </Pill>
    </Tooltip>
  );
};
