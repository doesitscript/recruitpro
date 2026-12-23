from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse

from . import store
from .database import migrate, transaction
from .models import Completion, Player, Record


@asynccontextmanager
async def lifespan(_: FastAPI) -> AsyncIterator[None]:
    migrate()
    yield


app = FastAPI(lifespan=lifespan)
PLAYERS = "/api/players"
ITEM = PLAYERS + "/{player_id}"


@app.exception_handler(store.MissingRecord)
async def missing(_: Request, _error: Exception) -> JSONResponse:
    return JSONResponse({"detail": "Player or step unavailable"}, status_code=404)


@app.get(PLAYERS, operation_id="list_players")
def roster() -> list[Record]:
    """List current player profiles and onboarding progress."""
    with transaction() as db:
        return store.roster(db)


@app.post(PLAYERS, operation_id="create_player", status_code=201)
def create(player: Player) -> Record:
    """Register a prospect."""
    with transaction() as db:
        return store.save(db, player)


@app.put(ITEM, operation_id="replace_player")
def replace(player_id: int, player: Player) -> Record:
    """Replace profile details while retaining step history."""
    with transaction() as db:
        return store.save(db, player, player_id)


@app.put(ITEM + "/steps/{code}", operation_id="set_completion")
def complete(player_id: int, code: str, completion: Completion) -> Record:
    """Mark or reopen an applicable requirement."""
    with transaction() as db:
        return store.set_step(db, player_id, code, done=completion.done)


@app.delete(ITEM, operation_id="delete_player", status_code=204)
def delete(player_id: int) -> None:
    """Remove one player and their progress."""
    with transaction() as db:
        store.remove(db, player_id)
