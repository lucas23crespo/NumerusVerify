# apps/engine

`DatasetBuildingEngine` y `GrantEngine`. Python 3.12 + Polars + PyArrow + Pydantic.
Tests con pytest + Hypothesis. Lint y formato con ruff.

**Todavía no hay motores.** Lo que existe es el andamiaje y la barandilla:
`PendingLegalRuleError`, que se lanza en cualquier punto donde habría que inventar una
fórmula legal. Ver `CLAUDE.md` §6.3.

## Uso

```bash
make venv     # crear entorno e instalar dependencias
make lint     # ruff check + ruff format --check
make format   # ruff con autofix
make test     # pytest
make clean
```

## Estado del entorno local (31-jul-2026)

`make venv` **no corre en esta máquina todavía**. Dos razones:

1. **No hay Python 3.12 instalado.** El proyecto lo pide (`requires-python = ">=3.12"`)
   porque es la versión del runtime destino en Cloud Run. Localmente hay 3.14.6 de
   Homebrew y 3.9.6 del sistema.
2. **El Python 3.14 de Homebrew está roto.** Su `pyexpat` enlaza contra
   `/usr/lib/libexpat.1.dylib`, que no expone
   `_XML_SetAllocTrackerActivationThreshold`. Eso hace fallar `ensurepip`, y sin
   `ensurepip` no hay `pip` dentro del venv.

Instalar la versión correcta resuelve las dos de una vez:

```bash
brew install python@3.12
make -C apps/engine venv
```

`make check-python` verifica ambas condiciones y falla con un mensaje claro antes de
intentar crear el entorno.

> Correr el motor con 3.14 en vez de 3.12 no es una opción sin discutirlo: la
> reproducibilidad (regla inviolable #3) depende de que el entorno de cálculo esté
> pinneado. La versión de Python es parte de ese entorno.
