import {
  User,
  Submission,
  DraftSection,
  SourceDocument,
  ConflictRecord,
  ResolutionLog } from '@/lib/types';

export const mockUsers: User[] = [
{ id: 'usr-priya-001', name: 'Priya Patel', role: 'writer' },
{ id: 'usr-sarah-002', name: 'Sarah Jenkins', role: 'ra_lead' }];


export const mockSubmission: Submission = {
  id: 'sub-oncology-nda-0812',
  title: 'SYNORA-301 NDA Submission',
  ndaNumber: 'NDA-0812',
  status: 'draft'
};

export const mockSections: DraftSection[] = [
{
  id: 'sec-5.3.1',
  submissionId: 'sub-oncology-nda-0812',
  title: '5.3.1 Efficacy Results',
  status: 'draft'
},
{
  id: 'sec-5.3.2',
  submissionId: 'sub-oncology-nda-0812',
  title: '5.3.2 Safety Results',
  status: 'draft'
},
{
  id: 'sec-2.7.3',
  submissionId: 'sub-oncology-nda-0812',
  title: '2.7.3 Summary of Clinical Efficacy',
  // Submitted upstream — propagation here must be explicitly confirmed
  status: 'in_review'
},
{
  id: 'sec-2.5',
  submissionId: 'sub-oncology-nda-0812',
  title: '2.5 Clinical Overview',
  status: 'draft'
}];


export const mockSources: Record<string, SourceDocument> = {
  'src-interim-q2-2024': {
    id: 'src-interim-q2-2024',
    title: 'Clinical Study Report: SYNORA-301 — Q2 Interim',
    version: 'v1.2',
    lockStatus: 'interim',
    analysisTimepoint: 'Q2 Interim Analysis',
    analysisDate: '2024-06-30T00:00:00Z',
    indexedAt: '2024-07-15T08:00:00Z'
  },
  'src-final-locked-2024': {
    id: 'src-final-locked-2024',
    title: 'Clinical Study Report: SYNORA-301 — Final Integrated Analysis',
    version: 'v3.0',
    lockStatus: 'final_locked',
    analysisTimepoint: 'Final DCO — December 2024',
    analysisDate: '2024-12-01T00:00:00Z',
    indexedAt: '2025-01-14T08:30:00Z'
  },
  'src-safety-update': {
    id: 'src-safety-update',
    title: '120-Day Safety Update Report',
    version: 'v1.0',
    lockStatus: 'final_locked',
    analysisTimepoint: '120-Day Follow-up',
    analysisDate: '2025-01-15T00:00:00Z',
    indexedAt: '2025-02-01T10:15:00Z'
  },
  'src-not-indexed-external': {
    id: 'src-not-indexed-external',
    title: 'External Submission (uploaded but unindexed)',
    version: 'v1.0',
    lockStatus: 'final_locked',
    analysisTimepoint: 'External — not in index',
    analysisDate: '2024-08-01T00:00:00Z',
    indexedAt: null
  },
  'src-safety-update-revised': {
    id: 'src-safety-update-revised',
    title: '120-Day Safety Update Report — Amended',
    version: 'v1.1',
    lockStatus: 'final_locked',
    analysisTimepoint: '120-Day Follow-up (revised)',
    analysisDate: '2025-03-10T00:00:00Z',
    indexedAt: '2025-03-12T09:00:00Z'
  }
};

// Source passages — short verbatim quotes used in the right source preview panel
export const sourcePassages: Record<string, string> = {
  'src-interim-q2-2024':
  '"In the ITT population (n=412), the Overall Response Rate at the Q2 2024 interim analysis was 42.1% (95% CI: 37.4–46.9)."',
  'src-final-locked-2024':
  '"At the December 2024 final data cut-off, the ORR in the ITT population (n=486) was 44.3% (95% CI: 39.8–48.9). This analysis supersedes prior interim values."',
  'src-safety-update':
  '"Through the 120-day safety follow-up window, Grade ≥3 TEAEs were observed in 16.8% of treated patients, up from 15.2% reported at the primary cut-off."'
};

