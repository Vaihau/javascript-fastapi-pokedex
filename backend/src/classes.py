from pydantic import BaseModel, HttpUrl


class Language(BaseModel):
    name: str

class Name(BaseModel):
    name: str
    language: Language

class PokemonSpecies(BaseModel):
    id: int
    sprite: HttpUrl
    names: list[Name]

class PokemonIntro(BaseModel):
    name: str
    details: HttpUrl
    sprite: HttpUrl
    flavor_text: str

class Stat(BaseModel):
    name: str

class PokemonStat(BaseModel):
    base_stat: int
    stat: Stat

class PokemonType(BaseModel):
    slot: int
    type: Stat

class PokemonDetails(BaseModel):
    height: int
    weight: int
    stats: list[PokemonStat]
    types: list[PokemonType]