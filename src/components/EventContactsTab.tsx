import type { ContactRole, EventRecord } from '../lib/types';

interface EventContactsTabProps {
  event: EventRecord;
  updateEvent: (patch: Partial<EventRecord>) => void;
}

export function EventContactsTab({ event, updateEvent }: EventContactsTabProps) {
  const keyRoles = event.contacts.keyRoles;

  function setKeyRoles(keyRoles: ContactRole[]) {
    updateEvent({ contacts: { ...event.contacts, keyRoles } });
  }

  function updateRole(index: number, patch: Partial<ContactRole>) {
    setKeyRoles(keyRoles.map((role, roleIndex) => (roleIndex === index ? { ...role, ...patch } : role)));
  }

  function removeRole(index: number) {
    setKeyRoles(keyRoles.filter((_, roleIndex) => roleIndex !== index));
  }

  function addRole() {
    setKeyRoles([...keyRoles, { role: '', name: '', phone: '' }]);
  }

  return (
    <div className="tab-panel event-contacts-tab">
      <span>Key roles</span>
      {keyRoles.map((role, index) => (
        <div key={index} className="contact-role-row">
          <input type="text" placeholder="Role" value={role.role} onChange={(e) => updateRole(index, { role: e.target.value })} />
          <input type="text" placeholder="Name" value={role.name} onChange={(e) => updateRole(index, { name: e.target.value })} />
          <input type="text" placeholder="Phone" value={role.phone} onChange={(e) => updateRole(index, { phone: e.target.value })} />
          <button type="button" className="icon-button" aria-label={`Remove contact ${index + 1}`} onClick={() => removeRole(index)}>
            ×
          </button>
        </div>
      ))}
      <button type="button" onClick={addRole}>
        Add key role
      </button>
    </div>
  );
}
