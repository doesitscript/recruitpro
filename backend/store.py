from sqlite3 import Connection, Row

from .models import Player, Profile, Record, Step

COMMON = {
    "affidavit": "Affidavit",
    "application": "Application form 1",
    "transcript": "High school transcript or GED",
    "cdf": "CDF",
}


class MissingRecord(Exception):
    pass


def record(row: Row, completed: set[str]) -> Record:
    steps = [
        Step(code=code, label=label, done=code in completed)
        for code, label in COMMON.items()
    ]
    return Record.model_validate(
        {
            **row,
            "profile": Profile.model_validate_json(row["profile"]),
            "steps": steps,
            "progress": round(100 * sum(step.done for step in steps) / len(steps)),
        }
    )


def roster(db: Connection) -> list[Record]:
    completed: dict[int, set[str]] = {}
    for player_id, code in db.execute("SELECT player_id,code FROM completions"):
        completed.setdefault(player_id, set()).add(code)
    return [
        record(row, completed.get(row["id"], set()))
        for row in db.execute("SELECT * FROM players ORDER BY id DESC")
    ]


def find(db: Connection, player_id: int) -> Record:
    row = db.execute("SELECT * FROM players WHERE id=?", (player_id,)).fetchone()
    if row is None:
        raise MissingRecord
    codes = db.execute("SELECT code FROM completions WHERE player_id=?", (player_id,))
    return record(row, {code for (code,) in codes})


def save(db: Connection, player: Player, player_id: int | None = None) -> Record:
    if player_id is None:
        cursor = db.execute(
            """INSERT INTO players(first_name,last_name,commitment,profile)
               VALUES(?,?,?,?)""",
            player.values_for_db(),
        )
        player_id = cursor.lastrowid
        if player_id is None:
            raise RuntimeError("Missing player ID")
    else:
        db.execute(
            """UPDATE players SET first_name=?,last_name=?,
                    commitment=?,profile=? WHERE id=?""",
            (*player.values_for_db(), player_id),
        )
    return find(db, player_id)


def set_step(db: Connection, player_id: int, code: str, *, done: bool) -> Record:
    if code not in COMMON:
        raise MissingRecord
    find(db, player_id)
    if done:
        db.execute("INSERT OR IGNORE INTO completions VALUES(?,?)", (player_id, code))
    else:
        db.execute(
            "DELETE FROM completions WHERE player_id=? AND code=?", (player_id, code)
        )
    return find(db, player_id)


def remove(db: Connection, player_id: int) -> None:
    if not db.execute("DELETE FROM players WHERE id=?", (player_id,)).rowcount:
        raise MissingRecord
