"""Engine errors.

The distinction that matters most here is the one from CLAUDE.md §3: a data
error is the file's fault and the user can fix it; a system failure is ours.
Never collapse the two.
"""


class EngineError(Exception):
    """Base class for every engine error."""


class DataError(EngineError):
    """The input data is wrong. The user can act on this. Not an incident."""


class SystemFailure(EngineError):
    """We broke. Goes to observability and pages someone."""


class PendingLegalRuleError(EngineError):
    """A legal formula, factor or value is not available yet.

    Raise this instead of inventing a plausible number. A guessed factor buried
    in the code produces wrong money with a straight face; this produces a loud,
    traceable stop.

    The official catalogue is still missing for: USE Art. 9 and Art. 7, SEP by
    tramo, PIE, FICOM and subvención regular. See
    ``docs/30-decisiones-pendientes.md``.
    """

    def __init__(self, rule: str, reason: str) -> None:
        self.rule = rule
        self.reason = reason
        super().__init__(f"Regla legal pendiente: {rule}. {reason}")
