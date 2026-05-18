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
  },
  'src-final-locked-2024-survival': {
    id: 'src-final-locked-2024-survival',
    title: 'CSR SYNORA-301 — Final Survival Analysis Appendix',
    version: 'v3.0',
    lockStatus: 'final_locked',
    analysisTimepoint: 'Final DCO — December 2024 (PFS BICR)',
    analysisDate: '2024-12-01T00:00:00Z',
    indexedAt: '2025-01-14T08:30:00Z'
  },
  'src-interim-q2-2024-survival': {
    id: 'src-interim-q2-2024-survival',
    title: 'CSR SYNORA-301 — Q2 Interim Survival Analysis',
    version: 'v1.2',
    lockStatus: 'interim',
    analysisTimepoint: 'Q2 Interim Analysis (PFS Investigator)',
    analysisDate: '2024-06-30T00:00:00Z',
    indexedAt: '2024-07-15T08:00:00Z'
  },
  'src-pk-cohort-3': {
    id: 'src-pk-cohort-3',
    title: 'CSR SYNORA-301 — Pharmacokinetic Substudy (Cohort 3)',
    version: 'v2.0',
    lockStatus: 'final_locked',
    analysisTimepoint: 'PK Cohort 3 — Steady State',
    analysisDate: '2024-11-15T00:00:00Z',
    indexedAt: '2024-12-05T11:00:00Z'
  }
};

