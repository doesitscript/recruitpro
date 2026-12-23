# 1 · Where did Model, View and Controller go?

**Start with a verb.** If you used to look for `RecruitController.update()`, ask “What happens when I save an existing player?” The server equivalent is `replace()` in [backend/main.py](https://github.com/Hulklantern2/RecruitPro/blob/176b16ca443e14c7cca02a1276a8856d8657f628/backend/main.py). To see the SQL, follow its call to `store.save()`. To change the form, open [Editor.tsx](https://github.com/Hulklantern2/RecruitPro/blob/176b16ca443e14c7cca02a1276a8856d8657f628/frontend/src/Editor.tsx).

These four notes live in `recruitpro`. Source links point to **RecruitPro_Ethan** at commit `176b16c` on GitHub and require access to that repository. The issue names below come from the board screenshot. They describe concepts and give us search terms. They don't establish the full requirements or completion status of those issues.

## How does traditional MVC map onto this app?

In a server-rendered MVC app, a controller might select a template and pass it a model. Here the server sends JSON. React in the browser decides what to draw. The familiar responsibilities survive across two programs.

> **Terminology · MVC and React**
>
> **Model, view and controller** are still useful names for responsibilities. In a React code review, call the part that draws a player a **component**. “Change the roster view” describes the goal. “Update the `PlayerRow` component” tells a teammate where to work.

```mermaid
flowchart TB
  subgraph Browser
    V["View · Editor, PlayerRow, Summary"]
    H["UI handlers · submit, change, discard"]
    A["api.ts · HTTP client"]
    V -->|user action| H --> A
  end
  subgraph Server
    C["Controller actions · main.py"]
    M["Validated data · models.py"]
    S["Rules and data access · store.py"]
    C -->|calls| S
    C --- M
    S --- M
  end
  A -->|HTTP request| C
  C -->|JSON for reads and saves| A
  A -->|result| H
  H -->|update React state| V
  S -->|SQL via database.py connection| D[(SQLite)]
```

| Familiar responsibility | What to open in Ethan | What it owns |
| --- | --- | --- |
| View | [App.tsx](https://github.com/Hulklantern2/RecruitPro/blob/176b16ca443e14c7cca02a1276a8856d8657f628/frontend/src/App.tsx) and [Editor.tsx](https://github.com/Hulklantern2/RecruitPro/blob/176b16ca443e14c7cca02a1276a8856d8657f628/frontend/src/Editor.tsx) | React components are functions that describe the screen. `PlayerRow` draws one recruit. `Summary` counts recruits by commitment. |
| Controller on the browser side | `App.submit`, `discard`, the `change` callback | Respond to events, manage busy/error state and update the roster. |
| Client calling the server | [api.ts](https://github.com/Hulklantern2/RecruitPro/blob/176b16ca443e14c7cca02a1276a8856d8657f628/frontend/src/api.ts) | Converts calls into HTTP requests and reads the responses. TypeScript interfaces describe what the browser expects. |
| Server controller | [main.py](https://github.com/Hulklantern2/RecruitPro/blob/176b16ca443e14c7cca02a1276a8856d8657f628/backend/main.py) | FastAPI matches a method and URL to a Python function. The function opens a transaction and delegates the work. |
| Model | [models.py](https://github.com/Hulklantern2/RecruitPro/blob/176b16ca443e14c7cca02a1276a8856d8657f628/backend/models.py) and [store.py](https://github.com/Hulklantern2/RecruitPro/blob/176b16ca443e14c7cca02a1276a8856d8657f628/backend/store.py) | Pydantic classes validate data. Store functions apply rules such as which steps count and calculate progress. |
| Data access object or repository | `store.py`, [database.py](https://github.com/Hulklantern2/RecruitPro/blob/176b16ca443e14c7cca02a1276a8856d8657f628/backend/database.py) and [001.sql](https://github.com/Hulklantern2/RecruitPro/blob/176b16ca443e14c7cca02a1276a8856d8657f628/backend/migrations/001.sql) | SQL reads and writes, connection lifetime and the table definitions. There is no automatic object-to-table mapping. |

> **Terminology · Controller and model in FastAPI**
>
> For “Recruit controller,” say **player endpoints** when discussing the API as a group. For one Python function, [FastAPI calls it a path operation function](https://fastapi.tiangolo.com/tutorial/first-steps/), often called a **route handler**. For “Recruit model,” specify the direction. `Player` is the **request body model** for a save. `Record` is the **response model**. Both are [Pydantic models](https://docs.pydantic.dev/latest/concepts/models/).

## Where do the individual cards fit?

| Board concept | Closest working equivalent | Limit of the match |
| --- | --- | --- |
| DOE-134 · Model - Recruit | Python `Player` includes `Profile`. `Record` adds ID, steps and progress. | One returned recruit combines stored and calculated values. |
| DOE-141 · Controller - Recruit | `roster()`, `create()`, `replace()`, `delete()` in `main.py` | Four actions share one module. There is no separate Recruit controller class or single-player GET route. |
| DOE-135 · Model - Task | `COMMON` defines four forms. `Step` describes one displayed item. `Completion` accepts a Boolean. | No independent task ID, assignee, deadline or editable task list. |
| DOE-143 · Controller - Task | `complete()` calls `store.set_step()` | Checks or reopens an existing form for one player. It cannot create a task. |
| Attachment model and controller | No current upload model or handler. `Profile.highlights` holds links displayed by `PlayerRow`. | Checking “High school transcript or GED” stores a completion. It doesn't upload a transcript. |

> **Terminology · Recruit, Task and Attachment**
>
> **Recruit** is the business term and **player** is the name in this codebase. For “Task controller,” try “the endpoint that marks a **step** complete.” A **step** is the requirement. A **completion** records that one player finished it. A **highlight link** points to a URL. Reserve **file attachment** for a document or file associated with a record. These are project choices, not framework naming rules.

**Why do the old filenames sound familiar?** Ethan's earlier commit `d663a41` had `src/recruitpro/controllers/Recruit_Controller.py`, `Step_Controller.py` and `Attachment_Controller.py` as placeholders. The old `models/Attachment.py` had an empty initializer. Follow today's working actions above when reading the app.

## How would I place a new feature?

Imagine “Call the coach on Friday.” Two calls could belong to the same recruit, even on the same day. Each would need its own identity. A future **model** could describe a call and its due date, a **controller** could validate which recruit it belongs to and coordinate saving it, and a **view** could show outstanding calls. Decide separately whether calls affect form progress. Today's four-form calculation has no such rule.

For a future attachment, the view could show a file name, the controller could check access before a download, and the model could associate document metadata with a player. Storage, access and retention remain [open decisions U04, U05 and U08](https://github.com/Hulklantern2/RecruitPro/blob/176b16ca443e14c7cca02a1276a8856d8657f628/docs/plan/initial_update/not_implemented.md). These examples are teaching exercises only.

**Continue** with [2 · A click and its return trip](02-ui-to-database.md), [3 · Two tables, one player](03-database-design.md) [4 · SQL views](04-database-views.md) and [5 · Stack naming and organization](05-stack-naming-and-organization.md).
