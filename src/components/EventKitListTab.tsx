import type { EventRecord } from '../lib/types';
import { StringListEditor } from './StringListEditor';

interface EventKitListTabProps {
  event: EventRecord;
  updateEvent: (patch: Partial<EventRecord>) => void;
}

export function EventKitListTab({ event, updateEvent }: EventKitListTabProps) {
  function updateKitList<K extends keyof EventRecord['kitList']>(key: K, value: EventRecord['kitList'][K]) {
    updateEvent({ kitList: { ...event.kitList, [key]: value } });
  }

  return (
    <div className="tab-panel event-kit-list-tab">
      <StringListEditor label="Personal kit" items={event.kitList.personalKit} onChange={(items) => updateKitList('personalKit', items)} />
      <StringListEditor
        label="Prohibited items"
        items={event.kitList.prohibitedItems}
        onChange={(items) => updateKitList('prohibitedItems', items)}
      />
      <StringListEditor
        label="Team equipment"
        items={event.kitList.teamEquipment}
        onChange={(items) => updateKitList('teamEquipment', items)}
      />
    </div>
  );
}
