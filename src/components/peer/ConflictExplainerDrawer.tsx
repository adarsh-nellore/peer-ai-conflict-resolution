'use client';

import React, { useEffect, useState } from 'react';
import { useAppContext } from '@/lib/store';
import { mockSources, sourcePassages } from '@/lib/mock-data';
import { PropagationReport } from './PropagationReport';
import { AskStatsAction } from './AskStatsAction';
import { SourceMetadataPanel } from './SourceMetadataPanel';
import { SourceComparisonPanel } from './SourceComparisonPanel';
import { Drawer } from '@/components/layout/Drawer';
import { Stack } from '@/components/layout/Stack';
import { Cluster } from '@/components/layout/Cluster';
import { LinkButton } from '@/components/layout/LinkButton';
import { Heading } from '@/components/typography/Heading';
import { Body } from '@/components/typography/Body';
import { Card } from '@/components/ui/Card';
import { Pill } from '@/components/ui/Pill';
import { Checkbox } from '@/components/ui/Checkbox';
import { Button } from '@/components/ui/Button';
import { IconButton } from '@/components/ui/IconButton';
import { Glyph } from '@/components/ui/Glyph';
import { Tabs } from '@/components/ui/Tabs';
import { Alert } from '@/components/ui/Alert';
import { Textarea } from '@/components/ui/Textarea';
import { FormField } from '@/components/ui/FormField';
import { Select } from '@/components/ui/Select';
import { MetaLabel } from '@/components/ui/MetaLabel';
import { Skeleton } from '@/components/ui/Skeleton';
import { Spinner } from '@/components/ui/Spinner';
import { Hairline } from '@/components/ui/Hairline';
import type { DismissCategory } from '@/lib/types';

const DISMISS_CATEGORY_OPTIONS: { value: DismissCategory; label: string }[] = [
  { value: 'rounding', label: 'Rounding' },
  { value: 'out_of_scope', label: 'Out of scope' },
  { value: 'methodology_resolved_offline', label: 'Methodology resolved offline' },
  { value: 'duplicate', label: 'Duplicate of another conflict' },
  { value: 'other', label: 'Other' },
];

const STATUS_LABEL: Record<string, string> = {
  draft: 'Draft',
  in_review: 'In review',
  approved: 'Approved',
  submitted: 'Submitted',
};

const formatTime = (d: Date) =>
  d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });

const classificationLabel = (type: string) => {
  switch (type) {
    case 'dataset_version':
      return 'Interim vs. Final Dataset';
    case 'timepoint':
      return 'Different Analysis Timepoints';
    case 'methodology':
      return 'Different Analysis Methods';
    default:
      return 'Nature Unclear';
  }
};

