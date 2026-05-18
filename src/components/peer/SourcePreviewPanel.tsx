'use client';

import React from 'react';
import {
  PanelRightClose,
  PanelRightOpen,
  FileText,
  Lock,
  Clock,
} from 'lucide-react';
import { useAppContext } from '@/lib/store';
import { mockSources, sourcePassages } from '@/lib/mock-data';
import { RightRail } from '@/components/layout/RightRail';
import { Stack } from '@/components/layout/Stack';
import { Cluster } from '@/components/layout/Cluster';
import { Heading } from '@/components/typography/Heading';
import { Body } from '@/components/typography/Body';
import { Card } from '@/components/ui/Card';
import { IconButton } from '@/components/ui/IconButton';
import { Pill } from '@/components/ui/Pill';
import { EmptyState } from '@/components/ui/EmptyState';
import { MetaLabel } from '@/components/ui/MetaLabel';
import { Caption } from '@/components/ui/Caption';

interface SourcePreviewPanelProps {
  collapsed: boolean;
  onToggle: () => void;
  sectionId: string;
}

export const SourcePreviewPanel: React.FC<SourcePreviewPanelProps> = ({
  collapsed,
  onToggle,
  sectionId,
}) => {
  const { focusedChipId, conflicts, activeConflictId } = useAppContext();

  if (activeConflictId) return null;

  const focusedConflict = focusedChipId
    ? conflicts.find(
        (c) => c.chipId === focusedChipId && c.sectionId === sectionId
      )
    : null;

  const sources = focusedConflict
    ? [
        mockSources[focusedConflict.sourceAId],
        mockSources[focusedConflict.sourceBId],
      ]
    : [];

  if (collapsed) {
    return (
      <div className="w-10 border-l border-hairline-strong bg-soft flex flex-col items-center py-3 shrink-0">
        <IconButton
          variant="ghost"
          size="sm"
          aria-label="Expand source preview"
          onClick={onToggle}
        >
          <PanelRightOpen className="w-4 h-4" />
        </IconButton>
        <MetaLabel tone="muted" className="mt-3 [writing-mode:vertical-rl] rotate-180 select-none">
          Source Preview
        </MetaLabel>
      </div>
    );
  }

  const header = (
    <Cluster justify="between" align="center" wrap={false}>
      <MetaLabel tone="muted">
        Source Preview
      </MetaLabel>
      <IconButton
        variant="ghost"
        size="sm"
        aria-label="Collapse source preview"
        onClick={onToggle}
      >
        <PanelRightClose className="w-4 h-4" />
      </IconButton>
    </Cluster>
  );

  return (
    <aside className="w-[320px] border-l border-hairline-strong shrink-0 flex">
      <RightRail header={header}>
        {!focusedConflict ? (
          <div key="empty" className="anim-fade-in">
            <EmptyState
              variant="bare"
              icon={<FileText className="w-5 h-5" />}
              title="No citation selected"
              body="Click any citation chip in the draft to preview its source here."
            />
          </div>
        ) : (
          <Stack key={focusedChipId} gap="block" className="anim-fade-in">
            <Pill
              asStatic
              size="sm"
              className="bg-warning-soft border-warning text-warning"
            >
              Conflict detected · 2 sources
            </Pill>

            {sources.map((src, idx) => (
              <Card key={src.id} variant="outline" padding="md">
                <Stack gap="cozy">
                  <Cluster justify="between" align="center" wrap={false}>
                    <MetaLabel tone="muted">
                      Source {idx === 0 ? 'A' : 'B'}
                    </MetaLabel>
                    <Pill
                      asStatic
                      size="sm"
                      leadingIcon={<Lock className="w-2.5 h-2.5" />}
                      className={
                        src.lockStatus === 'final_locked'
                          ? 'bg-success-soft border-success text-success'
                          : 'bg-warning-soft border-warning text-warning'
                      }
                    >
                      {src.lockStatus === 'final_locked' ? 'Final locked' : 'Interim'}
                    </Pill>
                  </Cluster>
                  <Body size="small" tone="ink" measured={false} className="font-medium leading-snug">
                    {src.title}
                  </Body>
                  <Cluster gap="tight" align="center" wrap={false}>
                    <Clock className="w-3 h-3 text-faint" />
                    <Caption size="sm" tone="muted">
                      {src.analysisTimepoint} · v{src.version}
                    </Caption>
                  </Cluster>
                  <blockquote className="mt-1 text-xs text-ink leading-relaxed border-l-2 border-hairline-strong pl-3 italic">
                    {sourcePassages[src.id]}
                  </blockquote>
                </Stack>
              </Card>
            ))}
          </Stack>
        )}
      </RightRail>
    </aside>
  );
};
