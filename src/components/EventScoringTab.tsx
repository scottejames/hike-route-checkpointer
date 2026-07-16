import type { EventRecord } from '../lib/types';

interface EventScoringTabProps {
  event: EventRecord;
  updateEvent: (patch: Partial<EventRecord>) => void;
}

export function EventScoringTab({ event, updateEvent }: EventScoringTabProps) {
  function updateScoring<K extends keyof EventRecord['scoring']>(key: K, value: EventRecord['scoring'][K]) {
    updateEvent({ scoring: { ...event.scoring, [key]: value } });
  }

  return (
    <div className="tab-panel event-scoring-tab">
      <label className="field-group" htmlFor="scoring-max-teams">
        <span>Max teams</span>
        <input
          id="scoring-max-teams"
          type="number"
          min="0"
          step="1"
          value={event.scoring.maxTeams}
          onChange={(e) => updateScoring('maxTeams', Number(e.target.value) || 0)}
        />
      </label>
      <label className="field-group" htmlFor="scoring-points-per-challenge">
        <span>Points per checkpoint challenge</span>
        <input
          id="scoring-points-per-challenge"
          type="number"
          min="0"
          step="1"
          value={event.scoring.pointsPerCheckpointChallenge}
          onChange={(e) => updateScoring('pointsPerCheckpointChallenge', Number(e.target.value) || 0)}
        />
      </label>
      <label className="field-group" htmlFor="scoring-hike-points-per-leg">
        <span>Hike points per leg</span>
        <input
          id="scoring-hike-points-per-leg"
          type="number"
          min="0"
          step="1"
          value={event.scoring.hikePointsPerLeg}
          onChange={(e) => updateScoring('hikePointsPerLeg', Number(e.target.value) || 0)}
        />
      </label>
      <label className="field-group" htmlFor="scoring-total-available">
        <span>Total available points</span>
        <input
          id="scoring-total-available"
          type="number"
          min="0"
          step="1"
          value={event.scoring.totalAvailable}
          onChange={(e) => updateScoring('totalAvailable', Number(e.target.value) || 0)}
        />
      </label>
      <label className="field-group" htmlFor="scoring-note">
        <span>Points table note</span>
        <textarea id="scoring-note" value={event.scoring.pointsTableNote} onChange={(e) => updateScoring('pointsTableNote', e.target.value)} />
      </label>
    </div>
  );
}
