'use client';

import React from 'react';
import {
  PanelRightClose,
  PanelRightOpen,
  Lock,
  Clock,
  ShieldCheck,
} from 'lucide-react';
import { useAppContext } from '@/lib/store';
import { mockSources, sourcePassages } from '@/lib/mock-data';
import { RightRail } from '@/components/layout/RightRail';
import { Stack } from '@/components/layout/Stack';
import { Cluster } from '@/components/layout/Cluster';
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

  // Conflicts belonging to the section currently in view. Used both for the
  // "Sources in this section" list and the "all clean" celebration gate.
  const sectionConflicts = React.useMemo(
    () => conflicts.filter((c) => c.sectionId === sectionId),
    [conflicts, sectionId]
  );

  // Unique source IDs cited across this section's conflicts, in stable order
  // of first appearance.
  const sectionSourceIds = React.useMemo(() => {
    const seen = new Set<string>();
    const ordered: string[] = [];
    for (const c of sectionConflicts) {
      for (const sid of [c.sourceAId, c.sourceBId]) {
        if (sid && !seen.has(sid) && mockSources[sid]) {
          seen.add(sid);
          ordered.push(sid);
        }
      }
    }
    return ordered;
  }, [sectionConflicts]);

  // Section is "clean" when no conflicts are still in active review states.
  // Chips default to scanned in the seed store, so unscanned chips collapse
  // to the same predicate (zero active conflicts).
  const unresolvedCount = sectionConflicts.filter(
    (c) => c.state === 'detected' || c.state === 'reviewed'
  ).length;
  const sectionIsClean = unresolvedCount === 0;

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
            {sectionIsClean ? (
              <EmptyState
                variant="bare"
                icon={<ShieldCheck className="w-5 h-5 text-success" />}
                title="All citations clean"
                body="No conflicts detected in this section. Submit when you're ready."
              />
            ) : (
              <Stack gap="cozy">
                <MetaLabel tone="muted">Sources in this section</MetaLabel>
                {sectionSourceIds.map((sid) => {
                  const src = mockSources[sid];
                  const isFinal = src.lockStatus === 'final_locked';
                  const tone = isFinal
                    ? 'bg-success-soft border-success text-success'
                    : 'bg-warning-soft border-warning text-warning';
                  return (
                    <Card key={src.id} variant="outline" padding="md">
                      <Stack gap="cozy">
                        <Cluster justify="between" align="center" wrap={false}>
                          <MetaLabel tone="muted">
                            {isFinal ? 'Final source' : 'Interim source'}
                          </MetaLabel>
                          <Pill
                            asStatic
                            size="sm"
                            leadingIcon={<Lock className="w-2.5 h-2.5" />}
                            className={tone}
                          >
                            {isFinal ? 'Final locked' : 'Interim'}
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
                      </Stack>
                    </Card>
                  );
                })}
              </Stack>
            )}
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
