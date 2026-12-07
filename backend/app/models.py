from dataclasses import asdict, dataclass, field

from app.locations import Location

NOT_INFORMED = "Não informado"
LEVEL_INTERNSHIP = "Estágio"
LEVEL_JUNIOR = "Júnior"


@dataclass
class Job:
    id: str
    source: str
    level: str | None
    title: str
    company: str
    city: str
    state: str
    country: str
    workplace: str
    published_at: str
    application_deadline: str | None
    url: str
    description: str
    matched_keywords: list[str] = field(default_factory=list)

    @property
    def location(self) -> str:
        parts = [part for part in (self.city, self.state, self.country) if part]
        return ", ".join(dict.fromkeys(parts))


def location_fields(location: Location) -> dict[str, str]:
    return {"city": location.city, "state": location.state, "country": location.country}


def serialize_job(job: Job) -> dict:
    job_data = asdict(job)
    job_data["location"] = job.location
    del job_data["description"]
    return job_data
