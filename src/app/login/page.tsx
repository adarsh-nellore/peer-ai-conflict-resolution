'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { Shield, User as UserIcon } from 'lucide-react';
import { useAppContext } from '@/lib/store';
import { mockUsers } from '@/lib/mock-data';
import { PageContainer } from '@/components/layout/PageContainer';
import { Stack } from '@/components/layout/Stack';
import { Cluster } from '@/components/layout/Cluster';
import { Heading } from '@/components/typography/Heading';
import { Body } from '@/components/typography/Body';
import { Card } from '@/components/ui/Card';
import { MetaLabel } from '@/components/ui/MetaLabel';

export default function Login() {
  const router = useRouter();
  const { setCurrentUser, submission } = useAppContext();
  const handleLogin = (userId: string) => {
    const user = mockUsers.find((u) => u.id === userId);
    if (user) {
      setCurrentUser(user);
      router.push(`/submissions/${submission.id}`);
    }
  };
  return (
    <div className="min-h-screen bg-surface flex flex-col justify-center">
      <PageContainer size="sm">
        <Stack gap="section" align="stretch">
          <Stack gap="comfortable" align="center">
            <div className="w-12 h-12 bg-accent rounded-xl flex items-center justify-center shadow-sm">
              <Shield className="w-7 h-7 text-paper" />
            </div>
            <Stack gap="tight" align="center">
              <Heading size="h2" tone="ink" className="text-center">
                Peer AI
              </Heading>
              <Body size="small" tone="muted" measured={false} className="text-center">
                Source Conflict Resolution Prototype
              </Body>
            </Stack>
          </Stack>

          <Card variant="paper" padding="lg">
            <Stack gap="block">
              <MetaLabel tone="muted">Select a role to continue</MetaLabel>
              <Stack gap="cozy">
                {mockUsers.map((user) => (
                  <button
                    key={user.id}
                    onClick={() => handleLogin(user.id)}
                    className="w-full p-4 border border-hairline-strong rounded-lg hover:border-accent hover:ring-1 hover:ring-accent transition-all bg-paper text-left group"
                  >
                    <Cluster gap="comfortable" align="center" justify="between" wrap={false}>
                      <Cluster gap="comfortable" align="center" wrap={false}>
                        <div className="bg-soft p-2 rounded-full text-muted group-hover:bg-accent-soft group-hover:text-accent transition-colors">
                          <UserIcon className="w-5 h-5" />
                        </div>
                        <Stack gap="tight">
                          <Body size="small" tone="ink" measured={false} className="font-medium">
                            {user.name}
                          </Body>
                          <Body size="small" tone="muted" measured={false} className="capitalize">
                            {user.role.replace('_', ' ')}
                          </Body>
                        </Stack>
                      </Cluster>
                      <span className="text-accent opacity-0 group-hover:opacity-100 transition-opacity text-sm font-medium">
                        Login &rarr;
                      </span>
                    </Cluster>
                  </button>
                ))}
              </Stack>
            </Stack>
          </Card>
        </Stack>
      </PageContainer>
    </div>
  );
}