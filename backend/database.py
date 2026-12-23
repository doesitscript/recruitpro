import os
import sqlite3
from collections.abc import Iterator
from contextlib import closing, contextmanager
from pathlib import Path

from dotenv import load_dotenv


@contextmanager
def transaction() -> Iterator[sqlite3.Connection]:
    path = os.getenv("RECRUITPRO_DB", "recruitpro.sqlite3")
    with closing(sqlite3.connect(path)) as db, db:
        db.row_factory = sqlite3.Row
        db.execute("PRAGMA foreign_keys = ON")
        yield db


def migrate() -> None:
    load_dotenv()
    with transaction() as db:
        version = db.execute("PRAGMA user_version").fetchone()[0]
        if version == 0:
            script = Path(__file__).parent / "migrations/001.sql"
            db.executescript(script.read_text(encoding="utf8"))
        elif version != 1:
            raise RuntimeError("Unsupported RecruitPro database version")


if __name__ == "__main__":
    migrate()
