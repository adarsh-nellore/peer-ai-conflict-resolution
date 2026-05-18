'use client';

import React, { useState, createContext, useContext, ReactNode } from 'react';
import { User, ConflictRecord, ResolutionLog, DraftSection, DismissCategory } from '@/lib/types';
import {
  mockUsers,
  initialConflicts,
  mockSections,
  mockSubmission,
  seededResolutions,
  seededHistoricalConflicts } from '@/lib/mock-data';
export interface PropagationReport {
  conflictId: string;
  selectedSourceId: string;
  rationale: string;
  updated: {
    sectionId: string;
    conflictId: string;
  }[];
  blocked: {
    sectionId: string;
    conflictId: string;
    sectionStatus: string;
  }[];
}
interface AppContextType {
  currentUser: User | null;
  setCurrentUser: (user: User | null) => void;
  conflicts: ConflictRecord[];
  resolutions: ResolutionLog[];
  sections: DraftSection[];
  submission: typeof mockSubmission;
  activeConflictId: string | null;
  setActiveConflictId: (id: string | null) => void;
  focusedChipId: string | null;
  setFocusedChipId: (id: string | null) => void;
  propagationReport: PropagationReport | null;
  resolveConflict: (
  conflictId: string,
  sourceId: string,
  rationale: string,
  applyToAll: boolean)
  => void;
  confirmPropagationToBlocked: (sectionId: string, conflictId: string) => void;
  closePropagationReport: () => void;
  dismissConflict: (conflictId: string, reason: string, category: DismissCategory) => void;
  getSectionConflictCounts: (sectionId: string) => {
    unresolved: number;
    dismissed: number;
  };
}
const AppContext = createContext<AppContextType | undefined>(undefined);
export const AppProvider = ({ children }: {children: ReactNode;}) => {
  const [currentUser, setCurrentUser] = useState<User | null>(mockUsers[0]);
  // Live conflicts (rendered as chips) + seeded historical conflicts that
  // exist only so the audit log can join resolution rows to a conflict_type.
  // Historical conflicts have unique chipIds that aren't referenced anywhere
  // in the section editor prose, so they don't render in the editor.
  const [conflicts, setConflicts] = useState<ConflictRecord[]>([
    ...initialConflicts,
    ...seededHistoricalConflicts,
  ]);
  const [resolutions, setResolutions] = useState<ResolutionLog[]>(seededResolutions);
  const [sections] = useState<DraftSection[]>(mockSections);
  const [activeConflictId, setActiveConflictId] = useState<string | null>(null);
  const [focusedChipId, setFocusedChipId] = useState<string | null>(null);
  const [propagationReport, setPropagationReport] =
  useState<PropagationReport | null>(null);
  const writeResolutionLog = (entry: ResolutionLog) => {
    setResolutions((prev) => [...prev, entry]);
  };
  const resolveConflict = (
  conflictId: string,
  sourceId: string,
  rationale: string,
  applyToAll: boolean) =>
  {
    const conflict = conflicts.find((c) => c.id === conflictId);
    if (!conflict || !currentUser) return;
    // Find sibling conflicts that share the same affected-section group
    // (i.e. the same value referenced elsewhere in the submission).
    const siblings = conflicts.filter(
      (c) =>
      c.id !== conflictId &&
      c.affectedSectionIds.join() === conflict.affectedSectionIds.join() && (
      c.state === 'detected' || c.state === 'reviewed')
    );
    const updated: {
      sectionId: string;
      conflictId: string;
    }[] = [];
    const blocked: {
      sectionId: string;
      conflictId: string;
      sectionStatus: string;
    }[] = [];
    if (applyToAll) {
      siblings.forEach((sib) => {
        const sec = sections.find((s) => s.id === sib.sectionId);
        if (sec && (sec.status === 'in_review' || sec.status === 'approved')) {
          blocked.push({
            sectionId: sib.sectionId,
            conflictId: sib.id,
            sectionStatus: sec.status
          });
        } else {
          updated.push({
            sectionId: sib.sectionId,
            conflictId: sib.id
          });
        }
      });
    }
    // Mark the source conflict resolved + any auto-propagated draft siblings
    const resolvedIds = new Set<string>([
    conflictId,
    ...updated.map((u) => u.conflictId)]
    );
    setConflicts((prev) =>
    prev.map((c) =>
    resolvedIds.has(c.id) ?
    {
      ...c,
      state: 'resolved'
    } :
    c
    )
    );
    writeResolutionLog({
      id: `rl-${Date.now()}`,
      conflictRecordId: conflictId,
      writerId: currentUser.id,
      selectedSourceId: sourceId,
      rationale,
      applyToAll,
      propagatedSectionIds: updated.map((u) => u.sectionId),
      blockedSectionIds: blocked.map((b) => b.sectionId),
      dismissed: false,
      dismissReason: null,
      dismissCategory: null,
      createdAt: new Date().toISOString()
    });
    // If there are no siblings to report on, just close cleanly.
    // Otherwise surface the propagation report inside the drawer.
    if (applyToAll && siblings.length > 0) {
      setPropagationReport({
        conflictId,
        selectedSourceId: sourceId,
        rationale,
        updated,
        blocked
      });
    } else {
      setActiveConflictId(null);
    }
  };
  const confirmPropagationToBlocked = (
  sectionId: string,
  conflictId: string) =>
  {
    if (!currentUser) return;
    setConflicts((prev) =>
    prev.map((c) =>
    c.id === conflictId ?
    {
      ...c,
      state: 'resolved'
    } :
    c
    )
    );
    setPropagationReport((prev) =>
    prev ?
    {
      ...prev,
      updated: [
      ...prev.updated,
      {
        sectionId,
        conflictId
      }],

      blocked: prev.blocked.filter((b) => b.conflictId !== conflictId)
    } :
    prev
    );
    writeResolutionLog({
      id: `rl-${Date.now()}`,
      conflictRecordId: conflictId,
      writerId: currentUser.id,
      selectedSourceId: propagationReport?.selectedSourceId ?? null,
      rationale: `Propagated from resolution of ${propagationReport?.conflictId ?? 'related conflict'}: ${propagationReport?.rationale ?? ''}`,
      applyToAll: true,
      propagatedSectionIds: [sectionId],
      blockedSectionIds: [],
      dismissed: false,
      dismissReason: null,
      dismissCategory: null,
      createdAt: new Date().toISOString()
    });
  };
  const closePropagationReport = () => {
    setPropagationReport(null);
    setActiveConflictId(null);
  };
  const dismissConflict = (conflictId: string, reason: string, category: DismissCategory) => {
    if (!currentUser) return;
    writeResolutionLog({
      id: `rl-${Date.now()}`,
      conflictRecordId: conflictId,
      writerId: currentUser.id,
      selectedSourceId: null,
      rationale: null,
      applyToAll: false,
      propagatedSectionIds: [],
      blockedSectionIds: [],
      dismissed: true,
      dismissReason: reason,
      dismissCategory: category,
      createdAt: new Date().toISOString()
    });
    setConflicts((prev) =>
    prev.map((c) =>
    c.id === conflictId ?
    {
      ...c,
      state: 'dismissed'
    } :
    c
    )
    );
    setActiveConflictId(null);
  };
  const getSectionConflictCounts = (sectionId: string) => {
    const sectionConflicts = conflicts.filter((c) => c.sectionId === sectionId);
    return {
      unresolved: sectionConflicts.filter(
        (c) => c.state === 'detected' || c.state === 'reviewed'
      ).length,
      dismissed: sectionConflicts.filter((c) => c.state === 'dismissed').length
    };
  };
  return (
    <AppContext.Provider
      value={{
        currentUser,
        setCurrentUser,
        conflicts,
        resolutions,
        sections,
        submission: mockSubmission,
        activeConflictId,
        setActiveConflictId,
        focusedChipId,
        setFocusedChipId,
        propagationReport,
        resolveConflict,
        confirmPropagationToBlocked,
        closePropagationReport,
        dismissConflict,
        getSectionConflictCounts
      }}>
      
      {children}
    </AppContext.Provider>);

};
export const useAppContext = () => {
  const context = useContext(AppContext);
  if (context === undefined)
  throw new Error('useAppContext must be used within an AppProvider');
  return context;
};