export const initialConflicts: ConflictRecord[] = [
// ORR conflict — appears in both sec-5.3.1 (draft) and sec-2.7.3 (in_review).
// Apply-to-all on this conflict triggers the propagation report with one blocked section.
{
  id: 'cr-1',
  sectionId: 'sec-5.3.1',
  chipId: 'chip-efficacy-or',
  sourceAId: 'src-interim-q2-2024',
  sourceBId: 'src-final-locked-2024',
  valueA: '42.1%',
  valueB: '44.3%',
  conflictType: 'dataset_version',
  confidence: 'high',
  recommendedSourceId: 'src-final-locked-2024',
  recommendationRationale:
  'The final locked dataset (DCO Dec 2024) supersedes the Q2 interim analysis. Regulatory submissions should reference the locked dataset.',
  affectedSectionIds: ['sec-5.3.1', 'sec-2.7.3'],
  state: 'detected'
},
// Mirror of cr-1 surfaced in the in-review section. Same value, same recommendation.
{
  id: 'cr-1-mirror',
  sectionId: 'sec-2.7.3',
  chipId: 'chip-efficacy-or',
  sourceAId: 'src-interim-q2-2024',
  sourceBId: 'src-final-locked-2024',
  valueA: '42.1%',
  valueB: '44.3%',
  conflictType: 'dataset_version',
  confidence: 'high',
  recommendedSourceId: 'src-final-locked-2024',
  recommendationRationale:
  'The final locked dataset (DCO Dec 2024) supersedes the Q2 interim analysis.',
  affectedSectionIds: ['sec-5.3.1', 'sec-2.7.3'],
  state: 'detected'
},
{
  id: 'cr-2',
  sectionId: 'sec-5.3.1',
  chipId: 'chip-efficacy-pfs',
  sourceAId: 'src-interim-q2-2024',
  sourceBId: 'src-final-locked-2024',
  valueA: '8.4 months',
  valueB: '8.4 months (8.42)',
  conflictType: 'methodology',
  confidence: 'low',
  recommendedSourceId: null,
  recommendationRationale: null,
  affectedSectionIds: ['sec-5.3.1'],
  state: 'detected'
},
{
  id: 'cr-3',
  sectionId: 'sec-5.3.2',
  chipId: 'chip-safety-ae',
  sourceAId: 'src-final-locked-2024',
  sourceBId: 'src-safety-update',
  valueA: '15.2%',
  valueB: '16.8%',
  conflictType: 'timepoint',
  confidence: 'high',
  recommendedSourceId: 'src-safety-update',
  recommendationRationale:
  'The 120-Day Safety Update contains the most recent adverse event reporting for this cohort.',
  affectedSectionIds: ['sec-5.3.2'],
  state: 'detected'
},
// Stale state: this conflict was previously resolved but the underlying source
// was updated post-resolution. Chip should re-flag in amber with the History
// icon + "Re-flagged" label per F-2/F-3 scope.
{
  id: 'cr-stale-pfs',
  sectionId: 'sec-5.3.2',
  chipId: 'chip-pfs-updated',
  sourceAId: 'src-safety-update',
  sourceBId: 'src-safety-update-revised',
  valueA: '16.8%',
  valueB: '17.4%',
  conflictType: 'timepoint',
  confidence: 'high',
  recommendedSourceId: 'src-safety-update-revised',
  recommendationRationale:
  'Safety update was amended after the original resolution. Re-review against the latest analysis.',
  affectedSectionIds: ['sec-5.3.2'],
  state: 'stale'
},
// Hard-failure state: one of the cited sources is not in the document index,
// so the classifier cannot evaluate. Chip should render red with the
// AlertOctagon icon + "Not indexed" label per F-2/F-3 scope.
{
  id: 'cr-failed-ae',
  sectionId: 'sec-2.5',
  chipId: 'chip-overview-failed',
  sourceAId: 'src-not-indexed-external',
  sourceBId: 'src-final-locked-2024',
  valueA: 'N=412',
  valueB: 'N=486',
  conflictType: 'unclassifiable',
  confidence: 'failed',
  recommendedSourceId: null,
  recommendationRationale: null,
  affectedSectionIds: ['sec-2.5'],
  state: 'detected'
}];

