from pydantic import BaseModel, Field
from typing import Literal


class ComplaintCreate(BaseModel):
    title: str = Field(min_length=5, max_length=100)

    category: Literal[
        "Road Damage",
        "Garbage",
        "Water Leakage",
        "Streetlights",
        "Other"
    ]

    description: str = Field(min_length=10, max_length=1000)

    location: str = Field(min_length=3, max_length=200)
