import re
from dataclasses import dataclass

from app.text import normalize

BRAZIL = "Brasil"

STATE_NAMES_BY_ABBREVIATION = {
    "AC": "Acre",
    "AL": "Alagoas",
    "AP": "Amapá",
    "AM": "Amazonas",
    "BA": "Bahia",
    "CE": "Ceará",
    "DF": "Distrito Federal",
    "ES": "Espírito Santo",
    "GO": "Goiás",
    "MA": "Maranhão",
    "MT": "Mato Grosso",
    "MS": "Mato Grosso do Sul",
    "MG": "Minas Gerais",
    "PA": "Pará",
    "PB": "Paraíba",
    "PR": "Paraná",
    "PE": "Pernambuco",
    "PI": "Piauí",
    "RJ": "Rio de Janeiro",
    "RN": "Rio Grande do Norte",
    "RS": "Rio Grande do Sul",
    "RO": "Rondônia",
    "RR": "Roraima",
    "SC": "Santa Catarina",
    "SP": "São Paulo",
    "SE": "Sergipe",
    "TO": "Tocantins",
}

STATE_NAMES_BY_NORMALIZED_NAME = {normalize(name): name for name in STATE_NAMES_BY_ABBREVIATION.values()}

STATES_WITH_CAPITAL_OF_SAME_NAME = {"São Paulo", "Rio de Janeiro"}

COUNTRY_NAMES_BY_NORMALIZED_NAME = {
    "brasil": BRAZIL,
    "brazil": BRAZIL,
    "portugal": "Portugal",
    "eua": "Estados Unidos",
    "usa": "Estados Unidos",
    "estados unidos": "Estados Unidos",
    "canada": "Canadá",
    "alemanha": "Alemanha",
    "espanha": "Espanha",
    "argentina": "Argentina",
    "irlanda": "Irlanda",
    "reino unido": "Reino Unido",
    "holanda": "Holanda",
    "exterior": "Exterior",
}

WORKPLACE_WORDS = {"remoto", "remote", "hibrido", "presencial", "home office"}

PART_SEPARATORS = r"[,/|]|\s[-–]\s"
CITY_WITH_STATE_SUFFIX = r"^(.*\S)\s+([A-Za-z]{2})$"


@dataclass
class Location:
    city: str = ""
    state: str = ""
    country: str = ""


def find_state_by_name(text: str) -> str:
    return STATE_NAMES_BY_NORMALIZED_NAME.get(normalize(text), "")


def find_state(text: str) -> str:
    stripped = text.strip()

    if len(stripped) == 2:
        return STATE_NAMES_BY_ABBREVIATION.get(stripped.upper(), "")

    return find_state_by_name(stripped)


def find_country(text: str) -> str:
    return COUNTRY_NAMES_BY_NORMALIZED_NAME.get(normalize(text), "")


def split_city_and_state(text: str) -> tuple[str, str]:
    match = re.match(CITY_WITH_STATE_SUFFIX, text.strip())

    if match and find_state(match.group(2)):
        return match.group(1).strip(), find_state(match.group(2))

    return text.strip(), ""


def split_location_parts(text: str) -> list[str]:
    without_parentheses = re.sub(r"\(.*?\)", " ", text)
    parts = [part.strip() for part in re.split(PART_SEPARATORS, without_parentheses)]
    return [part for part in parts if part and normalize(part) not in WORKPLACE_WORDS]


def parse_single_part(part: str) -> Location:
    country = find_country(part)
    if country:
        return Location(country=country)

    state = find_state(part)
    if state in STATES_WITH_CAPITAL_OF_SAME_NAME:
        return Location(city=state, state=state)

    if state:
        return Location(state=state)

    city, state = split_city_and_state(part)
    return Location(city=city, state=state)


def parse_several_parts(parts: list[str]) -> Location:
    city, state = split_city_and_state(parts[0])
    location = Location(city=city, state=state)

    for part in parts[1:]:
        country = find_country(part)
        if country:
            location.country = country
            continue

        location.state = location.state or find_state(part)

    return location


def with_default_country(location: Location) -> Location:
    if not location.country and (location.city or location.state):
        location.country = BRAZIL

    return location


def parse_location(text: str) -> Location:
    parts = split_location_parts(text)

    if not parts:
        return Location()

    if len(parts) == 1:
        return with_default_country(parse_single_part(parts[0]))

    return with_default_country(parse_several_parts(parts))


def build_location(city: str, state: str) -> Location:
    clean_state = find_state(state) or state.strip()
    return with_default_country(Location(city=city.strip(), state=clean_state))
