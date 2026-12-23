# Not implemented · open decisions

Each item below is deferred. Source paths refer to RecruitPro_Ethan, with code under src/recruitpro. Resolve these before using real records.

| ID | Evidence and withheld behavior | Question for the product owner |
| --- | --- | --- |
| U01 | database/schema.sql and models/Recruit.py disagree on email and arrival year. No partial intake, draft mode, or disputed fields in the form or API. Only the required fields both agree on are enforced. | May a prospect be saved before contact or enrollment details are known? At what point are email and arrival year mandatory? |
| U02 | models/Recruit.py checks one country spelling. player fields.txt questions country validation and ZIP. No domestic flag, classification selector, inference, ZIP field or country directory. | Who determines domestic status, from what information, and when must a postal code be supplied? |
| U03 | player fields.txt distinguishes passport, application 2, bank statement, English evaluation, I-20 and visa. No conditional checklist, overall readiness or automatic TOEFL decision. | Which items apply to whom, what counts as a waiver, and what happens to prior work if eligibility changes? Is 61 sufficient and on which test scale? |
| U04 | player fields.txt calls offer letter an extra and refers to an absent email. No extra tasks or custom step editor. | Which other steps, directions and optional items belong on the list and which count toward progress? |
| U05 | models/Attachment.py is a stub. No uploads, picture, paths, caching or video playback. database/schema.sql explicitly supports multiple video URLs. | Where should documents and photos live, who may see them, and how long should they be kept? |
| U06 | player fields.txt leaves dorm matching and birth date ranges open. No dorm lookup or age eligibility. | What addresses require a room and what ages, if any, are eligible? |
| U07 | player fields.txt questions middle name nullability and lists surname in addition to last name. No separate additional name fields. | How should legal names and multiple family names be recorded? |
| U08 | player fields.txt speculates about deleting uninterested players. No purge, archive, account system or deployment. | What retention, recovery and access rules are required before handling actual athletes? |
| U09 | database/seeding/seeder.py has disabled inserts. No real data copied or bulk import. | If a migration is wanted later, what is the authorized input format and duplicate policy? |
| U10 | database/schema.sql stores agent details per player. No shared contact directory or history. | Should changing one representative update other players, and are dated snapshots needed? |
