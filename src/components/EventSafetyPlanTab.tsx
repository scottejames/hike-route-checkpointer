import type { EventRecord } from '../lib/types';
import { StringListEditor } from './StringListEditor';

interface EventSafetyPlanTabProps {
  event: EventRecord;
  updateEvent: (patch: Partial<EventRecord>) => void;
}

export function EventSafetyPlanTab({ event, updateEvent }: EventSafetyPlanTabProps) {
  function updateSafetyPlan<K extends keyof EventRecord['safetyPlan']>(key: K, value: EventRecord['safetyPlan'][K]) {
    updateEvent({ safetyPlan: { ...event.safetyPlan, [key]: value } });
  }

  const ifTeamIsLostEntries = Object.entries(event.safetyPlan.ifTeamIsLost);

  function setIfTeamIsLostEntries(entries: [string, string][]) {
    updateSafetyPlan('ifTeamIsLost', Object.fromEntries(entries));
  }

  function updateEntry(index: number, key: string, value: string) {
    setIfTeamIsLostEntries(ifTeamIsLostEntries.map((entry, entryIndex) => (entryIndex === index ? [key, value] : entry)));
  }

  function removeEntry(index: number) {
    setIfTeamIsLostEntries(ifTeamIsLostEntries.filter((_, entryIndex) => entryIndex !== index));
  }

  function addEntry() {
    setIfTeamIsLostEntries([...ifTeamIsLostEntries, [`step_${ifTeamIsLostEntries.length + 1}`, '']]);
  }

  return (
    <div className="tab-panel event-safety-plan-tab">
      <label className="field-group" htmlFor="safety-title">
        <span>Title</span>
        <input id="safety-title" type="text" value={event.safetyPlan.title} onChange={(e) => updateSafetyPlan('title', e.target.value)} />
      </label>
      <StringListEditor
        label="Search and rescue procedures"
        items={event.safetyPlan.searchAndRescueProcedures}
        onChange={(items) => updateSafetyPlan('searchAndRescueProcedures', items)}
      />
      <span>If team is lost</span>
      {ifTeamIsLostEntries.map(([key, value], index) => (
        <div key={index} className="contact-role-row">
          <input type="text" placeholder="Step" value={key} onChange={(e) => updateEntry(index, e.target.value, value)} />
          <input type="text" placeholder="Instruction" value={value} onChange={(e) => updateEntry(index, key, e.target.value)} />
          <button type="button" className="icon-button" aria-label={`Remove step ${index + 1}`} onClick={() => removeEntry(index)}>
            ×
          </button>
        </div>
      ))}
      <button type="button" onClick={addEntry}>
        Add step
      </button>
      <label className="field-group" htmlFor="safety-first-aid">
        <span>First aid procedure</span>
        <textarea
          id="safety-first-aid"
          value={event.safetyPlan.firstAidProcedure}
          onChange={(e) => updateSafetyPlan('firstAidProcedure', e.target.value)}
        />
      </label>
      <label className="field-group" htmlFor="safety-sar-driving">
        <span>Search and rescue driving</span>
        <textarea
          id="safety-sar-driving"
          value={event.safetyPlan.searchAndRescueDriving}
          onChange={(e) => updateSafetyPlan('searchAndRescueDriving', e.target.value)}
        />
      </label>
      <label className="field-group" htmlFor="safety-purple-card">
        <span>Purple card</span>
        <textarea id="safety-purple-card" value={event.safetyPlan.purpleCard} onChange={(e) => updateSafetyPlan('purpleCard', e.target.value)} />
      </label>
      <label className="field-group" htmlFor="safety-cancellation">
        <span>Event cancellation procedure</span>
        <textarea
          id="safety-cancellation"
          value={event.safetyPlan.eventCancellationProcedure}
          onChange={(e) => updateSafetyPlan('eventCancellationProcedure', e.target.value)}
        />
      </label>
    </div>
  );
}
