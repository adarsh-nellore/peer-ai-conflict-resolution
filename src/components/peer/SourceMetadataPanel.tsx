import { Lock } from 'lucide-react';
import type { SourceDocument } from '@/lib/types';
import { Card } from '@/components/ui/Card';
import { Pill } from '@/components/ui/Pill';
import { Stack } from '@/components/layout/Stack';
import { Cluster } from '@/components/layout/Cluster';
import { Body } from '@/components/typography/Body';
import { KeyValue } from '@/components/patterns/KeyValue';

interface SourceMetadataPanelProps {
  sourceA: SourceDocument;
  sourceB: SourceDocument;
}

function formatDate(str: string | null): string {
  if (!str) return 'Not indexed';
  return new Date(str).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function SourceCard({ src }: { src: SourceDocument }) {
  const isLocked = src.lockStatus === 'final_locked';
  const pillClass = isLocked
    ? 'bg-success-soft text-success border-transparent'
    : 'bg-warning-soft text-warning border-transparent';

  return (
    <Card variant="outline" padding="md">
      <Stack gap="comfortable">
        <Cluster justify="between" align="start" gap="cozy" wrap={false}>
          <Body size="small" tone="ink" measured={false} className="font-medium truncate min-w-0">
            {src.title}
          </Body>
          <Pill
            asStatic
            size="sm"
            leadingIcon={<Lock className="w-3 h-3" />}
            className={pillClass}
          >
            {isLocked ? 'Final Locked' : 'Interim'}
          </Pill>
        </Cluster>

        <Body size="small" tone="faint" measured={false}>
          Version {src.version} · {src.analysisTimepoint}
        </Body>

        <Stack gap="tight" as="dl">
          <KeyValue
            orientation="inline"
            label="Analysis date"
            value={formatDate(src.analysisDate)}
          />
          <KeyValue
            orientation="inline"
            label="Indexed at"
            value={formatDate(src.indexedAt)}
          />
        </Stack>
      </Stack>
    </Card>
  );
}

export function SourceMetadataPanel({
  sourceA,
  sourceB,
}: SourceMetadataPanelProps) {
  return (
    <div className="grid grid-cols-2 gap-3">
      <SourceCard src={sourceA} />
      <SourceCard src={sourceB} />
    </div>
  );
}
