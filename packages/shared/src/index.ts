/**
 * Shared types and Zod schemas between apps/web and apps/api.
 *
 * Scope rule: this package holds the *shape* of the domain, never its business
 * logic. No legal formulas, no factor values, no calculation. Those live in
 * apps/engine and are documented in docs/30-decisiones-pendientes.md.
 *
 * Anything exported here must be usable from both a browser bundle and a Node
 * server — no Node built-ins, no database drivers.
 */

export * from './execution.js';
export * from './provenance.js';
