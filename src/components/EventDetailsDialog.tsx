import { forwardRef, useImperativeHandle, useRef, useState } from 'react';
import { useEvent } from '../context/EventContext';
import { EventOverviewTab } from './EventOverviewTab';
import { EventTimingTab } from './EventTimingTab';
import { EventScoringTab } from './EventScoringTab';
import { EventKitListTab } from './EventKitListTab';
import { EventContactsTab } from './EventContactsTab';
import { EventStaffInstructionsTab } from './EventStaffInstructionsTab';
import { EventSafetyPlanTab } from './EventSafetyPlanTab';
import { EventRiskAssessmentTab } from './EventRiskAssessmentTab';

export interface EventDetailsDialogHandle {
  open: () => void;
}

// Mirrors HikeViewer's 9 tabs minus "Route & Checkpoints" (already covered by this
// app's map/schedule UI) — see designs/hikeviewer-integration.md.
const TABS = [
  { id: 'overview', label: 'Overview', Component: EventOverviewTab },
  { id: 'timing', label: 'Timing', Component: EventTimingTab },
  { id: 'scoring', label: 'Scoring', Component: EventScoringTab },
  { id: 'kit-list', label: 'Kit List', Component: EventKitListTab },
  { id: 'contacts', label: 'Contacts', Component: EventContactsTab },
  { id: 'staff-instructions', label: 'Staff Instructions', Component: EventStaffInstructionsTab },
  { id: 'safety-plan', label: 'Safety Plan', Component: EventSafetyPlanTab },
  { id: 'risk-assessment', label: 'Risk Assessment', Component: EventRiskAssessmentTab },
] as const;

export const EventDetailsDialog = forwardRef<EventDetailsDialogHandle>(function EventDetailsDialog(_props, ref) {
  const { event, updateEvent } = useEvent();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [activeTabId, setActiveTabId] = useState<(typeof TABS)[number]['id']>('overview');

  useImperativeHandle(ref, () => ({
    open() {
      setActiveTabId('overview');
      dialogRef.current?.showModal();
    },
  }));

  const activeTab = TABS.find((tab) => tab.id === activeTabId) ?? TABS[0];
  const ActiveTabComponent = activeTab.Component;

  return (
    <dialog ref={dialogRef} className="event-details-dialog">
      <header className="dialog-header">
        <h2>Event details</h2>
        <button type="button" className="icon-button" aria-label="Close event details" onClick={() => dialogRef.current?.close()}>
          ×
        </button>
      </header>
      <div role="tablist" aria-label="Event details sections" className="event-tablist">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            id={`event-tab-${tab.id}`}
            aria-selected={tab.id === activeTabId}
            aria-controls={`event-tabpanel-${tab.id}`}
            className={tab.id === activeTabId ? 'active' : ''}
            onClick={() => setActiveTabId(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div role="tabpanel" id={`event-tabpanel-${activeTab.id}`} aria-labelledby={`event-tab-${activeTab.id}`}>
        <ActiveTabComponent event={event} updateEvent={updateEvent} />
      </div>
      <div className="dialog-actions">
        <button type="button" onClick={() => dialogRef.current?.close()}>
          Close
        </button>
      </div>
    </dialog>
  );
});
