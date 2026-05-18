import { Card } from '@/components/ui/Card';
import { Pill } from '@/components/ui/Pill';
import { Stack } from '@/components/layout/Stack';
import { Cluster } from '@/components/layout/Cluster';
import { Heading } from '@/components/typography/Heading';
import { Body } from '@/components/typography/Body';
import { MetaLabel } from '@/components/ui/MetaLabel';
import type { SourceDocument } from '@/lib/types';
import { cn } from '@/lib/cn';

/**
 * SourceComparisonPanel (F-6, PRD §14). Two source cards side-by-side
 * comparing a conflicting value. The differing tail (everything after the
 * common prefix between valueA and valueB) is visually highlighted in each
 * card so writers can scan the delta quickly. Presentation-only when
 * `onSelect` is omitted; becomes clickable + ringed when provided.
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

function splitAtCommonPrefix(a: string, b: string) {
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  return { common: a.slice(0, i), tailA: a.slice(i), tailB: b.slice(i) };
}

export function SourceComparisonPanel({
  sourceA, sourceB, valueA, valueB, passageA, passageB,
  recommendedSourceId, selectedSourceId, onSelect,
}: SourceComparisonPanelProps) {
  const { common, tailA, tailB } = splitAtCommonPrefix(valueA, valueB);
  const identical = tailA === '' && tailB === '';
  const cards = [
    { src: sourceA, tail: tailA, tailCls: 'bg-warning-soft text-warning', passage: passageA, value: valueA },
    { src: sourceB, tail: tailB, tailCls: 'bg-success-soft text-success', passage: passageB, value: valueB },
  ];
  const clickable = typeof onSelect === 'function';

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
      {cards.map(({ src, tail, tailCls, passage, value }) => {
        const isRec = recommendedSourceId === src.id;
        const isSel = selectedSourceId === src.id;
        const isFinal = src.lockStatus === 'final_locked';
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
              padding="md"
              className={isSel ? 'ring-1 ring-coral border-coral' : ''}
            >
              <Stack gap="cozy">
                <Cluster justify="between" align="center" gap="cozy" wrap={false}>
                  <MetaLabel tone="muted">{src.title}</MetaLabel>
                  {isRec && <Pill variant="accent" size="sm" asStatic>Recommended</Pill>}
                </Cluster>
                <Heading size="h2" className="font-mono tabular-nums">
                  {identical ? value : (
                    <>{common}<span className={cn('px-1 rounded', tailCls)}>{tail}</span></>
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
                  <Body
                    size="small"
                    tone="muted"
                    measured={false}
                    className="border-l-2 border-hairline-strong pl-3 italic"
                  >
                    &ldquo;{passage}&rdquo;
                  </Body>
                )}
              </Stack>
            </Card>
          </Wrap>
        );
      })}
    </div>
  );
}
