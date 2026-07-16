import type { EventRecord } from '../lib/types';

interface EventOverviewTabProps {
  event: EventRecord;
  updateEvent: (patch: Partial<EventRecord>) => void;
}

export function EventOverviewTab({ event, updateEvent }: EventOverviewTabProps) {
  function updateDetail<K extends keyof EventRecord['eventDetails']>(key: K, value: EventRecord['eventDetails'][K]) {
    updateEvent({ eventDetails: { ...event.eventDetails, [key]: value } });
  }

  return (
    <div className="tab-panel event-overview-tab">
      <label className="field-group" htmlFor="event-name">
        <span>Event name</span>
        <input id="event-name" type="text" value={event.name} onChange={(e) => updateEvent({ name: e.target.value })} />
      </label>
      <label className="field-group" htmlFor="event-date">
        <span>Date</span>
        <input id="event-date" type="date" value={event.date} onChange={(e) => updateEvent({ date: e.target.value })} />
      </label>
      <label className="field-group" htmlFor="event-organisation">
        <span>Organisation</span>
        <input
          id="event-organisation"
          type="text"
          value={event.organisation}
          onChange={(e) => updateEvent({ organisation: e.target.value })}
        />
      </label>
      <label className="field-group" htmlFor="event-start-location">
        <span>Start location</span>
        <input
          id="event-start-location"
          type="text"
          value={event.startLocation}
          onChange={(e) => updateEvent({ startLocation: e.target.value })}
        />
      </label>
      <label className="field-group" htmlFor="event-start-grid-ref">
        <span>Start grid reference</span>
        <input
          id="event-start-grid-ref"
          type="text"
          value={event.eventDetails.startGridReference}
          onChange={(e) => updateDetail('startGridReference', e.target.value)}
        />
      </label>
      <label className="field-group" htmlFor="event-start-w3w">
        <span>Start what3words</span>
        <input
          id="event-start-w3w"
          type="text"
          value={event.eventDetails.startWhat3Words}
          onChange={(e) => updateDetail('startWhat3Words', e.target.value)}
        />
      </label>
      <label className="field-group" htmlFor="event-finish-location">
        <span>Finish location</span>
        <input
          id="event-finish-location"
          type="text"
          value={event.finishLocation}
          onChange={(e) => updateEvent({ finishLocation: e.target.value })}
        />
      </label>
      <label className="field-group" htmlFor="event-total-distance">
        <span>Total distance (miles)</span>
        <input
          id="event-total-distance"
          type="number"
          min="0"
          step="0.1"
          value={event.totalDistanceMiles}
          onChange={(e) => updateEvent({ totalDistanceMiles: Number(e.target.value) || 0 })}
        />
      </label>
      <label className="field-group" htmlFor="event-maps-required">
        <span>Maps required</span>
        <input
          id="event-maps-required"
          type="text"
          value={event.eventDetails.mapsRequired}
          onChange={(e) => updateDetail('mapsRequired', e.target.value)}
        />
      </label>
      <label className="field-group" htmlFor="event-difficulty">
        <span>Difficulty (map reading)</span>
        <input
          id="event-difficulty"
          type="text"
          value={event.eventDetails.difficultyMapReading}
          onChange={(e) => updateDetail('difficultyMapReading', e.target.value)}
        />
      </label>
      <label className="field-group" htmlFor="event-drop-off-time">
        <span>Parent drop-off time</span>
        <input
          id="event-drop-off-time"
          type="text"
          value={event.eventDetails.parentDropOffTime}
          onChange={(e) => updateDetail('parentDropOffTime', e.target.value)}
        />
      </label>
      <label className="field-group" htmlFor="event-earliest-finish">
        <span>Earliest estimated finish time</span>
        <input
          id="event-earliest-finish"
          type="text"
          value={event.eventDetails.earliestEstimatedFinishTime}
          onChange={(e) => updateDetail('earliestEstimatedFinishTime', e.target.value)}
        />
      </label>
      <label className="field-group" htmlFor="event-latest-finish">
        <span>Latest estimated finish time</span>
        <input
          id="event-latest-finish"
          type="text"
          value={event.eventDetails.latestEstimatedFinishTime}
          onChange={(e) => updateDetail('latestEstimatedFinishTime', e.target.value)}
        />
      </label>
      <label className="field-group" htmlFor="event-call-for-lift">
        <span>Call for lift home (minutes before finish)</span>
        <input
          id="event-call-for-lift"
          type="text"
          value={event.eventDetails.callForLiftHomeMinutesBeforeFinish}
          onChange={(e) => updateDetail('callForLiftHomeMinutesBeforeFinish', e.target.value)}
        />
      </label>
      <label className="field-group" htmlFor="event-emergency-number">
        <span>Emergency in-touch number</span>
        <input
          id="event-emergency-number"
          type="text"
          value={event.emergencyInTouchNumber}
          onChange={(e) => updateEvent({ emergencyInTouchNumber: e.target.value })}
        />
      </label>
      <label className="field-group" htmlFor="event-description">
        <span>Description</span>
        <textarea
          id="event-description"
          value={event.eventDetails.description}
          onChange={(e) => updateDetail('description', e.target.value)}
        />
      </label>
      <label className="field-group" htmlFor="event-kit-list-note">
        <span>Kit list note</span>
        <textarea
          id="event-kit-list-note"
          value={event.eventDetails.kitListNote}
          onChange={(e) => updateDetail('kitListNote', e.target.value)}
        />
      </label>
      <label className="field-group" htmlFor="event-photography-notice">
        <span>Photography notice</span>
        <textarea
          id="event-photography-notice"
          value={event.eventDetails.photographyNotice}
          onChange={(e) => updateDetail('photographyNotice', e.target.value)}
        />
      </label>
      <label className="field-group" htmlFor="event-photography-url">
        <span>Photography policy URL</span>
        <input
          id="event-photography-url"
          type="text"
          value={event.eventDetails.photographyPolicyUrl}
          onChange={(e) => updateDetail('photographyPolicyUrl', e.target.value)}
        />
      </label>
    </div>
  );
}
