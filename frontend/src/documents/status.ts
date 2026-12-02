import type { DocumentStatus } from './types.ts'

/** The word shown for each status, in the badge and in the status filter, so the two always match. */
export const STATUS_LABEL: Record<DocumentStatus, string> = {
  ready: 'Ready',
  processing: 'Processing',
  pending: 'Queued',
  failed: 'Failed',
  needs_reindex: 'Needs re-index',
}

/** The order statuses are listed in the filter. */
export const STATUS_ORDER: readonly DocumentStatus[] = [
  'ready',
  'processing',
  'pending',
  'failed',
  'needs_reindex',
]
