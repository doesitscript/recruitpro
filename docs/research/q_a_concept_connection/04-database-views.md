# 4 · What would a database view do for RecruitPro?

[1 · MVC](01-mvc.md) / [2 · Request flow](02-ui-to-database.md) / [3 · Tables](03-database-design.md) / **4 · SQL views** / [5 · Naming and organization](05-stack-naming-and-organization.md)

**A SQLite view gives a SELECT query a name.** Code can read it much like a table. An ordinary view saves the query definition and reads the underlying data when queried. A React view such as `PlayerRow` draws the result on screen. These two uses of “view” can coexist.

The current [migration](https://github.com/Hulklantern2/RecruitPro/blob/176b16ca443e14c7cca02a1276a8856d8657f628/backend/migrations/001.sql) creates two tables and **no SQL views**. [store.record()](https://github.com/Hulklantern2/RecruitPro/blob/176b16ca443e14c7cca02a1276a8856d8657f628/backend/store.py) already assembles display data in Python. That function is the closest analogy to a reusable query here, although SQLite cannot select from a Python `Record`.

> **Terminology · Three meanings of view**
>
> Use **React component** for the screen element (`PlayerRow`), **response model** for the data sent to it (`Record`) and **[SQL view](https://sqlite.org/lang_createview.html)** for a named database query (`player_form_counts` in the example below). If someone asks to “change the view,” ask whether they mean the layout, the returned fields or the SQL calculation.

## Could we reuse a query for a future form-count report?

Imagine a coach asking “How many forms has each recruit completed?” Use the [same fictional players](03-database-design.md). This example is for a disposable database with the current schema. It is outside the app's migrations.

```sql
CREATE VIEW player_form_counts AS
SELECT p.id AS player_id, p.first_name, p.last_name,
       COUNT(c.code) AS completed_count
FROM players AS p
LEFT JOIN completions AS c ON c.player_id = p.id
GROUP BY p.id, p.first_name, p.last_name;
```

`GROUP BY` collapses Alex's two matches into one group. `COUNT(c.code)` ignores the missing code in Sam's group. `COUNT(*)` would count Sam's placeholder row and incorrectly report one. Grouping by ID keeps recruits with identical names separate.

```sql
SELECT player_id, first_name, completed_count
FROM player_form_counts
ORDER BY player_id;
```

| player_id | first_name | completed_count |
| --- | --- | --- |
| 7 | Alex | 2 |
| 8 | Sam | 0 |

Now reopen CDF for Alex using the existing checkbox logic. `set_step()` deletes `(7, 'cdf')` from `completions`. The next query after commit reports **1** for Alex and **0** for Sam. An already open report would still need to request fresh data to redraw.

> **Terminology · Querying a view and refreshing a screen**
>
> For this SQLite example, say “**query the view again**” to read current counts. A **materialized view** stores query results and may need a refresh. The ordinary view here stores only the definition. The browser still has its own state, so the report would need to **refetch** the counts and **re-render**.

## How would that reach the UI?

```mermaid
flowchart TB
    R["Possible React report"] -->|request via api.ts| F["Possible FastAPI read action"]
    F --> S["Possible store.py report function"]
    S -->|SELECT| V["player_form_counts view"]
    V -->|reads| P[(players)]
    V -->|reads| C[(completions)]
    V -.->|one row per player| S
    S -.->|summary objects| F
    F -.->|JSON via api.ts| R
    E["Existing complete action"] --> W["store.set_step"]
    W -->|insert or delete| C
```

1. **Define once.** An approved implementation would need a new migration and a version upgrade path in [database.py](https://github.com/Hulklantern2/RecruitPro/blob/176b16ca443e14c7cca02a1276a8856d8657f628/backend/database.py). Editing `001.sql` alone would miss databases already at version 1.
2. **Read in the store.** A report function could use the connection from `transaction()`. To look up a single ID it could bind a parameter to the outer query. The view definition stays the same for all players.

   ```python
   row = db.execute(
       "SELECT player_id, completed_count FROM player_form_counts WHERE player_id = ?",
       (player_id,),
   ).fetchone()
   ```

   No row means the player is missing. A row with a zero count means the player exists and has no recorded completions.
3. **Return only the summary.** A [main.py](https://github.com/Hulklantern2/RecruitPro/blob/176b16ca443e14c7cca02a1276a8856d8657f628/backend/main.py) action could return a small validated response through [api.ts](https://github.com/Hulklantern2/RecruitPro/blob/176b16ca443e14c7cca02a1276a8856d8657f628/frontend/src/api.ts) to a React report. The roster's existing `Record` requires a profile and all four steps. Two result columns cannot fill it.
4. **Keep writes on the tables.** This SQLite view is read-only. The existing completion action knows which individual code to insert or remove. Setting a total to 2 would leave the identities of those two forms ambiguous.

## Should we add this view now?

**Keep the current roster path.** It already needs each code to draw the checkboxes. A count alone loses those details. A shared view becomes useful if several reports need the same totals. For a single report, a grouped query inside the store might be enough.

One subtle difference matters before reusing the example. The view counts **all stored codes**. The Python calculation counts only codes in `COMMON`. The API rejects unknown codes, but the SQL schema has no list of allowed codes. If a future import inserted an obsolete code, the totals could disagree. Decide which codes count and test that rule before using a view for progress. Even four completed common forms establish only form completion, not eligibility.
