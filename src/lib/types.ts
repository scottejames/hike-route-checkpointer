import type { FeatureCollection } from 'geojson';

export type DistanceUnit = 'miles' | 'km';

export interface Settings {
  distanceUnit: DistanceUnit;
  targetSpeedMph: number;
  checkpointStopMinutes: number;
  startTime: string;
}

export const DEFAULT_SETTINGS: Settings = {
  distanceUnit: 'miles',
  targetSpeedMph: 3,
  checkpointStopMinutes: 5,
  startTime: '',
};

export interface RouteRecord {
  id: string;
  filename: string;
  displayName: string;
  geojson: FeatureCollection;
  visible: boolean;
}

export type WaypointType = 'checkpoint' | 'via';

// HikeViewer-derived planning fields (see designs/hikeviewer-integration.md) — one
// blob rather than per-field columns, since Checkpoint is high-cardinality and
// HikeViewer's own YAML nests all of this flatly with no sub-grouping.
export interface StaffMember {
  name: string;
  phone: string;
}

export interface SiteDetails {
  description: string;
  landowner: string;
  hazards: string;
  personsAtRisk: string;
  riskControls: string;
  mitigation: string;
  specialInstructions: string;
}

export interface CheckpointChallenge {
  maxPoints: number;
  timeLimitMinutes: number;
}

export interface CheckpointPlanningData {
  what3words: string;
  timeAllowed: string;
  firstTeamArrival: string;
  firstTeamDeparture: string;
  slowestTeamEstimatedLegTime: string;
  lastTeamArrival: string;
  lastTeamDeparture: string;
  siteDetails: SiteDetails;
  challenge: CheckpointChallenge;
}

export const DEFAULT_CHECKPOINT_PLANNING: CheckpointPlanningData = {
  what3words: '',
  timeAllowed: '',
  firstTeamArrival: '',
  firstTeamDeparture: '',
  slowestTeamEstimatedLegTime: '',
  lastTeamArrival: '',
  lastTeamDeparture: '',
  siteDetails: {
    description: '',
    landowner: '',
    hazards: '',
    personsAtRisk: '',
    riskControls: '',
    mitigation: '',
    specialInstructions: '',
  },
  challenge: { maxPoints: 0, timeLimitMinutes: 0 },
};

export interface CheckpointRecord {
  id: string;
  sequence: number;
  filename: string;
  latitude: number;
  longitude: number;
  gridRef: string;
  timestamp: string;
  thumbnailUrl?: string;
  waypointType: WaypointType;
  status: string;
  name?: string;
  activity?: string;
  checkpointOpenTime?: string;
  staff?: StaffMember[];
  planningJson?: CheckpointPlanningData;
}

export type ScheduledKind = 'start' | 'end' | 'user' | 'via';

// The flattened shape every checkpoint (real or a route's virtual Start/End) takes on
// once `getScheduledCheckpoints` has ordered, route-matched, and time-scheduled it —
// this is what MapView, CheckpointSchedule, and the CSV/GeoJSON exporters all render.
export interface ScheduledCheckpoint {
  id: string;
  kind: ScheduledKind;
  virtual?: boolean;
  displayName: string;
  filename: string;
  sourceFilename?: string;
  latitude: number;
  longitude: number;
  gridRef: string;
  timestamp: string;
  thumbnailUrl?: string;
  status: string;
  name?: string;
  activity?: string;
  checkpointOpenTime?: string;
  staff?: StaffMember[];
  planningJson?: CheckpointPlanningData;
  routeId?: string;
  routeName?: string;
  routeOffsetMeters?: number;
  routeTotalMeters?: number;
  offRouteMeters?: number;
  orderIndex: number;
  segmentFromPreviousMeters: number | null;
  stopMinutes: number;
  legTravelMinutes: number | null;
  arrivalTime: string;
  departureTime: string;
  viaPoints: ScheduledCheckpoint[];
}

