import { z } from 'zod';

/**
 * Where a value came from. Every ingested value carries this (CLAUDE.md rule #4).
 *
 * fuente_original       arrived from the source untouched
 * corregido_manualmente a human overrode it — correctedBy/correctedAt required
 *
 * The literals stay in Spanish because they are domain terms that appear in the
 * audit trail and in the claim package handed to MINEDUC.
 */
export const dataOriginSchema = z.enum(['fuente_original', 'corregido_manualmente']);

export type DataOrigin = z.infer<typeof dataOriginSchema>;

/**
 * Provenance envelope for a single ingested value.
 *
 * Deliberately not generic over a value type: the value itself lives in the
 * normalized row, this only records where it came from.
 */
export const provenanceSchema = z
  .object({
    origin: dataOriginSchema,
    /** Identifier of the ingestion source: file id, SIGE query id, Elev sync id. */
    sourceRef: z.string().min(1),
    /** User id who corrected the value. Required iff origin is corregido_manualmente. */
    correctedBy: z.string().min(1).optional(),
    correctedAt: z.coerce.date().optional(),
    /** Value as it arrived, kept verbatim so the correction is always auditable. */
    originalValue: z.string().optional(),
  })
  .refine(
    (p) =>
      p.origin === 'fuente_original'
        ? p.correctedBy === undefined && p.correctedAt === undefined
        : p.correctedBy !== undefined && p.correctedAt !== undefined,
    { message: 'Una corrección manual debe registrar quién y cuándo' },
  );

export type Provenance = z.infer<typeof provenanceSchema>;
