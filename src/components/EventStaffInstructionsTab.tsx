import type { EventRecord } from '../lib/types';
import { StringListEditor } from './StringListEditor';

interface EventStaffInstructionsTabProps {
  event: EventRecord;
  updateEvent: (patch: Partial<EventRecord>) => void;
}

export function EventStaffInstructionsTab({ event, updateEvent }: EventStaffInstructionsTabProps) {
  function updateStaffInstructions<K extends keyof EventRecord['staffInstructions']>(key: K, value: EventRecord['staffInstructions'][K]) {
    updateEvent({ staffInstructions: { ...event.staffInstructions, [key]: value } });
  }

  return (
    <div className="tab-panel event-staff-instructions-tab">
      <StringListEditor
        label="General instructions"
        items={event.staffInstructions.generalInstructions}
        onChange={(items) => updateStaffInstructions('generalInstructions', items)}
      />
      <label className="field-group" htmlFor="staff-challenge-rules">
        <span>Checkpoint challenge rules</span>
        <textarea
          id="staff-challenge-rules"
          value={event.staffInstructions.checkpointChallengeRules}
          onChange={(e) => updateStaffInstructions('checkpointChallengeRules', e.target.value)}
        />
      </label>
      <label className="field-group" htmlFor="staff-welfare-check">
        <span>Welfare check instructions</span>
        <textarea
          id="staff-welfare-check"
          value={event.staffInstructions.welfareCheckInstructions}
          onChange={(e) => updateStaffInstructions('welfareCheckInstructions', e.target.value)}
        />
      </label>
      <label className="field-group" htmlFor="staff-navigation-check">
        <span>Navigation check</span>
        <textarea
          id="staff-navigation-check"
          value={event.staffInstructions.navigationCheck}
          onChange={(e) => updateStaffInstructions('navigationCheck', e.target.value)}
        />
      </label>
      <StringListEditor
        label="Checkpoint equipment"
        items={event.staffInstructions.checkpointEquipment}
        onChange={(items) => updateStaffInstructions('checkpointEquipment', items)}
      />
    </div>
  );
}
