# Pick the first interpreter that satisfies pyproject's requires-python (>=3.12).
# Override explicitly with: make PYTHON=/path/to/python3.12 venv
PYTHON ?= $(shell command -v python3.12 || command -v python3.13 || command -v python3)

VENV := .venv
BIN  := $(VENV)/bin

.PHONY: venv lint format test check-python clean

check-python:
	@$(PYTHON) -c 'import sys; sys.exit(0 if sys.version_info >= (3, 12) else 1)' \
		|| { echo "ERROR: se necesita Python >= 3.12, encontrado $$($(PYTHON) -V 2>&1)"; exit 1; }
	@$(PYTHON) -c 'import pyexpat' 2>/dev/null \
		|| { echo "ERROR: este intérprete tiene pyexpat roto — venv no puede instalar pip."; \
		     echo "       Ver apps/engine/README.md."; exit 1; }

$(VENV): check-python pyproject.toml
	$(PYTHON) -m venv $(VENV)
	$(BIN)/pip install --quiet --upgrade pip
	$(BIN)/pip install --quiet -e ".[dev]"
	@touch $(VENV)

venv: $(VENV)

lint: $(VENV)
	$(BIN)/ruff check src tests
	$(BIN)/ruff format --check src tests

format: $(VENV)
	$(BIN)/ruff format src tests
	$(BIN)/ruff check --fix src tests

test: $(VENV)
	$(BIN)/pytest

clean:
	rm -rf $(VENV) .pytest_cache .ruff_cache src/*.egg-info