// Source passages — verbatim quotes from each indexed source document.
// Length reflects how the passage would appear in a real CSR; surrounding
// context is preserved so the writer can read the value in its analytical
// frame, not just as a number.
export const sourcePassages: Record<string, string> = {
  'src-interim-q2-2024':
    '"Efficacy analyses were conducted on the intent-to-treat (ITT) population (n=412) at the Q2 2024 interim data cut-off (June 30, 2024). The primary efficacy endpoint of Overall Response Rate (ORR) per investigator assessment using RECIST v1.1 was 42.1% (95% CI: 37.4–46.9; one-sided p<0.001 vs. the protocol-specified benchmark of 25%). Subgroup analyses across age, ECOG performance status, and prior line of therapy were directionally consistent. The interim analysis is preliminary; the locked final analysis at the planned December 2024 data cut-off will supersede this value for regulatory reporting."',
  'src-final-locked-2024':
    '"At the December 2024 final data cut-off (database lock January 14, 2025), the primary efficacy analysis was performed on the ITT population (n=486; 74 additional patients enrolled and dosed between the interim and final cut-offs). The confirmed Overall Response Rate per blinded independent central review (BICR) using RECIST v1.1 was 44.3% (95% CI: 39.8–48.9). The analysis supersedes all prior interim values per the Statistical Analysis Plan v3.0. Sensitivity analyses using investigator assessment yielded a directionally consistent ORR of 43.7% (95% CI: 39.2–48.3)."',
  'src-final-locked-2024-survival':
    '"Median progression-free survival (PFS) at the December 2024 final cut-off was 8.42 months (95% CI: 7.6–9.4) per BICR using RECIST v1.1. The Kaplan-Meier estimate at 12 months was 35.8%. Cox proportional hazards modeling adjusted for prior line of therapy yielded a hazard ratio of 0.71 (95% CI: 0.58–0.87) vs. the active comparator arm. Sensitivity analyses excluding patients with non-measurable disease at baseline yielded 8.38 months, supporting robustness."',
  'src-interim-q2-2024-survival':
    '"At the Q2 2024 interim cut-off, median PFS was reported as 8.4 months (95% CI: 7.5–9.5) per investigator assessment, rounded to one decimal per institutional reporting convention. Investigator-assessed PFS was the secondary efficacy endpoint at the interim. BICR-assessed PFS was not available at the interim cut-off and will be reported with the locked final analysis."',
  'src-safety-update':
    '"In the integrated safety population (n=486) through the 120-day post-treatment follow-up window, Grade ≥3 treatment-emergent adverse events (TEAEs) were observed in 16.8% of treated patients. This represents an increase from 15.2% reported at the primary data cut-off (December 2024), driven by 8 additional events captured during extended follow-up. The most frequent Grade ≥3 events were neutropenia (4.1%), fatigue (3.5%), and elevated AST/ALT (2.7%). No new safety signals were identified."',
  'src-safety-update-revised':
    '"Amended 120-day post-treatment safety follow-up (data lock March 10, 2025) identified Grade ≥3 TEAEs in 17.4% of the integrated safety population (n=486), reflecting 3 additional Grade 3 fatigue events reported by sites after the original data lock. No serious adverse events were re-classified. This amended version supersedes the originally locked 120-Day Safety Update Report (v1.0, January 2025) for regulatory submission."'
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
  'The Q2 2024 interim analysis (n=412, ITT investigator-assessed) is superseded by the December 2024 locked final analysis (n=486, BICR-confirmed). Per the Statistical Analysis Plan v3.0 §6.1, regulatory submissions must reference the locked final value for the primary efficacy endpoint. The 2.2-percentage-point difference reflects the additional 74 patients enrolled between cut-offs and the switch from investigator to BICR assessment, not a re-analysis of the original cohort.',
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
  'Locked final ORR supersedes the Q2 interim per SAP v3.0 §6.1. The summary section must reference the locked value to remain consistent with §5.3.1.',
  affectedSectionIds: ['sec-5.3.1', 'sec-2.7.3'],
  state: 'detected'
},
{
  id: 'cr-2',
  sectionId: 'sec-5.3.1',
  chipId: 'chip-efficacy-pfs',
  sourceAId: 'src-interim-q2-2024-survival',
  sourceBId: 'src-final-locked-2024-survival',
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
  'The 120-Day Safety Update (DCO January 2025) extends the primary safety analysis with an additional 8 Grade ≥3 events captured during follow-up. Per ICH E3 §12.2, the most recent safety analysis is the authoritative source for late-emergent AE reporting. The 1.6-point increase is driven by continued follow-up, not re-coding of prior events; no Grade ≥3 events were re-graded.',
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
  'The 120-Day Safety Update was amended on March 10, 2025 to incorporate 3 additional Grade 3 fatigue events reported by sites post-original-lock. Per regulatory guidance, the most recent locked version is authoritative. Your prior resolution on the original locked version is preserved in the audit log for context.',
  affectedSectionIds: ['sec-5.3.2'],
  state: 'stale',
  priorResolution: {
    rationale:
      'Used the 120-day safety update as the most recent timepoint for the AE summary.',
    selectedSourceTitle: '120-Day Safety Update Report',
    resolvedAt: '2026-05-16T11:45:00Z',
    resolvedBy: 'Priya Patel',
  },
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
},
// Recovery state — source_not_retrieved: PRD §17 ConflictClassifier failure
// state ("if a source passage cannot be retrieved, show source title and
// metadata only with a link to the source document").
{
  id: 'cr-passage-missing',
  sectionId: 'sec-5.3.1',
  chipId: 'chip-subgroup-elderly',
  sourceAId: 'src-final-locked-2024',
  sourceBId: 'src-pk-cohort-3',
  valueA: '38.9%',
  valueB: '41.2%',
  conflictType: 'methodology',
  confidence: 'low',
  recommendedSourceId: null,
  recommendationRationale: null,
  affectedSectionIds: ['sec-5.3.1'],
  state: 'detected',
  recoveryState: 'source_not_retrieved',
},
// Recovery state — propagation_failed: PRD §17 ResolutionPropagator failure
// ("if draft text update fails for any section, surface error with list of
// failed sections; do not partially apply; retry prompt").
{
  id: 'cr-propagation-blocked',
  sectionId: 'sec-2.7.3',
  chipId: 'chip-summary-propag',
  sourceAId: 'src-interim-q2-2024',
  sourceBId: 'src-final-locked-2024',
  valueA: '21.4%',
  valueB: '22.7%',
  conflictType: 'dataset_version',
  confidence: 'high',
  recommendedSourceId: 'src-final-locked-2024',
  recommendationRationale:
  'Placebo comparator ORR moved from interim to locked final per SAP v3.0. Same recommendation as cr-1 — keep submission internally consistent.',
  affectedSectionIds: ['sec-5.3.1', 'sec-2.7.3'],
  state: 'detected',
  recoveryState: 'propagation_failed',
},
// Additional diversity — low-confidence + unclassifiable: surfaces AskStats
// with a non-PFS context (PRD §12 confidence row 2; §17 fallback row).
{
  id: 'cr-unclassifiable-overview',
  sectionId: 'sec-2.5',
  chipId: 'chip-overview-unclass',
  sourceAId: 'src-final-locked-2024',
  sourceBId: 'src-pk-cohort-3',
  valueA: 'no measurable effect on QT',
  valueB: 'mean ΔQTcF +2.1 ms',
  conflictType: 'unclassifiable',
  confidence: 'low',
  recommendedSourceId: null,
  recommendationRationale: null,
  affectedSectionIds: ['sec-2.5'],
  state: 'detected',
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