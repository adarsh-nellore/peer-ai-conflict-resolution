'use client';

import React from 'react';
import { useRouter, useParams } from 'next/navigation';
import { FileText, AlertTriangle, ChevronRight, LogOut } from 'lucide-react';
import { useAppContext } from '@/lib/store';
import { TopNav } from '@/components/layout/TopNav';
import { PeerBrand } from '@/components/ui/PeerBrand';
import { IconButton } from '@/components/ui/IconButton';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Pill } from '@/components/ui/Pill';
import { MetaLabel } from '@/components/ui/MetaLabel';
import { MetaText } from '@/components/ui/MetaText';
import { Heading } from '@/components/typography/Heading';
import { Body } from '@/components/typography/Body';
import { Stack } from '@/components/layout/Stack';
import { Cluster } from '@/components/layout/Cluster';
import { PageHeader } from '@/components/patterns/PageHeader';

export default function SubmissionOverview() {
  const { submissionId } = useParams<{ submissionId: string }>();
  const router = useRouter();
  const {
    currentUser,
    submission,
    sections,
    getSectionConflictCounts,
    setCurrentUser
  } = useAppContext();
  if (!currentUser) return null;
  const handleLogout = () => {
    setCurrentUser(null);
    router.push('/login');
  };
  return (
    <div className="min-h-screen bg-surface flex flex-col">
      <TopNav
        brand={<PeerBrand size="md" />}
        trailing={
          <Cluster gap="comfortable" align="center" wrap={false}>
            <MetaText size="md" tone="faint">
              Logged in as{' '}
              <span className="text-ink font-medium">{currentUser.name}</span>{' '}
              ({currentUser.role})
            </MetaText>
            <IconButton
              variant="ghost"
              size="md"
              aria-label="Log out"
              onClick={handleLogout}
            >
              <LogOut className="w-4 h-4" />
            </IconButton>
          </Cluster>
        }
      />

      <main className="flex-1 w-full max-w-[1024px] mx-auto py-10 px-8">
        <Stack gap="page">
          <PageHeader
            kicker={submission.ndaNumber}
            title={submission.title}
            titleSize="h2"
            action={
              <Cluster gap="tight" align="center" wrap={false}>
                <Button
                  variant="ghost"
                  size="md"
                  onClick={() =>
                    router.push(`/submissions/${submission.id}/my-audit`)
                  }
                >
                  My Resolutions
                </Button>
                {currentUser.role === 'ra_lead' ? (
                  <Button
                    variant="secondary"
                    size="md"
                    onClick={() =>
                      router.push(`/submissions/${submission.id}/audit`)
                    }
                  >
                    View Audit Log
                  </Button>
                ) : null}
              </Cluster>
            }
          />

          <Card
            variant="paper"
            padding="none"
            header={
              <Cluster justify="between" align="center" wrap={false} className="w-full">
                <MetaLabel>Draft Sections</MetaLabel>
                <MetaText size="sm" tone="faint">
                  {sections.length} sections
                </MetaText>
              </Cluster>
            }
          >
            <Stack gap="tight" className="divide-y divide-hairline">
              {sections.map((section) => {
                const { unresolved } = getSectionConflictCounts(section.id);
                return (
                  <button
                    key={section.id}
                    onClick={() =>
                      router.push(
                        `/submissions/${submission.id}/sections/${section.id}`
                      )
                    }
                    className="w-full px-4 py-4 flex items-center justify-between hover:bg-soft transition-colors text-left group"
                  >
                    <Cluster gap="block" align="center" wrap={false}>
                      <span className="p-2 bg-accent-soft text-info rounded-lg inline-flex">
                        <FileText className="w-5 h-5" />
                      </span>
                      <Stack gap="tight">
                        <Heading
                          size="h4"
                          className="group-hover:text-info transition-colors"
                        >
                          {section.title}
                        </Heading>
                        <Body size="small" tone="muted" measured={false} className="capitalize">
                          Status: {section.status.replace('_', ' ')}
                        </Body>
                      </Stack>
                    </Cluster>

                    <Cluster gap="section" align="center" wrap={false}>
                      {unresolved > 0 ? (
                        <Pill
                          asStatic
                          variant="filled"
                          size="md"
                          leadingIcon={<AlertTriangle className="w-3.5 h-3.5 text-warning" />}
                          className="bg-warning-soft border-warning text-warning"
                        >
                          {unresolved} conflicts
                        </Pill>
                      ) : (
                        <MetaText size="sm" tone="faintest">
                          No conflicts
                        </MetaText>
                      )}
                      <ChevronRight className="w-5 h-5 text-faint group-hover:text-info transition-colors" />
                    </Cluster>
                  </button>
                );
              })}
            </Stack>
          </Card>
        </Stack>
      </main>
    </div>
  );
}
