import type { EventRecord } from '../lib/types';

interface EventTimingTabProps {
  event: EventRecord;
  updateEvent: (patch: Partial<EventRecord>) => void;
}

// Informational only in this phase — deliberately not wired into src/lib/schedule.ts,
// which keeps computing ETAs from UserSettings.targetSpeedMph alone (see the "Known,
// deliberately unreconciled duplications" section of designs/hikeviewer-integration.md).
export function EventTimingTab({ event, updateEvent }: EventTimingTabProps) {
  return (
    <div className="tab-panel event-timing-tab">
      <p className="field-hint">
        HikeViewer's dual-speed planning figures, shown here for reference. The app's own ETA schedule (map, timeline, exports) is
        still driven only by the target speed in Settings.
      </p>
      <label className="field-group" htmlFor="event-first-team-speed">
        <span>First team speed (mph)</span>
        <input
          id="event-first-team-speed"
          type="number"
          min="0"
          step="0.1"
          value={event.firstTeamSpeedMph}
          onChange={(e) => updateEvent({ firstTeamSpeedMph: Number(e.target.value) || 0 })}
        />
      </label>
      <label className="field-group" htmlFor="event-slowest-team-speed">
        <span>Slowest team speed (mph)</span>
        <input
          id="event-slowest-team-speed"
          type="number"
          min="0"
          step="0.1"
          value={event.slowestTeamSpeedMph}
          onChange={(e) => updateEvent({ slowestTeamSpeedMph: Number(e.target.value) || 0 })}
        />
      </label>
    </div>
  );
}
