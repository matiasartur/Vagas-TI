import pytest

from app.locations import Location, build_location, parse_location


@pytest.mark.parametrize(
    ("text", "expected"),
    [
        ("Campo Grande MS  (Híbrido)", Location("Campo Grande", "Mato Grosso do Sul", "Brasil")),
        ("São Paulo, São Paulo, Brasil", Location("São Paulo", "São Paulo", "Brasil")),
        ("Nova Lima, Brasil", Location("Nova Lima", "", "Brasil")),
        ("Valinhos/SP", Location("Valinhos", "São Paulo", "Brasil")),
        ("São Paulo  (Presencial)", Location("São Paulo", "São Paulo", "Brasil")),
        ("Recife", Location("Recife", "", "Brasil")),
        ("Minas Gerais", Location("", "Minas Gerais", "Brasil")),
        ("Lisboa, Portugal", Location("Lisboa", "", "Portugal")),
        ("Remoto", Location()),
        ("", Location()),
    ],
)
def test_parses_location_text(text, expected):
    assert parse_location(text) == expected


def test_build_location_expands_state_abbreviation():
    assert build_location("Curitiba", "PR") == Location("Curitiba", "Paraná", "Brasil")


def test_build_location_keeps_empty_location_without_country():
    assert build_location("", "") == Location()
