import { z } from 'zod';

/**
 * Lifecycle of a calculation execution.
 *
 * PENDING            queued, snapshot not built yet
 * PENDING_VALIDATION snapshot built, validation report open
 * COMPLETED          finished, results available
 * FAILED             did not finish — see failureKind for whose fault it is
 */
export const executionStatusSchema = z.enum([
  'PENDING',
  'PENDING_VALIDATION',
  'COMPLETED',
  'FAILED',
]);

export type ExecutionStatus = z.infer<typeof executionStatusSchema>;

/**
 * Whose fault a FAILED execution is. Never collapse these two: the user can act
 * on DATA_ERROR and cannot act on SYSTEM_FAILURE, and we can only act on the
 * second one. See CLAUDE.md §3.
 */
export const failureKindSchema = z.enum([
  /** The uploaded data is wrong. The user fixes it. Not an incident. */
  'DATA_ERROR',
  /** We broke. Goes to observability and alerts. */
  'SYSTEM_FAILURE',
]);

export type FailureKind = z.infer<typeof failureKindSchema>;

/**
 * Severity of a validation finding.
 *
 * Strict blocking (CLAUDE.md rule #1): a single ERROR prevents the execution
 * from starting. There is no bypass flag, and none is ever to be added.
 */
export const validationSeveritySchema = z.enum(['ERROR', 'WARNING']);

export type ValidationSeverity = z.infer<typeof validationSeveritySchema>;

/** True when the validation report allows a calculation to start. */
export function canStartCalculation(findings: readonly { severity: ValidationSeverity }[]) {
  return findings.every((finding) => finding.severity !== 'ERROR');
}
