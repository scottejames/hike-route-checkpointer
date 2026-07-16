# HikeViewer Data Model Absorption (R&D)

**Status:** Exploratory — built on branch `rnd/hikeviewer-integration`, not `main`.
This branch may be scrapped and rethought; this document exists so the reasoning
survives that outcome either way. Written 2026-07-16 before implementation started.

## Why this exists

`hike-route-checkpointer` is strong on the geographic/timing side of hike planning
(map-based checkpoint placement, GPX import, OS grid references, speed-based ETA
scheduling) but has no concept of the event-management data a real hike organiser
needs: staff rotas, kit lists, emergency contacts, safety plans, risk assessments,
checkpoint challenge scoring.

A sibling project, HikeViewer (`../HikeViewer` — vanilla JS/Express/raw DynamoDB,
no build step, no map), already covers exactly that ground: each hike is a single
YAML document with 9 tabbed UI sections (Overview, Route & Checkpoints, Timing,
Contacts, Kit List, Scoring, Staff Instructions, Safety Plan, Risk Assessment). It
has no GPS, no GPX import, no distance/ETA calculation — its checkpoints are just
typed-in rows with a grid reference string.

Four integration approaches were considered:
1. **Export-only bridge** — generate a HikeViewer-compatible YAML from this app's
   checkpoints, load it into HikeViewer separately.
2. **Import + round-trip YAML** — this app both reads and writes HikeViewer YAML,
   merging fields it doesn't understand.
3. **Absorb HikeViewer's data model** — port HikeViewer's schema into this app's
   own Amplify Gen2 backend and React UI, effectively replacing HikeViewer.
4. Undecided / compare data models first.

Option 3 was chosen — the goal is one app that owns both the map/schedule side and
the event-management side, not a file-format bridge between two apps.

## Schema design

### No new relations

This codebase deliberately has zero `belongsTo`/`hasMany` in
`amplify/data/resource.ts` (`CODING_GUIDELINES.md` §1: "don't add one ahead of a
real requirement") — there's no multi-hike concept today, and introducing one is
out of scope for this phase. `Event` is an implicit singleton per account, linked
to `Checkpoint` only by "one hike per account" — the same non-relational coupling
`Route`, `Checkpoint`, and `UserSettings` already have to each other.

### `Event` — singleton per user

Same shape/lifecycle as `UserSettings`: one row, `id = username`, upsert pattern.
Fields split two ways:

- **Typed scalars** for headline data worth displaying/reading directly: `name`,
  `date`, `organisation`, `startLocation`, `finishLocation`,
  `totalDistanceMiles`, `emergencyInTouchNumber`, `firstTeamSpeedMph`,
  `slowestTeamSpeedMph`.
- **One `a.json()` blob per remaining HikeViewer YAML section** that this app has
  no reason to query or validate field-by-field: `eventDetailsJson` (the rest of
  Overview), `kitListJson`, `contactsJson`, `staffInstructionsJson`,
  `safetyPlanJson`, `riskAssessmentJson`, `scoringJson`. Each blob's shape mirrors
  its HikeViewer YAML sub-object 1:1 (checked against `yaml/example2.yaml`), so a
  future YAML import/export stays a near-direct mapping.

This scales the *existing* `Route.geojson: a.json()` pattern from one blob to
seven — not a new style. It does need its own justification, though, distinct
from `Route.geojson`'s: that field is schema-less because the GPX-conversion
output "isn't this app's shape to constrain" (third-party data). `Event`'s blobs
are the opposite — this data is squarely the app's own domain — but still don't
warrant per-field columns, because nothing here will ever query into
`hazards[2].who_is_at_risk` server-side. Giving every leaf field its own DynamoDB
column for that would be the "extensibility theater" `CODING_GUIDELINES.md` §1
warns against, not a benefit.

**Deliberately excluded:** HikeViewer's YAML has a top-level `log_card_template`
section, but none of HikeViewer's own 9 tabs render it (`index.html`'s tab list
has exactly 9 entries). Since the goal is UI parity with what HikeViewer actually
shows, there's nothing to absorb here.

All new fields are optional (no `.required()`) — this is an additive schema
change and existing rows across every model must stay valid.

### `Checkpoint` extended in place, not a new model

Five new optional fields: `name`, `activity`, `checkpointOpenTime`, `staff`
(`a.json()` array of `{name, phone}`), and one `planningJson` blob for everything
else (what3words, `timeAllowed`, first/last team arrival & departure, slowest-team
leg time, site details, challenge max-points/time-limit).

`planningJson` stays a single blob rather than being split further, unlike
`Event`'s seven: `Checkpoint` is high-cardinality (a row per checkpoint, possibly
a dozen+ per hike), HikeViewer's own YAML already nests all of this flatly with no
sub-grouping, and matching that exactly is what keeps a future YAML round-trip
direct rather than requiring a reshaping step.

### `Checkpoint.name` had to be wired into `schedule.ts`, not just added to the schema

`ScheduledCheckpoint.displayName` was, before this change, *always*
auto-generated (`Checkpoint ${index+1}`, `Via ${index+1}`, `'Start'`/`'End'`) —
`CheckpointRecord.filename` never fed it, only `sourceFilename` (secondary meta
text). Every render surface (map popup title, timeline row title, CSV/GeoJSON
export) reads `displayName`, never a raw `CheckpointRecord` field. Adding
`Checkpoint.name` to the schema without touching `schedule.ts` would have let a
user type a name into the new edit UI that saved successfully but never appeared
anywhere in the app — a functionally dead field. Fixed by having both
`displayName` computations prefer `checkpoint.name` when present.

## Known, deliberately unreconciled duplications

None of these are solved in this phase — flagged together here so a future
reader (or a future decision) sees the full set at once rather than discovering
them one at a time:

1. **Checkpoint arrival/departure.** HikeViewer's fields are manually typed in
   and stored inertly in `planningJson`. This app already *computes*
   `ScheduledCheckpoint.arrivalTime`/`departureTime` from speed and distance in
   `schedule.ts`. The two are not merged or cross-validated.
2. **Total distance.** `Event.totalDistanceMiles` is a manually entered value
   (HikeViewer has no way to derive it). This app already computes and displays
   the GPX-derived route distance in the timeline. No reconciliation.
3. **Speed model.** `Event.firstTeamSpeedMph`/`slowestTeamSpeedMph` (HikeViewer's
   dual-speed concept, purely informational in this phase) coexist with the
   existing `UserSettings.targetSpeedMph` (this app's single-speed ETA input,
   still the only value that actually drives `schedule.ts`). Two independently
   editable speed settings with no stated relationship between them.

A future phase might resolve these by treating this app's computed values as
authoritative and dropping HikeViewer's manual equivalents, or by using the
manual values as a "planned" baseline shown alongside the computed "current"
schedule — not decided here.

## Explicitly out of scope for this phase

- YAML import/export/round-trip with actual HikeViewer files.
- PDF export (HikeViewer has this; not ported here).
- Multi-hike support (this app remains one hike per account, matching its
  existing `UserSettings` singleton pattern).
- Migrating HikeViewer's existing DynamoDB data into this app.
- Resolving the three duplications above.

## Verification approach

Each implementation slice lands independently `npm run verify`-green and
demoable in the running app before the next begins — see the commit-order
section of the implementation plan for the exact sequence. The riskiest slice is
the `schedule.ts` `displayName` wiring, since it touches every existing render
surface (map popup, timeline, CSV/GeoJSON export); it's sequenced right after
the schema/context plumbing, before any of the seven new Event UI tabs are built,
so a regression there is caught early rather than after a large amount of
unrelated UI work.
