'use client';

import React from 'react';
import { Check, Lock, ShieldAlert, ArrowRight } from 'lucide-react';
import { useAppContext } from '@/lib/store';
import { Stack } from '@/components/layout/Stack';
import { Cluster } from '@/components/layout/Cluster';
import { Heading } from '@/components/typography/Heading';
import { Body } from '@/components/typography/Body';
import { MetaLabel } from '@/components/ui/MetaLabel';
import { Card } from '@/components/ui/Card';
import { Pill } from '@/components/ui/Pill';
import { Button } from '@/components/ui/Button';
import { TextLink } from '@/components/ui/TextLink';
import { ActionBar } from '@/components/patterns/ActionBar';
import { DiffViewSideBySide } from '@/components/agent/DiffView';
import { KeyValue } from '@/components/patterns/KeyValue';

export const PropagationReport: React.FC = () => {
  const {
    propagationReport,
    sections,
    conflicts,
    confirmPropagationToBlocked,
    closePropagationReport,
  } = useAppContext();
  const [expandedDiff, setExpandedDiff] = React.useState<string | null>(null);

  if (!propagationReport) return null;
  const { updated, blocked } = propagationReport;
  const sectionTitle = (id: string) =>
    sections.find((s) => s.id === id)?.title ?? id;

  return (
    <Stack gap="block" className="h-full anim-fade-in">
      <div className="flex-1 overflow-y-auto px-6 py-6">
        <Stack gap="section">
          <Stack gap="comfortable">
            <Pill
              variant="outlined"
              size="sm"
              leadingIcon={<Check className="w-3 h-3 text-green" />}
              asStatic
              className="bg-success-soft text-green border-green"
            >
              Resolution recorded
            </Pill>
            <Heading size="h3">Propagation report</Heading>
            <Body size="small" tone="muted">
              Your selection has been applied to draft sections. Any sections
              already in review require explicit per-section confirmation
              before propagation.
            </Body>
          </Stack>

          {/* Reconciliation summary — accounts for current section + propagated + blocked */}
          <Card variant="outline" padding="md" className="bg-paper">
            <Stack gap="cozy">
              <MetaLabel tone="muted">Section reconciliation</MetaLabel>
              <Stack gap="tight">
                <KeyValue
                  orientation="inline"
                  label="Resolved this section"
                  value="1 (current)"
                />
                <KeyValue
                  orientation="inline"
                  label="Auto-propagated to drafts"
                  value={updated.length}
                />
                <KeyValue
                  orientation="inline"
                  label="Blocked — needs per-section confirm"
                  value={blocked.length}
                />
                <KeyValue
                  orientation="inline"
                  label="Total in scope"
                  value={1 + updated.length + blocked.length}
                />
              </Stack>
            </Stack>
          </Card>

          {/* Propagated (auto-applied) */}
          <Stack gap="cozy" as="section">
            <Cluster justify="between" align="center">
              <MetaLabel tone="muted">
                Propagated
              </MetaLabel>
              <Body size="small" tone="muted" measured={false}>
                {updated.length}
              </Body>
            </Cluster>
            {updated.length === 0 ? (
              <Card variant="outline" padding="md" className="border-dashed">
                <Body size="small" tone="muted">
                  No additional sections required updating.
                </Body>
              </Card>
            ) : (
              <Stack gap="cozy">
                {updated.map((u) => (
                  <Card
                    key={u.conflictId}
                    variant="outline"
                    padding="md"
                    className="bg-success-soft border-green"
                  >
                    <Cluster justify="between" align="center" wrap={false}>
                      <Cluster gap="cozy" align="center" wrap={false} className="min-w-0">
                        <span className="w-5 h-5 rounded-full bg-green-soft text-green inline-flex items-center justify-center shrink-0">
                          <Check className="w-3 h-3" />
                        </span>
                        <Body size="small" measured={false} className="truncate">
                          {sectionTitle(u.sectionId)}
                        </Body>
                      </Cluster>
                      <Pill variant="outlined" size="sm" asStatic className="bg-success-soft text-green border-green shrink-0">
                        Applied
                      </Pill>
                    </Cluster>
                  </Card>
                ))}
              </Stack>
            )}
          </Stack>

          {/* Blocked (requires per-section confirmation) */}
          {blocked.length > 0 && (
            <Stack gap="cozy" as="section">
              <Cluster justify="between" align="center">
                <Cluster gap="tight" align="center">
                  <ShieldAlert className="w-3.5 h-3.5 text-warning" />
                  <MetaLabel tone="muted">
                    Blocked — per-section confirmation required
                  </MetaLabel>
                </Cluster>
                <Body size="small" tone="muted" measured={false}>
                  {blocked.length}
                </Body>
              </Cluster>
              <Body size="small" tone="muted">
                These sections are in review or approved. Propagating into
                them changes content that&apos;s already under stakeholder review.
              </Body>
              <Stack gap="cozy">
                {blocked.map((b) => {
                  const conflict = conflicts.find((c) => c.id === b.conflictId);
                  const isExpanded = expandedDiff === b.conflictId;
                  return (
                    <Card
                      key={b.conflictId}
                      variant="outline"
                      padding="md"
                      className="bg-warning-soft border-gold"
                    >
                      <Stack gap="cozy">
                        <Cluster justify="between" align="center" wrap={false}>
                          <Cluster gap="cozy" align="center" wrap={false} className="min-w-0">
                            <span className="w-5 h-5 rounded-full bg-gold-soft text-gold inline-flex items-center justify-center shrink-0">
                              <Lock className="w-3 h-3" />
                            </span>
                            <Stack gap="tight" className="min-w-0">
                              <Body size="small" measured={false} className="truncate">
                                {sectionTitle(b.sectionId)}
                              </Body>
                              <Body size="small" tone="muted" measured={false} className="capitalize">
                                Status: {b.sectionStatus.replace('_', ' ')}
                              </Body>
                            </Stack>
                          </Cluster>
                          <Cluster gap="cozy" align="center" wrap={false} className="shrink-0">
                            {conflict && (
                              <TextLink
                                tone="muted"
                                size="sm"
                                onClick={() => setExpandedDiff(isExpanded ? null : b.conflictId)}
                              >
                                {isExpanded ? 'Hide' : 'Show change'}
                              </TextLink>
                            )}
                            <Button
                              variant="secondary"
                              size="sm"
                              trailingIcon={<ArrowRight className="w-3 h-3" />}
                              onClick={() =>
                                confirmPropagationToBlocked(b.sectionId, b.conflictId)
                              }
                            >
                              Confirm &amp; apply
                            </Button>
                          </Cluster>
                        </Cluster>
                        {isExpanded && conflict && (
                          <DiffViewSideBySide
                            label="Will change"
                            before={conflict.valueA}
                            after={conflict.valueB}
                          />
                        )}
                      </Stack>
                    </Card>
                  );
                })}
              </Stack>
            </Stack>
          )}
        </Stack>
      </div>

      <ActionBar
        variant="sticky-bottom"
        primary={
          <Button variant="primary" size="md" onClick={closePropagationReport}>
            Done
          </Button>
        }
      />
    </Stack>
  );
};
