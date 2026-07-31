"""NumerusNexos calculation engines.

Two engines live here, per the budget's Etapa 3:

* ``DatasetBuildingEngine`` — reads Postgres and freezes an immutable Parquet
  snapshot with a content hash. This is what makes a calculation reproducible
  years later even though the source data keeps moving.
* ``GrantEngine`` — runs the rule chain over that snapshot and produces
  ``calculated_amount`` together with the full chain of rules that produced it.

Neither exists yet. What exists is the guardrail: :class:`PendingLegalRuleError`,
raised anywhere a legal formula would otherwise have to be invented. See
CLAUDE.md §6.3.
"""

from numerusnexos_engine.errors import PendingLegalRuleError

__all__ = ["PendingLegalRuleError"]
__version__ = "0.0.0"
