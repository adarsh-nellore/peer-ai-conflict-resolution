export type Tone =
  | "neutral"
  | "muted"
  | "accent"
  | "success"
  | "warning"
  | "danger"
  | "info";

export type Size = "sm" | "md" | "lg";

/**
 * The 13 agent states the design system has UX patterns for.
 * Used by components in src/components/agent/ to brand stateful UI consistently.
 */
export type AgentState =
  | "idle"
  | "thinking"
  | "streaming"
  | "tool_running"
  | "awaiting_user"
  | "clarifying"
  | "suggestion_ready"
  | "low_confidence"
  | "hallucination_flagged"
  | "error"
  | "rate_limited"
  | "accepted"
  | "rejected";


// --- MP domain types (codemod append) ---
export type Role = 'writer' | 'ra_lead' | 'biostatistician';

export interface User {
  id: string;
  name: string;
  role: Role;
}

export interface Submission {
  id: string;
  title: string;
  ndaNumber: string;
  status: 'draft' | 'in_review' | 'submitted';
}

export interface DraftSection {
  id: string;
  submissionId: string;
  title: string;
  status: 'draft' | 'in_review' | 'approved' | 'submitted';
}

export interface SourceDocument {
  id: string;
  title: string;
  version: string;
  lockStatus: 'interim' | 'final_locked';
  analysisTimepoint: string;
  analysisDate: string;
  indexedAt: string | null;
}

export type ConflictState =
'detected' |
'reviewed' |
'resolved' |
'dismissed' |
'stale';
export type ConflictType =
'dataset_version' |
'timepoint' |
'methodology' |
'unclassifiable';

export type ChipScanState = 'unscanned' | 'scanning' | 'scanned';

export type RecoveryState =
  | 'source_not_retrieved'
  | 'audit_log_failed'
  | 'propagation_failed';

export interface ConflictRecord {
  id: string;
  sectionId: string;
  chipId: string;
  sourceAId: string;
  sourceBId: string;
  valueA: string;
  valueB: string;
  conflictType: ConflictType;
  confidence: 'high' | 'low' | 'failed';
  recommendedSourceId: string | null;
  recommendationRationale: string | null;
  affectedSectionIds: string[];
  state: ConflictState;
  // Recovery state surfaces PRD-cited failure modes (Features 1-3 + §17).
  // null/undefined means the conflict is in a normal flow.
  recoveryState?: RecoveryState | null;
  // Prior resolution context for stale conflicts (PRD §16 row 8).
  // Populated when state === 'stale' so the drawer can show the previous
  // resolution's rationale + timestamp for context.
  priorResolution?: {
    rationale: string;
    selectedSourceTitle: string;
    resolvedAt: string;
    resolvedBy: string;
  } | null;
}

export type DismissCategory =
  | 'rounding'
  | 'out_of_scope'
  | 'methodology_resolved_offline'
  | 'duplicate'
  | 'other';

export interface ResolutionLog {
  id: string;
  conflictRecordId: string;
  writerId: string;
  selectedSourceId: string | null;
  rationale: string | null;
  applyToAll: boolean;
  propagatedSectionIds: string[];
  blockedSectionIds: string[];
  dismissed: boolean;
  dismissReason: string | null;
  dismissCategory: DismissCategory | null;
  createdAt: string;
}