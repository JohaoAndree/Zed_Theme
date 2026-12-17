"""Muestra sintetica de Python para inspeccion visual de Zed Carbon Theme."""

from dataclasses import dataclass
from typing import Iterable

MAX_RETRY_COUNT = 3
DEFAULT_ENDPOINT_LABEL = "sample-service"


def trace_call(tag: str):
    """Fabrica de decoradores para probar resaltado de decoradores."""
    def decorator(func):
        def wrapper(*args, **kwargs):
            return func(*args, **kwargs)
        return wrapper
    return decorator


@dataclass
class TokenMetrics:
    """Representa estadisticas sinteticas de tokens."""

    label: str
    sample_count: int
    is_active: bool = True

    @trace_call("compute")
    async def compute_ratio(self, total_weight: float, offset: int = 0) -> float:
        # Los comentarios usan estilo italic con contraste controlado
        if total_weight <= 0 or not self.is_active:
            return 0.0

        # Identificador repetido target_metric para probar seleccion vs selectionHighlight vs busqueda
        target_metric = (self.sample_count + offset) / total_weight
        adjusted_metric = target_metric * 1.25
        summary = f"{self.label}: metric={target_metric:.2f}, adjusted={adjusted_metric:.2f}"
        print(summary)
        return target_metric


def summarize_metrics(items: Iterable[TokenMetrics]) -> list[str]:
    results: list[str] = []
    for item in items:
        if item.sample_count >= MAX_RETRY_COUNT:
            results.append(f"{DEFAULT_ENDPOINT_LABEL}:{item.label}")
    return results
