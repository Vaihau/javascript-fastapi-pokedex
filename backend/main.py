import uvicorn, httpx, asyncio, functools, os

from dotenv import find_dotenv, load_dotenv
from contextlib import asynccontextmanager
from cachetools import TTLCache
from pydantic import BaseModel, HttpUrl
from fastapi import FastAPI, Request, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from src.classes import *


dotenv_path: str = find_dotenv()
load_dotenv(dotenv_path)


POKEAPI: HttpUrl = "https://pokeapi.co/api/v2"
SPRITES: HttpUrl = "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/dream-world"
CONCURRENCY: int = 30


_origins: list[str] = os.getenv("ORIGINS")
_cache: TTLCache = TTLCache(maxsize = 256, ttl = 3600 * 48)


def cached():
    def decorator(func):
        @functools.wraps(func)
        async def wrapper(*args, **kwargs):
            key: tuple = (func.__name__,) + args + tuple(sorted(kwargs.items()))
            if key in _cache:
                return _cache[key]
            result = await func(*args, **kwargs)
            _cache[key] = result
            return result
        return wrapper
    return decorator


@asynccontextmanager
async def lifespan(app: FastAPI):
    app.state.client = httpx.AsyncClient(timeout = 20.0)
    yield
    await app.state.client.aclose()


app = FastAPI(
    lifespan = lifespan,
    openapi_url = None
)


app.add_middleware(
    CORSMiddleware,
    allow_origins = _origins,
    # allow_credentials = True,
    allow_methods = ["GET"],
    allow_headers = ["Content-Type"]
)


@app.exception_handler(httpx.TimeoutException)
async def timeout_handler():
    return JSONResponse(status_code = 504, content = {"detail": "PokéAPI request timed out"})


@app.exception_handler(httpx.HTTPStatusError)
async def upstream_status_handler(exc: httpx.HTTPStatusError):
    status: int = exc.response.status_code
    if status == 404:
        return JSONResponse(status_code = 404, content = {"detail": "Not found on PokéAPI"})
    return JSONResponse(status_code = 502, content = {"detail": f"PokéAPI returned {status}"})


@app.get("/")
def home():
    return JSONResponse(status_code = 200, content = {"detail": " API running"})


@app.get("/pokemon-species", response_model = list[PokemonSpecies])
@cached()
async def get_all_pokemon_species(limit: int = 493):
    client: httpx.AsyncClient = app.state.client

    list_resp: httpx.Response = await client.get(f"{POKEAPI}/pokemon-species", params = {"limit": limit})
    list_resp.raise_for_status()
    urls: list[HttpUrl] = [item["url"] for item in list_resp.json()["results"]]

    sem = asyncio.Semaphore(CONCURRENCY)

    async def fetch_one(url: HttpUrl) -> PokemonSpecies | None:
        async with sem:
            try:
                r: httpx.Response = await client.get(url)
                r.raise_for_status()
                data = r.json()
                return PokemonSpecies(
                    id = data["id"],
                    sprite = f"{SPRITES}/{data['id']}.svg",
                    names = [Name(**n) for n in data["names"]]
                )
            except Exception:
                return None

    results: list[PokemonSpecies] = await asyncio.gather(*[fetch_one(u) for u in urls])
        
    return [r for r in results if r is not None]


@app.get("/pokemon-species/{id}/{language}", response_model = PokemonIntro)
@cached()
async def get_flavor_text(id: int, language: str, request: Request, version: str = "x"):
    client: httpx.AsyncClient = app.state.client
    
    r: httpx.Response = await client.get(f"{POKEAPI}/pokemon-species/{id}")
    r.raise_for_status()
    data = r.json()

    entry: dict = next(
        (e for e in data["flavor_text_entries"]
        if e["language"]["name"] == language and e["version"]["name"] == version),
        None
    )

    if not entry:
        raise HTTPException(status_code = 404, detail = "No flavor text found for this language")
    
    base_url: str = str(request.base_url).rstrip("/")

    return PokemonIntro(
        name = next(
            (n["name"] for n in data["names"] if n["language"]["name"] == language),
            None
        ),
        details = HttpUrl(f"{base_url}/details/{id}"),
        sprite = HttpUrl(f"{SPRITES}/{data['id']}.svg"),
        flavor_text = entry["flavor_text"]
    )


@app.get("/details/{id}", response_model = PokemonDetails)
@cached()
async def get_details(id: int):
    client: httpx.AsyncClient = app.state.client
    
    r: httpx.Response = await client.get(f"{POKEAPI}/pokemon/{id}")
    r.raise_for_status()
    data = r.json()

    result = PokemonDetails(
        height = data['height'],
        weight = data['weight'],
        stats = [PokemonStat(**s) for s in data["stats"]],
        types = [PokemonType(**t) for t in data["types"]]
    )
    
    return result


@app.get("/type/{name}/{lang}")
@cached()
async def get_details(name: str, lang: str):
    client: httpx.AsyncClient = app.state.client
    
    r: httpx.Response = await client.get(f"{POKEAPI}/type/{name}")
    r.raise_for_status()
    data = r.json()

    name = next(
        (n["name"] for n in data["names"] if n["language"]["name"] == lang),
        None
    )

    if name is None:
        raise HTTPException(status_code = 404, detail = f"No name found for language '{lang}'")
    
    return name


if __name__ == "__main__":
    uvicorn.run("main:app", host = '127.0.0.1', port = 8000, reload = True)
