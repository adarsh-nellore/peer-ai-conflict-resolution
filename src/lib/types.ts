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