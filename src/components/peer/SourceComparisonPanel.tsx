'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Pill } from '@/components/ui/Pill';
import { Stack } from '@/components/layout/Stack';
import { Cluster } from '@/components/layout/Cluster';
import { Heading } from '@/components/typography/Heading';
import { Body } from '@/components/typography/Body';
import { MetaLabel } from '@/components/ui/MetaLabel';
import { TextLink } from '@/components/ui/TextLink';
import type { SourceDocument } from '@/lib/types';
import { cn } from '@/lib/cn';

/**
 * SourceComparisonPanel (F-6, PRD §14). Two source cards side-by-side
 * comparing a conflicting value. The differing tail (everything after the
 * common prefix between valueA and valueB) is visually highlighted in each
 * card so writers can scan the delta quickly. Presentation-only when
 * `onSelect` is omitted; becomes clickable + ringed when provided.
 *
 * Passages (verbatim quotes) render as blockquote-style muted Body blocks
 * with an expand/collapse toggle when longer than ~200 chars. The
 * recommended source carries a left-border accent stripe + soft tint so the
 * AI's suggestion is scannable before the writer reads either passage.
 */

export interface SourceComparisonPanelProps {
  sourceA: SourceDocument;
  sourceB: SourceDocument;
  valueA: string;
  valueB: string;
  passageA?: string;
  passageB?: string;
  recommendedSourceId?: string | null;
  selectedSourceId?: string | null;
  onSelect?: (sourceId: string) => void;
}

const PASSAGE_EXPAND_THRESHOLD = 200;
const PASSAGE_COLLAPSED_CHARS = 150;

function splitAtCommonPrefix(a: string, b: string) {
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  return { common: a.slice(0, i), tailA: a.slice(i), tailB: b.slice(i) };
}

export function SourceComparisonPanel({
  sourceA, sourceB, valueA, valueB, passageA, passageB,
  recommendedSourceId, selectedSourceId, onSelect,
}: SourceComparisonPanelProps) {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const { common, tailA, tailB } = splitAtCommonPrefix(valueA, valueB);
  const identical = tailA === '' && tailB === '';
  const cards = [
    {
      src: sourceA, tail: tailA, passage: passageA, value: valueA,
      tailBg: 'bg-warning-soft text-warning',
      tailUnderline: 'underline decoration-2 decoration-warning/50',
    },
    {
      src: sourceB, tail: tailB, passage: passageB, value: valueB,
      tailBg: 'bg-success-soft text-success',
      tailUnderline: 'underline decoration-2 decoration-success/50',
    },
  ];
  const clickable = typeof onSelect === 'function';

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
      {cards.map(({ src, tail, tailBg, tailUnderline, passage, value }) => {
        const isRec = recommendedSourceId === src.id;
        const isSel = selectedSourceId === src.id;
        const isFinal = src.lockStatus === 'final_locked';
        const isExpanded = expanded[src.id] === true;
        const isLong = (passage?.length ?? 0) > PASSAGE_EXPAND_THRESHOLD;
        const displayedPassage = passage
          ? (!isLong || isExpanded
              ? passage
              : passage.slice(0, PASSAGE_COLLAPSED_CHARS).trimEnd() + '…')
          : '';
        const Wrap = clickable ? 'button' : 'div';
        return (
          <Wrap
            key={src.id}
            type={clickable ? 'button' : undefined}
            onClick={clickable ? () => onSelect!(src.id) : undefined}
            className={cn('text-left w-full', clickable && 'cursor-pointer')}
          >
            <Card
              variant={isSel ? 'soft' : 'paper'}
              padding="lg"
              className={cn(
                isSel && 'ring-1 ring-coral border-coral',
                isRec && 'border-l-2 border-l-accent bg-accent-soft/30',
              )}
            >
              <Stack gap="cozy">
                <Cluster justify="between" align="center" gap="cozy" wrap={false}>
                  <MetaLabel tone="muted">{src.title}</MetaLabel>
                  {isRec && <Pill variant="accent" size="sm" asStatic>Recommended</Pill>}
                </Cluster>
                <Heading size="h2" className="font-mono tabular-nums">
                  {identical ? value : (
                    <>
                      {common}
                      <span className={cn('px-1 rounded', tailBg, tailUnderline)}>
                        {tail}
                      </span>
                    </>
                  )}
                </Heading>
                <Cluster gap="cozy" align="center">
                  <Body size="small" tone="muted" measured={false}>v{src.version}</Body>
                  <Pill
                    variant="filled"
                    size="sm"
                    asStatic
                    className={isFinal ? 'bg-success-soft text-success' : 'bg-warning-soft text-warning'}
                  >
                    {isFinal ? 'Final Locked' : 'Interim'}
                  </Pill>
                </Cluster>
                <Body size="small" tone="faint" measured={false}>
                  Analysis: {src.analysisTimepoint}
                </Body>
                {passage && (
                  <Stack gap="tight">
                    <Body
                      size="small"
                      tone="muted"
                      measured
                      className="border-l-2 border-hairline-strong pl-3 italic"
                    >
                      &ldquo;{displayedPassage}&rdquo;
                    </Body>
                    {isLong && (
                      <span
                        onClick={(event) => event.stopPropagation()}
                        className="inline-flex"
                      >
                        <TextLink
                          tone="muted"
                          size="sm"
                          onClick={() =>
                            setExpanded((prev) => ({ ...prev, [src.id]: !prev[src.id] }))
                          }
                        >
                          {isExpanded ? 'Show less' : 'Show more'}
                        </TextLink>
                      </span>
                    )}
                  </Stack>
                )}
              </Stack>
            </Card>
          </Wrap>
        );
      })}
    </div>
  );
}
