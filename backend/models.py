from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, HttpUrl, PastDate

Email = Annotated[str, Field(pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$")]


class Input(BaseModel):
    model_config = ConfigDict(
        extra="forbid", str_strip_whitespace=True, str_max_length=200
    )


RequiredText = Annotated[str, Field(min_length=1)]


class Profile(Input):
    position: RequiredText
    date_of_birth: PastDate
    sex: RequiredText
    country: RequiredText
    phone: RequiredText
    address: RequiredText
    address_other: str = ""
    city: RequiredText
    dorm_room: str = ""
    agent_name: str = ""
    agent_phone: str = ""
    agent_email: Email | None = None
    previous_school: RequiredText
    previous_club: str = ""
    class_year: RequiredText
    semester: Literal["Spring", "Fall"]
    scholarship: Literal["Full", "Partial", "None"]
    transfer: bool = Field(strict=True)
    needs_tour: bool = Field(strict=True)
    highlights: list[HttpUrl] = Field(default_factory=list, max_length=20)
    notes: str = Field("", max_length=4000)


class Player(Input):
    first_name: str = Field(min_length=1)
    last_name: str = Field(min_length=1)
    commitment: Literal["Interested", "Committed", "Not interested"]
    profile: Profile

    def values_for_db(self) -> tuple[str, ...]:
        return (
            self.first_name,
            self.last_name,
            self.commitment,
            self.profile.model_dump_json(),
        )


class Completion(Input):
    done: bool = Field(strict=True)


class Step(Completion):
    code: str
    label: str


class Record(Player):
    id: int
    steps: list[Step]
    progress: int
