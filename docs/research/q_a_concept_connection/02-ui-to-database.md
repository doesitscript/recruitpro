# 2 · How does a click reach SQLite and come back?

[1 · MVC](01-mvc.md) / **2 · Request flow** / [3 · Tables](03-database-design.md) / [4 · SQL views](04-database-views.md) / [5 · Naming and organization](05-stack-naming-and-organization.md)

Imagine fictional player **7** with zero forms complete. Expand **Forms and contact** and check **CDF**. The browser sends just the identity of the player, the form code and the desired state. The server works out the new percentage.

```mermaid
sequenceDiagram
    actor User
    participant UI as React App
    participant Client as api.ts
    participant API as FastAPI
    participant Store as store.py
    participant DB as SQLite
    User->>UI: Check CDF
    UI->>Client: toggle(7, "cdf", true)
    Client->>API: PUT /api/players/7/steps/cdf via Vite
    API->>Store: complete calls set_step
    Store->>DB: find player and completed codes
    DB-->>Store: Player 7, no codes
    Store->>DB: INSERT OR IGNORE (7, cdf)
    Store->>DB: find again
    DB-->>Store: Player 7, code cdf
    Store-->>API: Record with four steps and progress 25
    API-->>Client: After commit, 200 with JSON
    Client-->>UI: Updated player
    UI-->>User: CDF checked, 1 of 4, 25%
```

> **Terminology · Event handler, callback and props**
>
> In React, call the checkbox’s `onChange` function an **[event handler](https://react.dev/learn/responding-to-events)**. The parent gives `PlayerRow` a function named `change`. That function is a **callback**, and it reaches the child through a **prop** (an input to a component). “The handler calls the callback” describes the two functions you step through before reaching the API client.

## Where would I put a breakpoint?

1. **Event.** In [App.tsx](https://github.com/Hulklantern2/RecruitPro/blob/176b16ca443e14c7cca02a1276a8856d8657f628/frontend/src/App.tsx), find `PlayerRow` and `onChange`. The checkbox passes `step.code` and `e.target.checked` to `change`. The parent supplies that function and already knows `player.id`. Its `run()` sets the busy flag while work is pending.
2. **Network.** [api.ts](https://github.com/Hulklantern2/RecruitPro/blob/176b16ca443e14c7cca02a1276a8856d8657f628/frontend/src/api.ts) builds the URL in `toggle()`. Its shared `request()` uses `fetch` to send the JSON body `{"done":true}`. In local development [Vite](https://github.com/Hulklantern2/RecruitPro/blob/176b16ca443e14c7cca02a1276a8856d8657f628/frontend/vite.config.ts) forwards `/api` from the UI server to the backend, normally port 8174. Uvicorn runs the Python app.
3. **Controller.** In [main.py](https://github.com/Hulklantern2/RecruitPro/blob/176b16ca443e14c7cca02a1276a8856d8657f628/backend/main.py), the line beginning `@app.put(ITEM +` registers the route. FastAPI gets `7` and `cdf` from the URL and validates the body against [Completion](https://github.com/Hulklantern2/RecruitPro/blob/176b16ca443e14c7cca02a1276a8856d8657f628/backend/models.py). The function `complete()` passes the database connection and values into `set_step()`.
4. **Write and reread.** [store.py](https://github.com/Hulklantern2/RecruitPro/blob/176b16ca443e14c7cca02a1276a8856d8657f628/backend/store.py) checks that the code is known and the player exists. Checking inserts a pair. Unchecking deletes that pair. The second `find()` sees the change on the same connection. `record()` builds four steps and calculates progress. [transaction()](https://github.com/Hulklantern2/RecruitPro/blob/176b16ca443e14c7cca02a1276a8856d8657f628/backend/database.py) commits the pending write on successful exit or rolls it back on an exception, then closes the connection.
5. **Paint the result.** The server serializes `Record` as JSON. Back in React, `replace(await toggle(...))` updates the player with that ID in memory. React redraws the checkbox from `step.done` and the bar from `progress`. No second roster request is needed.

> **Terminology · Route, endpoint and payload**
>
> “Call the controller” becomes “send a **PUT request** to the **step endpoint**.” In `/api/players/{player_id}/steps/{code}`, the placeholders are **path parameters**. The JSON `{"done":true}` is the **request body**. The returned player is the **response body**. The HTTP method matters because PUT and DELETE can share a path and run different handlers.

**Two functions named replace.** React's `replace(player)` updates browser state. Python's `replace(player_id, player)` saves profile edits. The CDF click uses only the first of these two functions.

> **Terminology · Refresh and re-render**
>
> “Refresh the roster” can mean three different things. **Re-render** means React runs components again using updated **state** (data the component remembers). **Refetch** means request data from the server again. **Reload** means the browser loads the page again. After a successful PUT, this app uses the returned player to update state and re-render.

## Does every interaction follow that path?

| Action | Browser code | HTTP and server action | Database work |
| --- | --- | --- | --- |
| Open roster | `useEffect` calls `roster()` | GET `/api/players` → `roster()` | Two reads, combined in Python |
| Search, filter or sort | `visible` in `App` | None | Uses already loaded players |
| Add player → Save player | [Editor](https://github.com/Hulklantern2/RecruitPro/blob/176b16ca443e14c7cca02a1276a8856d8657f628/frontend/src/Editor.tsx) reads the form → `submit` → `save` | POST `/api/players` → `create()` | Insert, reread, return 201 |
| Edit player → Save player | Same chain with an ID | PUT `/api/players/7` → `replace()` | Update player, keep completion rows |
| Confirm Delete player | `discard` → `remove` | DELETE `/api/players/7` → `delete()` | Delete player and dependent completions, return 204 with no body |

## How can I verify this?

With a fictional roster, open the browser's **Network** panel, filter by `players` and check CDF. Inspect the **Payload** and **Response** for the PUT. Reload and inspect the GET to see the saved result. Search by position and notice the absence of a new request. Use the actual ID from your roster.

A body containing `{"done":"true"}` fails strict Boolean validation with **422** before the write. An unknown code or missing player gives **404**. The client surfaces the first validation detail for 422 and a general message for other failed responses. A rejected request skips the React replacement. See [test_progress_and_removal](https://github.com/Hulklantern2/RecruitPro/blob/176b16ca443e14c7cca02a1276a8856d8657f628/backend/tests/test_roster.py) for repeat checks, reopening and deletion.

**Future example.** A “Calls due today” filter could work locally if the browser already held all calls. If the server held the only complete list, the screen would need to request it. Today's roster has no call data.

[Next · How do two tables turn into one response?](03-database-design.md)
