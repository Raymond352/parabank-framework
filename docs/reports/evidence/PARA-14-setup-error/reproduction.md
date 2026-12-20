# A new username is refused when two customers register at the same moment

Reported as PARA-31. Found through setup errors in TC-PARA-14-01 and TC-PARA-15-01. Investigated by failure-investigator on 2026-12-19.

## Original failure (TC-PARA-14-01)

- The registration form showed "This username already exists." next to a newly generated username.
- The trace shows one submission, answered in 15 ms, so it was neither slow nor sent twice.
- The refused username is not in the database. The app saved another customer 6 ms before the refusal.

The same refusal appeared in a rerun of TC-PARA-15-01, 3 ms after another registration was saved. An earlier setup error in TC-PARA-14-17 probably has the same cause, but no evidence of it was saved.

## Reproduction

The registration form was sent directly to the local app, with made-up customers.

| How it was sent | Result |
|---|---|
| One at a time | 25 of 25 created |
| Two at the same moment | one of the two refused in 22 of 25 pairs |

5 of the 22 refused customers were checked again. None was in the database, and each registered normally when sent again alone.

## Cause

Inferred, not confirmed in the app's code: both registrations get the same internal customer ID, and the app reports the database conflict as a duplicate username.

## Files

- `TC-PARA-14-01-*`: screenshots, page snapshot and trace of the original failure.
- `TC-PARA-15-01-rerun-*`: the same for the rerun.

The trace files (`.zip`) are kept on the test computer only and are not in the repository. The `test-failed-1.png` files are blank: the test stopped before its own page was opened.
