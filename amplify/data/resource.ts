import { type ClientSchema, a, defineData } from '@aws-amplify/backend';

// Owner-scoped models mirroring the three localStorage keys this app persisted to
// before cloud sync existed (see src/lib/localStorage.ts and each *Context.tsx's
// signed-in/out lifecycle). No public/anonymous operations exist in this app, so —
// unlike a schema that also serves a Lambda-backed public API — the default auth mode
// can just be 'userPool' below; there's no apiKey/userPool mismatch to guard against.
const schema = a.schema({
  // geojson is stored as-is from @tmcw/togeojson's GPX conversion; a.json() keeps it
  // schema-less since a route's feature/geometry shape isn't this app's to constrain.
  Route: a
    .model({
      filename: a.string().required(),
      displayName: a.string().required(),
      geojson: a.json().required(),
      visible: a.boolean().required().default(true),
    })
    .authorization((allow) => [allow.owner()]),

  // waypointType/status are plain strings (not GraphQL enums) since both are expected
  // to gain values over time — same reasoning as every plain-string field in
  // beths-gang's schema (a hyphenated value would be illegal in an enum, and adding a
  // member is a breaking schema change; a string field's accepted values are not).
  //
  // name/activity/checkpointOpenTime/staff/planningJson are HikeViewer-derived planning
  // fields (see designs/hikeviewer-integration.md) — all optional since existing rows
  // predate them. planningJson stays one blob rather than N scalar columns: Checkpoint
  // is high-cardinality (a row per checkpoint) and HikeViewer's own YAML already nests
  // this data flatly with no sub-grouping, so matching that shape keeps a future YAML
  // round-trip a direct mapping instead of a reshaping step.
  Checkpoint: a
    .model({
      sequence: a.integer().required(),
      filename: a.string().required(),
      latitude: a.float().required(),
      longitude: a.float().required(),
      gridRef: a.string().required(),
      timestamp: a.string(),
      waypointType: a.string().required(),
      status: a.string(),
      name: a.string(),
      activity: a.string(),
      checkpointOpenTime: a.string(),
      staff: a.json(),
      planningJson: a.json(),
    })
    .authorization((allow) => [allow.owner()]),

  // One record per signed-in user (id set client-side to their Cognito username, same
  // pattern as beths-gang's UserPreferences) — an upsert target, not a list.
  UserSettings: a
    .model({
      distanceUnit: a.string().required(),
      targetSpeedMph: a.float().required(),
      checkpointStopMinutes: a.integer().required(),
      startTime: a.string(),
    })
    .authorization((allow) => [allow.owner()]),

  // HikeViewer-derived hike-management data (see designs/hikeviewer-integration.md) —
  // one record per signed-in user, same singleton/upsert pattern as UserSettings, since
  // this app has no multi-hike concept. Typed scalars cover headline data worth reading
  // directly; the rest is one a.json() blob per HikeViewer YAML section this app has no
  // reason to query field-by-field (unlike Route.geojson, this data is the app's own
  // domain — it just isn't worth a DynamoDB column per leaf field for data nothing here
  // queries server-side). Each blob's shape mirrors its HikeViewer YAML section 1:1.
  Event: a
    .model({
      name: a.string(),
      date: a.string(),
      organisation: a.string(),
      startLocation: a.string(),
      finishLocation: a.string(),
      totalDistanceMiles: a.float(),
      emergencyInTouchNumber: a.string(),
      firstTeamSpeedMph: a.float(),
      slowestTeamSpeedMph: a.float(),
      eventDetailsJson: a.json(),
      kitListJson: a.json(),
      contactsJson: a.json(),
      staffInstructionsJson: a.json(),
      safetyPlanJson: a.json(),
      riskAssessmentJson: a.json(),
      scoringJson: a.json(),
    })
    .authorization((allow) => [allow.owner()]),
});

export type Schema = ClientSchema<typeof schema>;

export const data = defineData({
  schema,
  authorizationModes: {
    defaultAuthorizationMode: 'userPool',
  },
});
