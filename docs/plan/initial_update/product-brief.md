# Soccer recruiting and onboarding

A coach or recruiting coordinator needs to know who is considering the program, how to reach them, and what is still missing before arrival. Staff are the only evidenced users. No athlete portal or login flow appears in the original.

## What success looks like

- Add a prospect, reopen the roster and find the same person with their position, contact, previous team and school, enrollment plans, scholarship, tour needs, representative, notes and highlight links. Correct an address once and see the correction when reopening the player. Nothing suggests historical copies, shared agent directories or unique names.
- Record Interested, Committed or Not interested. Change that choice without losing onboarding work. A decision about playing and completion of paperwork answer different questions.
- Open one player's checklist, see the applicable forms, mark or undo an item, and see completed versus required counts and percentage change only for that player. International requirements should not depress domestic progress.
- Scan overall totals and commitment counts, search, filter and sort the roster on a phone or desktop. Remove an erroneous record deliberately. Losing interest alone should never erase a record.

## Evidence and interpretation

Paths below are relative to RecruitPro_Ethan. README.md and project outline.md (§1 and phases 2–5) set out those goals. Under src/recruitpro/, database/schema.sql relates players to many video URLs and to shared steps through unique player/step pairs. models/Recruit.py and player fields.txt describe the profile and conditional forms. The latter adds notes and suggests several unresolved policies.

The running path in __init__.py creates a database on import via database/initializer.py and main.py returns only Hello World. controllers/ contains stubs, database/seeding/seeder.py has disabled inserts and there are no templates, browser UI or tests. These are intended workflows, not claims that CRUD already worked.

Accidental details include reading picture and video columns absent from the player row, dropping ZIP on assignment, and checking an uninitialized domestic flag with a bitwise expression. Email and arrival year are nullable in SQL but required by the constructor. Country spelling, file handling (models/Attachment.py), step directions (models/Step.py), exceptions and retention are unsettled. See [open decisions](not_implemented.md).
