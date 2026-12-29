# pii_guard.py
from __future__ import annotations

import logging
import re
from collections import Counter
from dataclasses import dataclass, field
from pathlib import Path
from typing import Iterable

from presidio_analyzer import AnalyzerEngine
from presidio_anonymizer import AnonymizerEngine
from presidio_anonymizer.entities import OperatorConfig, RecognizerResult

logger = logging.getLogger(__name__)

# Matches your exact filename in the same folder as this module
DEFAULT_PII_YAML = Path(__file__).resolve().parent / "custom_pii.yaml"

# Official public Kenyan numbers/terms that must NOT be masked in queries
DEFAULT_ALLOW_LIST: tuple[str, ...] = (
    "222222",         # eCitizen M-PESA Paybill
    "191919",         # Huduma Kenya M-PESA Paybill
    "200222",         # SHA M-PESA Paybill
    "0709 946 000",   # Huduma Kenya Contact Centre
    "0709946000",
    "info@hudumakenya.go.ke",
    "ecitizen.go.ke",
    "kra.go.ke",
    "ntsa.go.ke",
    "sha.go.ke",
    "brs.go.ke",
    "CR12",
    "eTIMS",
    "P9",
)

PLACEHOLDER_PATTERN = re.compile(r"\[[A-Z0-9_]+_\d+\]")


@dataclass
class MaskedPrompt:
    """Output of screening a single user message through Presidio."""

    text: str
    counts: dict[str, int] = field(default_factory=dict)

    @property
    def has_pii(self) -> bool:
        return bool(self.counts)

    @property
    def total_masked(self) -> int:
        return sum(self.counts.values())


class PiiSession:
    """
    Request-scoped placeholder vault.
    Always instantiate a fresh PiiSession per user request.
    """

    def __init__(
        self,
        analyzer: AnalyzerEngine,
        anonymizer: AnonymizerEngine,
        language: str = "en",
        score_threshold: float = 0.35,
        allow_list: Iterable[str] = DEFAULT_ALLOW_LIST,
        entities: list[str] | None = None,
    ) -> None:
        self._analyzer = analyzer
        self._anonymizer = anonymizer
        self._language = language
        self._score_threshold = score_threshold
        self._allow_list = list(allow_list)
        self._entities = entities

        self._placeholder_to_original: dict[str, str] = {}
        self._original_to_placeholder: dict[str, str] = {}
        self._counters: dict[str, int] = {}
        self._counts: Counter[str] = Counter()

    def _make_replacer(self, entity_type: str):
        def replace_fn(original_value: str) -> str:
            existing = self._original_to_placeholder.get(original_value)
            if existing is not None:
                return existing

            next_idx = self._counters.get(entity_type, 0) + 1
            self._counters[entity_type] = next_idx
            placeholder = f"[{entity_type}_{next_idx}]"

            self._original_to_placeholder[original_value] = placeholder
            self._placeholder_to_original[placeholder] = original_value
            return placeholder

        return replace_fn

    def mask(self, text: str) -> MaskedPrompt:
        """Analyze and replace detected PII with numbered placeholders."""
        if not text or not text.strip():
            return MaskedPrompt(text=text, counts={})

        raw_results = self._analyzer.analyze(
            text=text,
            language=self._language,
            entities=self._entities,
            score_threshold=self._score_threshold,
            allow_list=self._allow_list,
        )

        if not raw_results:
            return MaskedPrompt(text=text, counts={})

        # Convert analyzer RecognizerResult -> anonymizer RecognizerResult for strict typing
        anonymizer_results: list[RecognizerResult] = [
            RecognizerResult(
                entity_type=res.entity_type,
                start=res.start,
                end=res.end,
                score=res.score,
            )
            for res in raw_results
        ]

        detected_types = {res.entity_type for res in anonymizer_results}
        operators: dict[str, OperatorConfig] = {
            entity_type: OperatorConfig(
                "custom", {"lambda": self._make_replacer(entity_type)}
            )
            for entity_type in detected_types
        }
        operators["DEFAULT"] = OperatorConfig(
            "custom", {"lambda": self._make_replacer("REDACTED")}
        )

        anonymized = self._anonymizer.anonymize(
            text=text,
            analyzer_results=anonymizer_results,
            operators=operators,
        )

        turn_counts: Counter[str] = Counter()
        for item in anonymized.items:
            turn_counts[item.entity_type] += 1
            self._counts[item.entity_type] += 1

        if turn_counts:
            logger.info("Presidio masked entities: %s", dict(turn_counts))

        return MaskedPrompt(text=anonymized.text, counts=dict(turn_counts))

    def restore(self, llm_response: str) -> str:
        """Restore placeholders back into the LLM reply in a single regex pass."""
        if not llm_response or not self._placeholder_to_original:
            return llm_response

        return PLACEHOLDER_PATTERN.sub(
            lambda m: self._placeholder_to_original.get(m.group(0), m.group(0)),
            llm_response,
        )

    @property
    def total_counts(self) -> dict[str, int]:
        return dict(self._counts)


class PiiGuard:
    """
    Shared engine loaded once at startup with built-in recognizers
    plus rules from 'custom pii.yaml'.
    """

    def __init__(
        self,
        yaml_path: str | Path = DEFAULT_PII_YAML,
        score_threshold: float = 0.35,
        allow_list: Iterable[str] = DEFAULT_ALLOW_LIST,
        fail_closed: bool = True,
    ) -> None:
        self.yaml_path = Path(yaml_path)
        self.score_threshold = score_threshold
        self.allow_list = tuple(allow_list)

        if not self.yaml_path.exists():
            msg = f"Custom PII rules file not found: {self.yaml_path}"
            if fail_closed:
                raise FileNotFoundError(msg)
            logger.warning("%s — falling back to built-in recognizers only.", msg)

        self._analyzer = AnalyzerEngine()
        if self.yaml_path.exists():
            self._analyzer.registry.add_recognizers_from_yaml(str(self.yaml_path))
            logger.info("Loaded custom Presidio recognizers from %s", self.yaml_path)

        self._anonymizer = AnonymizerEngine()

    def new_session(self, language: str = "en") -> PiiSession:
        # Keep language="en" if your YAML rules register supported_language: "en"
        # so regex rules still fire on mixed English/Kiswahili queries.
        return PiiSession(
            analyzer=self._analyzer,
            anonymizer=self._anonymizer,
            language=language,
            score_threshold=self.score_threshold,
            allow_list=self.allow_list,
        )


_guard_instance: PiiGuard | None = None


def get_pii_guard(yaml_path: str | Path = DEFAULT_PII_YAML) -> PiiGuard:
    global _guard_instance
    if _guard_instance is None:
        _guard_instance = PiiGuard(yaml_path=yaml_path)
    return _guard_instance