export const ConflictExplainerDrawer: React.FC = () => {
  const {
    activeConflictId,
    setActiveConflictId,
    conflicts,
    sections,
    resolveConflict,
    dismissConflict,
    propagationReport,
    closePropagationReport,
  } = useAppContext();

  const conflict = conflicts.find((c) => c.id === activeConflictId);
  const [selectedSourceId, setSelectedSourceId] = useState<string | null>(null);
  const [rationale, setRationale] = useState('');
  const [applyToAll, setApplyToAll] = useState(true);
  const [dismissReason, setDismissReason] = useState('');
  const [dismissCategory, setDismissCategory] = useState<DismissCategory>('other');
  const [mode, setMode] = useState<'resolve' | 'dismiss'>('resolve');
  const [confirmationMsg, setConfirmationMsg] = useState<string | null>(null);
  // PRD §17: ConflictClassifier is lazy-loaded on drawer open. The drawer
  // shows a skeleton until classification metadata "arrives" (~400ms mock).
  const [classificationReady, setClassificationReady] = useState(false);
  // Optimistic commit indicator on Confirm Resolution / Confirm Dismissal.
  const [committing, setCommitting] = useState(false);
  // Audit-log retry spinner state — locks Confirm Resolution while running.
  const [auditRetrying, setAuditRetrying] = useState(false);
  // Mock recovery: once Priya retries the audit log, we flip this true to
  // unlock Confirm Resolution without mutating the underlying conflict record.
  const [auditRetrySucceeded, setAuditRetrySucceeded] = useState(false);
  // Mock recovery for propagation retry — purely surface-level for demo.
  const [propagationRetrying, setPropagationRetrying] = useState(false);

  useEffect(() => {
    if (conflict) {
      setSelectedSourceId(conflict.recommendedSourceId || null);
      setRationale(conflict.recommendationRationale || '');
      setApplyToAll(conflict.affectedSectionIds.length > 1);
      setMode('resolve');
      setDismissReason('');
      setDismissCategory('other');
      setConfirmationMsg(null);
      setCommitting(false);
      setAuditRetrying(false);
      setAuditRetrySucceeded(false);
      setPropagationRetrying(false);
    }
  }, [conflict]);

  useEffect(() => {
    if (!confirmationMsg) return;
    const t = setTimeout(() => setConfirmationMsg(null), 3000);
    return () => clearTimeout(t);
  }, [confirmationMsg]);

  // PRD §17 lazy-load: classification + recommendation arrive ~400ms after
  // the drawer mounts. Reset on every new conflict so the skeleton replays.
  useEffect(() => {
    if (conflict) {
      setClassificationReady(false);
      const t = setTimeout(() => setClassificationReady(true), 400);
      return () => clearTimeout(t);
    }
  }, [conflict]);

  const open = !!activeConflictId || !!propagationReport;
  const showingReport = !!propagationReport;
  const sourceA = conflict ? mockSources[conflict.sourceAId] : null;
  const sourceB = conflict ? mockSources[conflict.sourceBId] : null;

  const handleConfirm = () => {
    if (!conflict) return;
    setCommitting(true);
    if (mode === 'resolve' && selectedSourceId) {
      const picked =
        selectedSourceId === conflict.sourceAId ? sourceA : sourceB;
      resolveConflict(conflict.id, selectedSourceId, rationale, applyToAll);
      setConfirmationMsg(
        `Resolution recorded. Source: ${picked?.title ?? 'selected source'} at ${formatTime(new Date())}.`
      );
    } else if (mode === 'dismiss' && dismissReason.trim() && dismissCategory) {
      dismissConflict(conflict.id, dismissReason, dismissCategory);
      setConfirmationMsg(
        `Dismissal recorded at ${formatTime(new Date())}. Conflict remains flagged in the submission health bar.`
      );
    }
    setTimeout(() => setCommitting(false), 250);
  };

  const handleAuditRetry = () => {
    setAuditRetrying(true);
    setTimeout(() => {
      setAuditRetrying(false);
      setAuditRetrySucceeded(true);
    }, 800);
  };

  const handlePropagationRetry = () => {
    setPropagationRetrying(true);
    setTimeout(() => {
      setPropagationRetrying(false);
    }, 800);
  };

  const handleClose = () => {
    if (showingReport) closePropagationReport();
    else setActiveConflictId(null);
  };

  const isLowConfidence =
    !!conflict &&
    (conflict.confidence === 'low' || conflict.confidence === 'failed');
  const isHardFail = !!conflict && conflict.confidence === 'failed';

  // PRD failure-state branches surface above the normal drawer flow.
  const recoveryState = conflict?.recoveryState ?? null;
  const sourceNotRetrieved = recoveryState === 'source_not_retrieved';
  const auditLogFailed = recoveryState === 'audit_log_failed';
  const propagationFailed = recoveryState === 'propagation_failed';
  // Audit-log retry must succeed before Confirm Resolution unlocks.
  const auditBlocking = auditLogFailed && !auditRetrySucceeded;
  const isStale = !!conflict && conflict.state === 'stale';
  const priorResolution = conflict?.priorResolution ?? null;

  const activeSection = conflict
    ? sections.find((s) => s.id === conflict.sectionId)
    : null;
  const affectedSectionRows = conflict
    ? conflict.affectedSectionIds
        .map((id) => sections.find((s) => s.id === id))
        .filter((s): s is NonNullable<typeof s> => !!s)
    : [];
  const askStatsPrefill =
    conflict && activeSection
      ? `Can you confirm which source is authoritative for ${conflict.valueA}/${conflict.valueB} in ${activeSection.title}?`
      : '';

  const blockedPreview =
    conflict && applyToAll
      ? conflict.affectedSectionIds
          .filter((id) => id !== conflict.sectionId)
          .map((id) => sections.find((s) => s.id === id))
          .filter(
            (s) => s && (s.status === 'in_review' || s.status === 'approved')
          ).length
      : 0;

  if (!open) return null;

  const header = (
    <Cluster justify="between" align="center" wrap={false}>
      <Cluster gap="cozy" align="center" wrap={false}>
        <span
          className={
            showingReport
              ? 'text-green inline-flex'
              : 'text-gold inline-flex'
          }
        >
          <Glyph
            name={showingReport ? 'check' : 'more'}
            size={18}
            strokeWidth={2.5}
          />
        </span>
        <Heading size="h4">
          {showingReport ? 'Propagation Report' : 'Resolve Conflict'}
        </Heading>
      </Cluster>
      <IconButton variant="ghost" size="md" onClick={handleClose} aria-label="Close">
        <Glyph name="x" size={14} strokeWidth={2.5} />
      </IconButton>
    </Cluster>
  );

  const confirmDisabled =
    mode === 'resolve'
      ? isHardFail || !selectedSourceId || auditBlocking
      : !dismissCategory || !dismissReason.trim();

  const helperText = !confirmDisabled
    ? null
    : auditBlocking
    ? 'Retry the audit log to enable Confirm.'
    : mode === 'resolve'
    ? 'Select a source above to enable Confirm.'
    : 'Select a category and provide a reason to enable Confirm.';

  const footer = !showingReport ? (
    <Stack gap="cozy">
      {helperText && (
        <Body size="small" tone="faint" measured={false} className="text-right">{helperText}</Body>
      )}
      <Cluster justify="end" gap="cozy" wrap={false}>
        <Button variant="secondary" size="md" onClick={() => setActiveConflictId(null)}>Cancel</Button>
        <Button
          variant="primary"
          size="md"
          leadingIcon={committing ? <Spinner size="sm" tone="inverse" /> : <Glyph name="check" size={14} strokeWidth={2.5} />}
          onClick={handleConfirm}
          disabled={confirmDisabled || committing}
        >
          {committing ? 'Saving…' : mode === 'resolve' ? 'Confirm Resolution' : 'Confirm Dismissal'}
        </Button>
      </Cluster>
    </Stack>
  ) : undefined;

  return (
    <Drawer
      open={open}
      onClose={handleClose}
      side="right"
      size="lg"
      header={header}
      footer={footer}
      aria-label={showingReport ? 'Propagation Report' : 'Resolve Conflict'}
    >
      {showingReport ? (
        <PropagationReport />
      ) : (
        <Stack gap="hero">
          {/* Stale-state prior-resolution context (PRD §16 row 8) — pinned
              to the very top so Priya sees it before she touches anything. */}
          {conflict && isStale && priorResolution && (
            <Alert
              tone="warning"
              title="Prior resolution may no longer apply"
              body={
                <Stack gap="cozy">
                  <Body size="small" tone="muted" measured={false}>
                    The source has been updated since the writer last resolved this. The previous decision is preserved here for context so you can decide whether it still holds.
                  </Body>
                  <Body size="small" tone="ink" measured={false}>
                    Original decision: {priorResolution.rationale} — chose <strong>{priorResolution.selectedSourceTitle}</strong>, resolved {priorResolution.resolvedAt} by {priorResolution.resolvedBy}.
                  </Body>
                </Stack>
              }
            />
          )}

          {/* Classification + status — grouped tight, kept visually separate
              from the explanation Alert below. Until lazy-load completes
              (PRD §17), we render a 3-line text skeleton. */}
          {conflict && (
            <Stack gap="block">
              <Stack gap="tight">
                <MetaLabel tone="muted">Classification</MetaLabel>
                {classificationReady ? (
                  <Cluster gap="tight" wrap>
                    <Pill variant="filled" size="sm" asStatic>
                      {classificationLabel(conflict.conflictType)}
                    </Pill>
                    <Pill variant="outlined" size="sm" asStatic>
                      Confidence: {conflict.confidence}
                    </Pill>
                    <Pill variant="outlined" size="sm" asStatic>
                      State: {conflict.state}
                    </Pill>
                  </Cluster>
                ) : (
                  <Skeleton variant="text" lines={3} />
                )}
              </Stack>

              {/* Explanation callouts — only after classification "arrives". */}
              {classificationReady && (
                <>
                  {isHardFail && (
                    <Alert
                      tone="danger"
                      title="Source not indexed — manual verification required."
                      body="One of the cited documents is outside the indexed corpus. Resolution is disabled until the source is ingested or Priya verifies authority manually."
                    />
                  )}
                  {!isLowConfidence && (
                    <Alert
                      tone="warning"
                      title={classificationLabel(conflict.conflictType)}
                      body="Two indexed sources disagree on this value. Review the differences below."
                    />
                  )}
                  {isLowConfidence && (
                    <Alert
                      tone="info"
                      title="Classification unavailable."
                      body="The agent could not confidently classify the nature of this discrepancy from indexed metadata. No source is recommended. Compare the raw fields below and pick the authoritative source manually, or ask the stats team."
                    />
                  )}
                </>
              )}
            </Stack>
          )}

          {/* Audit confirmation toast (auto-dismisses after 3s) */}
          {confirmationMsg && (
            <Alert tone="success" body={confirmationMsg} />
          )}

          {/* Recovery branch: audit log write failed. Confirm Resolution is
              locked until Priya retries successfully. */}
          {auditLogFailed && (
            <Alert
              tone="danger"
              title="Audit log write failed"
              body={
                <Stack gap="cozy">
                  <Body size="small" tone="muted" measured={false}>
                    Your resolution wasn't recorded. Retry to commit or come back later.
                  </Body>
                  <Cluster gap="cozy" align="center" wrap>
                    <Button
                      variant="secondary"
                      size="sm"
                      leadingIcon={auditRetrying ? <Spinner size="sm" tone="muted" /> : <Glyph name="check" size={12} strokeWidth={2.5} />}
                      onClick={handleAuditRetry}
                      disabled={auditRetrying || auditRetrySucceeded}
                    >
                      {auditRetrySucceeded ? 'Audit log restored' : auditRetrying ? 'Retrying…' : 'Retry audit log'}
                    </Button>
                    {auditRetrySucceeded && (
                      <Body size="small" tone="muted" measured={false}>Confirm Resolution is unlocked.</Body>
                    )}
                  </Cluster>
                </Stack>
              }
            />
          )}

          {/* Recovery branch: propagation failed mid-confirm. Confirm
              Resolution stays enabled; this surfaces AFTER an attempt. */}
          {propagationFailed && (
            <Alert
              tone="warning"
              title="Propagation incomplete"
              body={
                <Stack gap="cozy">
                  <Body size="small" tone="muted" measured={false}>
                    Draft text update failed for 1 affected section. No partial state applied. Retry?
                  </Body>
                  <Cluster gap="cozy" align="center" wrap>
                    <Button
                      variant="secondary"
                      size="sm"
                      leadingIcon={propagationRetrying ? <Spinner size="sm" tone="muted" /> : <Glyph name="check" size={12} strokeWidth={2.5} />}
                      onClick={handlePropagationRetry}
                      disabled={propagationRetrying}
                    >
                      {propagationRetrying ? 'Retrying propagation…' : 'Retry propagation'}
                    </Button>
                  </Cluster>
                </Stack>
              }
            />
          )}

          {/* Source comparison area — replaced when source_not_retrieved. */}
          {conflict && sourceA && sourceB && sourceNotRetrieved && (
            <Stack gap="block">
              <Heading size="h4">Conflicting Values</Heading>
              <Alert
                tone="warning"
                title="Source passage not yet indexed"
                body="We have the source title and metadata but couldn't retrieve the verbatim passage. You can still pick the authoritative source manually or open the source file directly."
              />
              <Stack gap="cozy">
                {[sourceA, sourceB].map((src) => (
                  <Card key={src.id} variant="outline" padding="sm">
                    <Stack gap="cozy">
                      <Cluster justify="between" align="center" gap="cozy" wrap={false}>
                        <Body size="small" tone="ink" measured={false} className="truncate min-w-0 font-semibold">
                          {src.title}
                        </Body>
                        <Cluster gap="tight" align="center" wrap={false}>
                          <Pill variant="outlined" size="sm" asStatic>{src.version}</Pill>
                          <Pill
                            variant="outlined"
                            size="sm"
                            asStatic
                            className={src.lockStatus === 'final_locked' ? 'text-green border-green' : 'text-gold border-gold'}
                          >
                            {src.lockStatus === 'final_locked' ? 'final, locked' : 'interim'}
                          </Pill>
                        </Cluster>
                      </Cluster>
                      <Cluster gap="cozy" align="center" wrap>
                        <LinkButton
                          href="#"
                          variant="ghost"
                          size="sm"
                          trailingIcon={<Glyph name="arrow-right" size={12} strokeWidth={2.5} />}
                        >
                          Open in indexed corpus
                        </LinkButton>
                        <Button
                          variant={selectedSourceId === src.id ? 'primary' : 'secondary'}
                          size="sm"
                          onClick={() => { setMode('resolve'); setSelectedSourceId(src.id); }}
                        >
                          {selectedSourceId === src.id ? 'Selected' : 'Pick this source'}
                        </Button>
                      </Cluster>
                    </Stack>
                  </Card>
                ))}
              </Stack>
            </Stack>
          )}

          {/* Source Comparison (F-6: SourceComparisonPanel integration) —
              skipped when the passage isn't retrieved. */}
          {conflict && sourceA && sourceB && !sourceNotRetrieved && (
            <Stack gap="block">
              <Heading size="h4">Conflicting Values</Heading>
              <SourceComparisonPanel
                sourceA={sourceA}
                sourceB={sourceB}
                valueA={conflict.valueA}
                valueB={conflict.valueB}
                passageA={sourcePassages[conflict.sourceAId]}
                passageB={sourcePassages[conflict.sourceBId]}
                recommendedSourceId={
                  isLowConfidence ? null : conflict.recommendedSourceId
                }
                selectedSourceId={isHardFail ? null : selectedSourceId}
                onSelect={
                  isHardFail
                    ? undefined
                    : (id) => {
                        setMode('resolve');
                        setSelectedSourceId(id);
                      }
                }
              />

              {/* F-7: Pair rationale tight to the Recommended badge — the
                  Card sits immediately under the comparison panel and reads
                  as attached, not separate. */}
              {!isLowConfidence &&
                conflict.recommendedSourceId &&
                conflict.recommendationRationale && (
                  <Card variant="soft" padding="sm" className="mt-0">
                    <Cluster gap="cozy" align="start" wrap={false}>
                      <span className="mt-0.5 shrink-0 text-coral inline-flex">
                        <Glyph name="check" size={14} strokeWidth={2.5} />
                      </span>
                      <Stack gap="tight" className="flex-1 min-w-0">
                        <MetaLabel tone="muted">
                          Why this source is recommended
                        </MetaLabel>
                        <Body size="small" tone="ink" measured={false}>
                          {conflict.recommendationRationale}
                        </Body>
                      </Stack>
                    </Cluster>
                  </Card>
                )}

              {/* F-20: PFS methodology hint. */}
              {conflict.conflictType === 'methodology' &&
                conflict.confidence === 'low' && (
                  <Alert
                    tone="info"
                    compact
                    body="Numerically similar; methodological difference is in rounding precision (1 decimal vs 2)."
                  />
                )}
            </Stack>
          )}

          {/* Low-confidence: raw source metadata + ask stats */}
          {conflict && sourceA && sourceB && isLowConfidence && (
            <Stack gap="comfortable">
              <Heading size="h4">Source metadata</Heading>
              <SourceMetadataPanel sourceA={sourceA} sourceB={sourceB} />
              <AskStatsAction prefillText={askStatsPrefill} />
            </Stack>
          )}

          {/* Scope — appears before resolution controls per design principle */}
          {conflict && conflict.affectedSectionIds.length > 1 && (
            <Card variant="soft" padding="sm">
              <Cluster gap="cozy" align="start" wrap={false}>
                <span className="mt-0.5 shrink-0 text-muted inline-flex">
                  <Glyph name="more" size={14} strokeWidth={2.5} />
                </span>
                <Stack gap="tight" className="flex-1 min-w-0">
                  <Body size="small" tone="ink" measured={false}>
                    This value appears in{' '}
                    <strong>{conflict.affectedSectionIds.length}</strong>{' '}
                    sections in this submission.
                  </Body>
                  {blockedPreview > 0 && (
                    <Cluster gap="tight" align="center" wrap={false}>
                      <span className="text-gold inline-flex shrink-0">
                        <Glyph name="more" size={12} strokeWidth={2.5} />
                      </span>
                      <Body size="small" tone="muted" measured={false}>
                        {blockedPreview} section
                        {blockedPreview > 1 ? 's are' : ' is'} in review and
                        will require explicit per-section confirmation.
                      </Body>
                    </Cluster>
                  )}
                </Stack>
              </Cluster>
            </Card>
          )}

          {/* Resolve / Dismiss switcher — preceded by a hairline so the
              tabs have visible breathing room above and below. */}
          <Stack gap="block">
            <Hairline style="solid" />
            <Tabs
              size="md"
              value={mode}
              onChange={(v) => setMode(v as 'resolve' | 'dismiss')}
              options={[
                { value: 'resolve', label: 'Resolve' },
                { value: 'dismiss', label: 'Dismiss' },
              ]}
            />

            {mode === 'resolve' ? (
              <Stack gap="block">
                <FormField label="Resolution rationale" htmlFor="conflict-rationale">
                  <Textarea
                    id="conflict-rationale"
                    rows={3}
                    disabled={isHardFail}
                    value={rationale}
                    onChange={(e) => setRationale(e.target.value)}
                    placeholder="Explain why this source was selected..."
                  />
                </FormField>

                {conflict && conflict.affectedSectionIds.length > 1 && (
                  <Stack gap="cozy">
                    <label className="inline-flex items-start gap-2 cursor-pointer">
                      <span className="mt-0.5 shrink-0">
                        <Checkbox
                          checked={applyToAll}
                          onChange={(e) => setApplyToAll(e.target.checked)}
                        />
                      </span>
                      <Body size="small" tone="ink" measured={false}>
                        Apply to all{' '}
                        <strong>{conflict.affectedSectionIds.length}</strong>{' '}
                        affected sections
                      </Body>
                    </label>

                    {applyToAll && affectedSectionRows.length > 0 && (
                      <Card variant="paper" padding="none" className="ml-6">
                        <ul className="divide-y divide-hairline">
                          {affectedSectionRows.map((s) => {
                            const blocked =
                              s.status === 'in_review' ||
                              s.status === 'approved';
                            return (
                              <li key={s.id} className="py-2 px-3">
                                <Cluster justify="between" align="center" gap="cozy" wrap={false}>
                                  <Body size="small" tone="ink" measured={false} className="truncate min-w-0">
                                    {s.title}
                                  </Body>
                                  <Cluster gap="tight" align="center" wrap={false}>
                                    <Pill variant="filled" size="sm" asStatic>
                                      {STATUS_LABEL[s.status] ?? s.status}
                                    </Pill>
                                    {blocked && (
                                      <Pill
                                        variant="outlined"
                                        size="sm"
                                        asStatic
                                        leadingIcon={<Glyph name="more" size={10} strokeWidth={2.5} />}
                                        className="text-gold border-gold"
                                      >
                                        blocked, confirm per section
                                      </Pill>
                                    )}
                                  </Cluster>
                                </Cluster>
                              </li>
                            );
                          })}
                        </ul>
                      </Card>
                    )}
                  </Stack>
                )}
              </Stack>
            ) : (
              <Stack gap="block">
                <Alert
                  tone="info"
                  compact
                  body="Dismissing leaves the draft unchanged. A category and reason are required and the conflict will remain visible in the submission health bar."
                />
                {/* F-8: Dismissal reason category dropdown (persisted on
                    the dismissal record via dismissCategory). */}
                <FormField
                  label="Dismissal category"
                  htmlFor="conflict-dismiss-category"
                  required
                >
                  <Select
                    id="conflict-dismiss-category"
                    value={dismissCategory}
                    onChange={(v) => setDismissCategory(v as DismissCategory)}
                    options={DISMISS_CATEGORY_OPTIONS}
                    placeholder="Select a category"
                  />
                </FormField>
                <FormField
                  label="Dismissal reason"
                  htmlFor="conflict-dismiss-reason"
                  required
                >
                  <Textarea
                    id="conflict-dismiss-reason"
                    rows={3}
                    value={dismissReason}
                    onChange={(e) => setDismissReason(e.target.value)}
                    placeholder="e.g., Rounding difference only, no meaningful discrepancy..."
                  />
                </FormField>
              </Stack>
            )}
            <Hairline style="solid" />
          </Stack>
        </Stack>
      )}
    </Drawer>
  );
};