// HikeViewer-derived hike-management data (see designs/hikeviewer-integration.md) —
// one singleton per user, same shape/lifecycle as Settings. Each *Data interface
// mirrors its HikeViewer YAML section 1:1 in structure (camelCased to match this
// codebase's field-naming convention).
export interface KitListData {
  personalKit: string[];
  prohibitedItems: string[];
  teamEquipment: string[];
}

export interface ContactRole {
  role: string;
  name: string;
  phone: string;
}

export interface ContactsData {
  keyRoles: ContactRole[];
}

export interface StaffInstructionsData {
  generalInstructions: string[];
  checkpointChallengeRules: string;
  welfareCheckInstructions: string;
  navigationCheck: string;
  checkpointEquipment: string[];
}

export interface SafetyPlanData {
  title: string;
  searchAndRescueProcedures: string[];
  ifTeamIsLost: Record<string, string>;
  firstAidProcedure: string;
  searchAndRescueDriving: string;
  purpleCard: string;
  eventCancellationProcedure: string;
}

export interface RiskAssessmentHazard {
  hazard: string;
  whoIsAtRisk: string;
  controls: string;
}

export interface RiskAssessmentData {
  title: string;
  assessedBy: string;
  dateOfRA: string;
  nextReviewDate: string;
  dateOfEvent: string;
  hazards: RiskAssessmentHazard[];
}

export interface ScoringData {
  maxTeams: number;
  pointsPerCheckpointChallenge: number;
  hikePointsPerLeg: number;
  totalAvailable: number;
  pointsTableNote: string;
}

export interface EventDetailsData {
  startGridReference: string;
  startWhat3Words: string;
  mapsRequired: string;
  difficultyMapReading: string;
  parentDropOffTime: string;
  earliestEstimatedFinishTime: string;
  latestEstimatedFinishTime: string;
  callForLiftHomeMinutesBeforeFinish: string;
  description: string;
  kitListNote: string;
  photographyNotice: string;
  photographyPolicyUrl: string;
}

export interface EventRecord {
  name: string;
  date: string;
  organisation: string;
  startLocation: string;
  finishLocation: string;
  totalDistanceMiles: number;
  emergencyInTouchNumber: string;
  firstTeamSpeedMph: number;
  slowestTeamSpeedMph: number;
  eventDetails: EventDetailsData;
  kitList: KitListData;
  contacts: ContactsData;
  staffInstructions: StaffInstructionsData;
  safetyPlan: SafetyPlanData;
  riskAssessment: RiskAssessmentData;
  scoring: ScoringData;
}

export const DEFAULT_EVENT: EventRecord = {
  name: '',
  date: '',
  organisation: '',
  startLocation: '',
  finishLocation: '',
  totalDistanceMiles: 0,
  emergencyInTouchNumber: '',
  firstTeamSpeedMph: 0,
  slowestTeamSpeedMph: 0,
  eventDetails: {
    startGridReference: '',
    startWhat3Words: '',
    mapsRequired: '',
    difficultyMapReading: '',
    parentDropOffTime: '',
    earliestEstimatedFinishTime: '',
    latestEstimatedFinishTime: '',
    callForLiftHomeMinutesBeforeFinish: '',
    description: '',
    kitListNote: '',
    photographyNotice: '',
    photographyPolicyUrl: '',
  },
  kitList: { personalKit: [], prohibitedItems: [], teamEquipment: [] },
  contacts: { keyRoles: [] },
  staffInstructions: {
    generalInstructions: [],
    checkpointChallengeRules: '',
    welfareCheckInstructions: '',
    navigationCheck: '',
    checkpointEquipment: [],
  },
  safetyPlan: {
    title: '',
    searchAndRescueProcedures: [],
    ifTeamIsLost: {},
    firstAidProcedure: '',
    searchAndRescueDriving: '',
    purpleCard: '',
    eventCancellationProcedure: '',
  },
  riskAssessment: {
    title: '',
    assessedBy: '',
    dateOfRA: '',
    nextReviewDate: '',
    dateOfEvent: '',
    hazards: [],
  },
  scoring: {
    maxTeams: 0,
    pointsPerCheckpointChallenge: 0,
    hikePointsPerLeg: 0,
    totalAvailable: 0,
    pointsTableNote: '',
  },
};
