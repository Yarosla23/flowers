from __future__ import annotations

import re
import unicodedata


def sanitize_plain_text(value: str | None) -> str:
    if value is None:
        return ""
    return " ".join(value.strip().split())


def slugify(value: str) -> str:
    normalized = unicodedata.normalize("NFKD", value)
    ascii_value = normalized.encode("ascii", "ignore").decode("ascii")
    slug = re.sub(r"[^a-zA-Z0-9]+", "-", ascii_value).strip("-").lower()
    return slug or "item"
