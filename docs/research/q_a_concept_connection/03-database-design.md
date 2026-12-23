# 3 · How do two tables become one player on screen?

[1 · MVC](01-mvc.md) / [2 · Request flow](02-ui-to-database.md) / **3 · Tables** / [4 · SQL views](04-database-views.md) / [5 · Naming and organization](05-stack-naming-and-organization.md)

**One player can have many completed forms.** A player has one row in `players`. Each checked form adds one row in `completions`. The list of possible forms lives in Python. That last detail explains how the UI can show four unchecked boxes for a brand-new recruit.

## Where is the design defined?

At startup [main.py](https://github.com/Hulklantern2/RecruitPro/blob/176b16ca443e14c7cca02a1276a8856d8657f628/backend/main.py) calls [migrate()](https://github.com/Hulklantern2/RecruitPro/blob/176b16ca443e14c7cca02a1276a8856d8657f628/backend/database.py). It checks SQLite's schema version and runs [001.sql](https://github.com/Hulklantern2/RecruitPro/blob/176b16ca443e14c7cca02a1276a8856d8657f628/backend/migrations/001.sql) for version zero. Ethan uses `RECRUITPRO_DB` or defaults to `RecruitPro.sqlite3`. The diagram shows the columns created by that migration.

> **Terminology · Database schema and model**
>
> The **database schema** defines tables, columns, keys and constraints. A **migration** is a versioned change to that schema. A **Pydantic model** describes and validates data in Python. Adding a field to `Record` alone creates no SQLite column. For example, `progress` is a **derived value** calculated by Python.

```mermaid
erDiagram
    players ||--o{ completions : has
    players {
        INTEGER id PK
        TEXT first_name
        TEXT last_name
        TEXT commitment
        TEXT profile
    }
    completions {
        INTEGER player_id PK, FK
        TEXT code PK
    }
```

- **Primary key (PK)** uniquely identifies a row. Two people can share a name. Their IDs still distinguish them.
- **Foreign key (FK)** connects each completion to one player. `transaction()` enables foreign keys on each connection. `ON DELETE CASCADE` removes a deleted player's completions.
- **Composite key** means the pair `(player_id, code)` must be unique. Players 7 and 8 can both finish CDF. Checking CDF twice for player 7 still leaves one row because `set_step()` uses `INSERT OR IGNORE`.
- **JSON inside a column** keeps the profile together. [Player.values_for_db()](https://github.com/Hulklantern2/RecruitPro/blob/176b16ca443e14c7cca02a1276a8856d8657f628/backend/models.py) serializes the nested profile to text. SQLite checks valid JSON. Pydantic checks its meaning, such as whether a birth date is in the past. `Profile.model_validate_json()` reconstructs the object on read.

## Can I follow two actual shapes of data?

Here is a fictional snapshot. The first table omits the other player columns for readability.

| players.id | first_name |
| --- | --- |
| 7 | Alex |
| 8 | Sam |

| completions.player_id | code |
| --- | --- |
| 7 | cdf |
| 7 | transcript |

In [store.roster()](https://github.com/Hulklantern2/RecruitPro/blob/176b16ca443e14c7cca02a1276a8856d8657f628/backend/store.py), follow these operations in order.

1. Read all completion pairs. Group them in a Python dictionary keyed by player ID, here `{7: {"cdf", "transcript"}}`. Each value is a set for looking up a code.
2. Read all players newest ID first. For Sam, lookup of ID 8 falls back to an empty set. For Alex, lookup of ID 7 returns two codes. This takes two queries for the whole roster regardless of player count.
3. For each player, `record()` walks `COMMON` in order, creating a `Step` with a label and a yes/no value for each code. Alex has `affidavit=false`, `application=false`, `transcript=true`, `cdf=true`. The calculation is `round(100 × 2 ÷ 4) = 50`. Sam gets 0.
4. FastAPI returns a list of Python `Record` objects as JSON. [api.ts](https://github.com/Hulklantern2/RecruitPro/blob/176b16ca443e14c7cca02a1276a8856d8657f628/frontend/src/api.ts) calls each returned shape `Player`. [PlayerRow](https://github.com/Hulklantern2/RecruitPro/blob/176b16ca443e14c7cca02a1276a8856d8657f628/frontend/src/App.tsx) displays the result. The browser never has to match player IDs to completion rows.

For **one player** after a save, `find(db, player_id)` reads the player first, then just that player's codes. Both paths reuse `record()`. Neither stores a percentage. Reopening a form removes its row, so these tables cannot tell you when it was previously completed.

| Direction | TypeScript | Python | SQLite |
| --- | --- | --- | --- |
| Save profile | `Details` | `Player` containing `Profile` | One `players` row |
| Change a checkbox | ID, code and `{done}` | URL arguments and `Completion` | Pair present or absent |
| Display roster entry | `Player` | `Record` containing `Step` objects | Combined from both tables and Python rules |

> **Terminology · Row, record and interface**
>
> Say **row** for a single SQL result and **`Record`** for the assembled Python response object. The TypeScript **interface** `Player` describes that response for the type checker. It performs no runtime validation. The same name `Player` on the Python side describes the input to a save.

## Could SQLite combine them instead?

Yes. This **teaching query** returns one line per matching completion, keeping players with no matches. You can try it against a disposable copy of the schema. The app currently does the matching in Python.

```sql
SELECT p.id, p.first_name, c.code
FROM players AS p
LEFT JOIN completions AS c ON c.player_id = p.id
ORDER BY p.id, c.code;
```

| id | first_name | code |
| --- | --- | --- |
| 7 | Alex | cdf |
| 7 | Alex | transcript |
| 8 | Sam | NULL |

`p` and `c` are short names for the tables. `ON` tells SQLite which keys match. `LEFT JOIN` preserves Sam with a missing value (`NULL`). An inner join would drop Sam. Alex appears twice because the query has one row per match. To get one line per player, group those rows as in [the SQL view example](04-database-views.md). To recreate the current screen you still need labels and unchecked steps.

> **Terminology · Relationship and join**
>
> A **relationship** describes how the data is connected. A **JOIN** is a SQL operation that matches rows. The current roster uses two SELECTs and **groups the results in Python**. “One-to-many relationship” is accurate for both implementations. Say “the example query uses a LEFT JOIN” when discussing the SQL above.

**Future design question.** If attachments become supported, one player could have two files and two completed forms. Joining both collections directly by player ID would yield four combinations. Counting those rows would overstate progress. Count each collection separately before joining the summaries, or load each collection separately as the roster already does for completions. There is no attachment table today.
