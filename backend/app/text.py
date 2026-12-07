import re
import unicodedata

SENIOR_ROLE_PATTERN = r"\b(senior|sr|pleno|lead|lider|especialista|staff|principal|head)\b"
JUNIOR_PATTERN = r"\b(junior|jr)\b"


def remove_accents(text: str) -> str:
    decomposed = unicodedata.normalize("NFKD", text)
    return "".join(char for char in decomposed if not unicodedata.combining(char))


def normalize(text: str) -> str:
    return remove_accents(text).lower().strip()


def compact(text: str) -> str:
    return re.sub(r"[^a-z0-9+#]", "", normalize(text))


def mentions_internship(text: str) -> bool:
    return "estagi" in normalize(text)


def mentions_junior(text: str) -> bool:
    return re.search(JUNIOR_PATTERN, normalize(text)) is not None


def mentions_senior_role(text: str) -> bool:
    return re.search(SENIOR_ROLE_PATTERN, normalize(text)) is not None
