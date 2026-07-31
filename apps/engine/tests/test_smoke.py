"""Smoke tests for the engine skeleton.

Formula tests belong with Hypothesis, not with hand-picked examples — see
CLAUDE.md §6.7. There are no formulas yet, so there is nothing to generate.
"""

import pytest

from numerusnexos_engine import PendingLegalRuleError
from numerusnexos_engine.errors import DataError, EngineError, SystemFailure


def test_package_imports() -> None:
    import numerusnexos_engine

    assert numerusnexos_engine.__version__ == "0.0.0"


def test_pending_legal_rule_carries_rule_and_reason() -> None:
    error = PendingLegalRuleError(
        rule="sep.factor_por_tramo",
        reason="Catálogo oficial de tramos SEP no disponible.",
    )

    assert error.rule == "sep.factor_por_tramo"
    assert "sep.factor_por_tramo" in str(error)
    assert "Catálogo oficial" in str(error)


@pytest.mark.parametrize("error_type", [DataError, SystemFailure, PendingLegalRuleError])
def test_all_errors_share_a_base(error_type: type[Exception]) -> None:
    assert issubclass(error_type, EngineError)


def test_data_error_and_system_failure_are_not_interchangeable() -> None:
    """The whole point of having both is that a caller can tell them apart."""
    assert not issubclass(DataError, SystemFailure)
    assert not issubclass(SystemFailure, DataError)