// Seeded resolutions so the audit log page renders content on first load.
// Demonstrates the filter strip across outcome (resolved/dismissed) and
// conflict_type (dataset_version/timepoint/methodology/unclassifiable).
export const seededResolutions: ResolutionLog[] = [
{
  id: 'rl-seed-1',
  conflictRecordId: 'cr-seed-historical-orr',
  writerId: 'usr-priya-001',
  selectedSourceId: 'src-final-locked-2024',
  rationale:
  'Final locked dataset supersedes interim. Applied to summary section after per-section confirmation.',
  applyToAll: true,
  propagatedSectionIds: ['sec-5.3.1'],
  blockedSectionIds: ['sec-2.7.3'],
  dismissed: false,
  dismissReason: null,
  dismissCategory: null,
  createdAt: '2026-05-15T14:30:00Z'
},
{
  id: 'rl-seed-2',
  conflictRecordId: 'cr-seed-rounding',
  writerId: 'usr-priya-001',
  selectedSourceId: null,
  rationale: null,
  applyToAll: false,
  propagatedSectionIds: [],
  blockedSectionIds: [],
  dismissed: true,
  dismissReason:
  'Rounding difference only (42.1% vs 42.13%). House style is 1-decimal reporting; no meaningful discrepancy.',
  dismissCategory: 'rounding',
  createdAt: '2026-05-16T09:12:00Z'
},
{
  id: 'rl-seed-3',
  conflictRecordId: 'cr-seed-timepoint-ae',
  writerId: 'usr-priya-001',
  selectedSourceId: 'src-safety-update',
  rationale:
  'Used the 120-day safety update as the most recent timepoint for the AE summary.',
  applyToAll: false,
  propagatedSectionIds: [],
  blockedSectionIds: [],
  dismissed: false,
  dismissReason: null,
  dismissCategory: null,
  createdAt: '2026-05-16T11:45:00Z'
},
{
  id: 'rl-seed-4',
  conflictRecordId: 'cr-seed-methodology',
  writerId: 'usr-priya-001',
  selectedSourceId: null,
  rationale: null,
  applyToAll: false,
  propagatedSectionIds: [],
  blockedSectionIds: [],
  dismissed: true,
  dismissReason:
  'Methodology difference resolved offline with biostatistics team. Documented in SAP v2.1.',
  dismissCategory: 'methodology_resolved_offline',
  createdAt: '2026-05-17T08:20:00Z'
},
{
  id: 'rl-seed-5',
  conflictRecordId: 'cr-seed-unclassifiable',
  writerId: 'usr-priya-001',
  selectedSourceId: 'src-final-locked-2024',
  rationale:
  'Stats team confirmed the locked dataset is authoritative for this value (off-thread).',
  applyToAll: false,
  propagatedSectionIds: [],
  blockedSectionIds: [],
  dismissed: false,
  dismissReason: null,
  dismissCategory: null,
  createdAt: '2026-05-17T15:05:00Z'
}];

// Seeded historical conflicts so the audit table can join resolutions to
// their source ConflictRecord for the conflict_type filter chips.
export const seededHistoricalConflicts: ConflictRecord[] = [
{
  id: 'cr-seed-historical-orr',
  sectionId: 'sec-5.3.1',
  chipId: 'chip-historical-orr',
  sourceAId: 'src-interim-q2-2024',
  sourceBId: 'src-final-locked-2024',
  valueA: '42.1%',
  valueB: '44.3%',
  conflictType: 'dataset_version',
  confidence: 'high',
  recommendedSourceId: 'src-final-locked-2024',
  recommendationRationale: 'Final locked dataset supersedes interim.',
  affectedSectionIds: ['sec-5.3.1', 'sec-2.7.3'],
  state: 'resolved'
},
{
  id: 'cr-seed-rounding',
  sectionId: 'sec-5.3.1',
  chipId: 'chip-historical-rounding',
  sourceAId: 'src-interim-q2-2024',
  sourceBId: 'src-final-locked-2024',
  valueA: '42.1%',
  valueB: '42.13%',
  conflictType: 'dataset_version',
  confidence: 'high',
  recommendedSourceId: 'src-final-locked-2024',
  recommendationRationale: 'Rounding difference only.',
  affectedSectionIds: ['sec-5.3.1'],
  state: 'dismissed'
},
{
  id: 'cr-seed-timepoint-ae',
  sectionId: 'sec-5.3.2',
  chipId: 'chip-historical-ae',
  sourceAId: 'src-final-locked-2024',
  sourceBId: 'src-safety-update',
  valueA: '15.2%',
  valueB: '16.8%',
  conflictType: 'timepoint',
  confidence: 'high',
  recommendedSourceId: 'src-safety-update',
  recommendationRationale: '120-Day Safety Update is the more recent timepoint.',
  affectedSectionIds: ['sec-5.3.2'],
  state: 'resolved'
},
{
  id: 'cr-seed-methodology',
  sectionId: 'sec-5.3.1',
  chipId: 'chip-historical-method',
  sourceAId: 'src-interim-q2-2024',
  sourceBId: 'src-final-locked-2024',
  valueA: '8.4 months',
  valueB: '8.4 months (8.42)',
  conflictType: 'methodology',
  confidence: 'low',
  recommendedSourceId: null,
  recommendationRationale: null,
  affectedSectionIds: ['sec-5.3.1'],
  state: 'dismissed'
},
{
  id: 'cr-seed-unclassifiable',
  sectionId: 'sec-2.5',
  chipId: 'chip-historical-uncl',
  sourceAId: 'src-not-indexed-external',
  sourceBId: 'src-final-locked-2024',
  valueA: 'N=412',
  valueB: 'N=486',
  conflictType: 'unclassifiable',
  confidence: 'failed',
  recommendedSourceId: null,
  recommendationRationale: null,
  affectedSectionIds: ['sec-2.5'],
  state: 'resolved'
}];